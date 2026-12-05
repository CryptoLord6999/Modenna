"""Real pilot release: QC, immutable revision, consent, rollback to new draft, stable URL."""
import os,subprocess,time,urllib.request,struct,zlib
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8801"
SCREENS=ROOT/"union-007-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",MODENNA_UNION_CLIENT="1",MODENNA_UNION_ATELIER="1",MODENNA_UNION_COMMAND="1",MODENNA_UNION_EXECUTIVE="1",MODENNA_UNION_LIVE="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8801",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
picture=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",48,64,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x82\xa4\x93"*48)*64))+chunk(b"IEND",b"")
server=subprocess.Popen(["node","union/live/start.mjs"],cwd=ROOT,env=env)
try:
    for _ in range(120):
        if server.poll() is not None:raise RuntimeError("Pilot server exited")
        try:
            with urllib.request.urlopen(ORIGIN+"/health",timeout=1) as r:
                if r.status==200:break
        except OSError:time.sleep(.25)
    else:raise RuntimeError("Pilot unavailable")
    with sync_playwright() as p:
        for engine in ("chromium","webkit"):
            browser=getattr(p,engine).launch(**({"args":["--no-sandbox"]} if engine=="chromium" else {}))
            for width in (320,390,768,1440):
                viewport={"width":width,"height":844}
                guest=browser.new_context(viewport=viewport,reduced_motion="reduce")
                op=browser.new_context(viewport=viewport,reduced_motion="reduce")
                public=browser.new_context(viewport=viewport)
                g=guest.new_page();page=op.new_page();visitor=public.new_page();errors=[]
                for tab in (g,page,visitor):tab.on("pageerror",lambda e:errors.append(str(e)))
                name="Live "+engine+" "+str(width)
                g.goto(ORIGIN);g.locator("#fitting summary").click()
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                g.locator("[data-id=one]").click();g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                api=ORIGIN+"/api/orders/"+rid
                def open_order(tab):
                    tab.goto(ORIGIN+"/desk");tab.locator(f'#queue button[data-id="{rid}"]').click()
                page.goto(ORIGIN+"/desk")
                page.locator("#login-name").fill("demo-operator");page.locator("#password").fill(env["PILOT_OPERATOR_PASSWORD"])
                page.get_by_role("button",name="Войти").click()
                page.locator(f'#queue button[data-id="{rid}"]').click()
                expect(page.locator("#live-panel")).to_be_hidden()
                expect(page.locator("#union-release-context")).to_be_hidden()
                expect(page.locator("#union-public-url")).to_have_count(0)
                page.get_by_role("button",name="Взять в работу").click()
                f=page.frame_locator("#canvas")
                expect(f.locator("#name")).to_have_value(name)
                expect(page.locator("#union-release-next")).to_contain_text("Публичная версия защищена")
                f.locator("#portrait").set_input_files({"name":"portrait.png","mimeType":"image/png","buffer":picture})
                expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 64 px")
                # The review action already saves the canvas before advancing.
                page.get_by_role("button",name="На контроль качества").click()
                expect(page.locator("#status")).to_have_text("Макет сохранён на сервере",timeout=20000)
                expect(page.locator("#live-version")).to_have_text("Версия 1")
                first=page.request.get(api+"/revisions/1").json()["design"]
                expect(page.get_by_role("button",name="На согласование")).to_be_disabled()
                for count,key in enumerate(("profile","contacts","media","mobile"),1):
                    page.locator(f'#qc [data-check="{key}"]').check()
                    # Wait for the authoritative server response and rerender before
                    # issuing the next version-checked action. Busy actions are ignored.
                    expect(page.locator("#live-quality li").filter(has_text="Пройдено ·")).to_have_count(count)
                    expect(page.locator("#status")).to_have_text("Сохранено")
                expect(page.get_by_role("button",name="На согласование")).to_be_enabled()
                expect(page.locator("#live-quality li").filter(has_text="Пройдено ·")).to_have_count(4)
                page.get_by_role("button",name="На согласование").click()
                expect(page.locator("#live-approval")).to_have_text("На согласовании версия 1")
                open_order(g)
                expect(g.locator("#live-approval")).to_have_text("На согласовании версия 1")
                expect(g.locator("#live-revisions")).to_be_hidden()
                expect(g.locator("#live-quality li")).to_have_count(0)
                g.once("dialog",lambda d:d.accept());g.get_by_role("button",name="Согласовать версию 1").click()
                expect(g.locator("#live-approval")).to_have_text("Согласована версия 1")
                g.once("dialog",lambda d:d.accept());g.get_by_role("button",name="Опубликовать визитку").click()
                expect(g.locator("#live-publication")).to_have_text("Версия 1 опубликована")
                meta=g.request.get(api+"/publication").json();url=meta["url"]
                expect(g.locator("#union-public-url")).to_have_value(url)
                expect(g.locator("#union-public-url")).to_have_attribute("readonly","")
                g.locator("#union-select-link").click()
                expect(g.locator("#union-public-url")).to_be_focused()
                assert g.locator("#union-public-url").evaluate("e=>e.selectionStart===0 && e.selectionEnd===e.value.length")
                original_assets={suffix:public.request.get(url+suffix).body() for suffix in ("","/qr.png","/contact.vcf","/nfc.ndef")}
                visitor.goto(url);expect(visitor.locator("#name")).to_have_text(name)
                for asset,typ in (("/qr.png","image/png"),("/contact.vcf","text/vcard"),("/nfc.ndef","application/octet-stream")):
                    res=public.request.get(url+asset)
                    assert res.status==200 and typ in res.headers["content-type"] and len(res.body())>0
                g.once("dialog",lambda d:d.accept());g.get_by_role("button",name="Запросить обновление").click()
                expect(g.locator("#live-approval")).to_have_text("Не согласована")
                open_order(page);expect(f.locator("#name")).to_have_value(name)
                f.locator("#name").fill(name+" draft")
                page.get_by_role("button",name="Сохранить макет").click()
                expect(page.locator("#live-version")).to_have_text("Версия 2")
                expect(page.locator("#live-publication")).to_contain_text("черновик не влияет")
                assert g.request.get(api+"/revisions/2").status==404
                for suffix,body in original_assets.items():assert public.request.get(url+suffix).body()==body
                expect(page.locator("#union-public-url")).to_have_value(url)
                visitor.reload();expect(visitor.locator("#name")).to_have_text(name)
                expect(page.locator("#live-revisions")).to_be_visible()
                page.locator("#live-revision").select_option("1")
                page.once("dialog",lambda d:d.accept());page.locator("#live-restore").click()
                expect(page.locator("#live-version")).to_have_text("Версия 3")
                expect(f.locator("#name")).to_have_value(name)
                expect(page.locator("#live-approval")).to_have_text("Не согласована")
                assert page.request.get(api+"/revisions/1").json()["design"]==first
                assert page.request.get(api+"/revisions/3").json()["design"]==first
                assert g.request.get(api+"/publication").json()["url"]==url
                assert g.request.get(api+"/publication").json()["revision"]==1
                visitor.reload();expect(visitor.locator("#name")).to_have_text(name)
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-restore.png"),full_page=True)
                page.get_by_role("button",name="На контроль качества").click()
                expect(page.locator("#status")).to_have_text("Макет сохранён на сервере",timeout=20000)
                expect(page.get_by_role("button",name="На согласование")).to_be_disabled()
                # Legacy review saves again; JSONB key ordering may produce
                # an equivalent extra immutable revision. Check the actual
                # snapshot, and require consent for exactly that revision.
                final_revision=page.request.get(api).json()["revision"]
                assert final_revision in (3,4),final_revision
                assert page.request.get(api+f"/revisions/{final_revision}").json()["design"]==first
                assert page.request.get(api+"/revisions/3").json()["design"]==first
                for count,key in enumerate(("profile","contacts","media","mobile"),1):
                    page.locator(f'#qc [data-check="{key}"]').check()
                    # Wait for the authoritative server response and rerender before
                    # issuing the next version-checked action. Busy actions are ignored.
                    expect(page.locator("#live-quality li").filter(has_text="Пройдено ·")).to_have_count(count)
                    expect(page.locator("#status")).to_have_text("Сохранено")
                expect(page.get_by_role("button",name="На согласование")).to_be_enabled()
                page.get_by_role("button",name="На согласование").click()
                expect(page.locator("#live-approval")).to_have_text(f"На согласовании версия {final_revision}")
                open_order(g);g.once("dialog",lambda d:d.accept());g.get_by_role("button",name=f"Согласовать версию {final_revision}").click()
                expect(g.locator("#live-approval")).to_have_text(f"Согласована версия {final_revision}")
                assert g.request.get(api+"/publication").json()["revision"]==1
                g.once("dialog",lambda d:d.accept());g.get_by_role("button",name=f"Опубликовать версию {final_revision}").click()
                expect(g.locator("#live-publication")).to_have_text(f"Версия {final_revision} опубликована")
                expect(g.locator("#union-public-url")).to_have_value(url)
                published=g.request.get(api+"/publication").json()
                assert published["url"]==url and published["revision"]==final_revision
                assert page.request.get(api+"/revisions/1").json()["design"]==first
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-published.png"),full_page=True)
                g.get_by_role("button",name="Снять с публикации").click()
                expect(g.locator("#live-publication")).to_have_text(f"Версия {final_revision} снята с публикации")
                for suffix in ("","/qr.png","/contact.vcf","/nfc.ndef"):assert public.request.get(url+suffix).status==404
                expect(g.locator("#union-public-url")).to_have_count(0)
                g.locator("#logout").click()
                expect(g.locator("#union-release-context")).to_be_hidden()
                expect(g.locator("#union-release-next")).to_have_text("")
                assert g.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,"overflow")
                assert not errors,errors
                print("PASS Union Live release",engine,width,flush=True)
                guest.close();op.close();public.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
