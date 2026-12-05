"""Real pilot Atelier: all six templates, original renderer, native edits and saved portrait."""
import os,subprocess,time,urllib.request,struct,zlib
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8798"
SCREENS=ROOT/"union-004-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",MODENNA_UNION_CLIENT="1",MODENNA_UNION_ATELIER="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8798",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
picture=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",48,64,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x82\xa4\x93"*48)*64))+chunk(b"IEND",b"")
server=subprocess.Popen(["node","union/atelier/start.mjs"],cwd=ROOT,env=env)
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
            for i,width in enumerate((320,390,768,1440)):
                viewport={"width":width,"height":844}
                guest=browser.new_context(viewport=viewport,reduced_motion="reduce")
                op=browser.new_context(viewport=viewport,reduced_motion="reduce")
                g=guest.new_page();page=op.new_page();errors=[]
                for tab in (g,page):tab.on("pageerror",lambda e:errors.append(str(e)))
                name="Atelier "+engine+" "+str(width)
                g.goto(ORIGIN);g.locator("#fitting summary").click()
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                g.locator("[data-id=one]").click();g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                page.goto(ORIGIN+"/desk")
                page.locator("#login-name").fill("demo-operator");page.locator("#password").fill(env["PILOT_OPERATOR_PASSWORD"])
                page.get_by_role("button",name="Войти").click()
                row=page.locator(f'#queue button[data-id="{rid}"]');row.click()
                page.get_by_role("button",name="Взять в работу").click()
                f=page.frame_locator("#canvas")
                expect(f.locator("body")).to_have_attribute("data-mdn-surface","atelier")
                expect(f.locator("body")).to_have_attribute("data-union-atelier","004")
                expect(f.locator("#union-objects")).to_be_disabled()
                f.locator("#union-photo").click()
                expect(f.locator("#portrait")).to_be_focused()
                f.locator("#union-formats").click()
                expect(f.locator("#templates [aria-pressed=true]")).to_be_focused()
                expect(f.locator("#name")).to_have_value(name)
                assert g.request.get(ORIGIN+"/studio?order="+rid).status==403
                f.locator("#union-profile").click()
                expect(f.locator("#name")).to_be_focused()
                f.locator("#portrait").set_input_files({"name":"portrait.png","mimeType":"image/png","buffer":picture})
                expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 64 px")
                f.locator('[data-crop="1"]').click()
                expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 48 px")
                expect(f.locator("#atelier-feedback")).to_contain_text("Кадр изменён")
                f.locator("#u-undo").click();expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 64 px")
                f.locator("#u-redo").click();expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 48 px")
                f.locator("#telegram").fill("@atelier_demo")
                f.locator("#instagram").fill("@atelier.demo")
                formats=("contact","original","poster","winter","light","one")
                for index,key in enumerate(formats,1):
                    f.locator(f'[data-id="{key}"]').click()
                    expect(f.locator(f'[data-id="{key}"]')).to_have_attribute("aria-pressed","true")
                    expect(f.locator("#union-format-index")).to_have_text(f"{index:02d} / 06")
                    if key=="one":expect(f.locator("#union-objects")).to_be_disabled()
                    else:expect(f.locator("#union-objects")).to_be_enabled()
                    expect(f.frame_locator("#preview").locator("#name")).to_have_text(name)
                    if engine=="chromium" and width==390:
                        f.locator("#preview").screenshot(path=str(SCREENS/f"format-{key}.png"))
                selected=formats[(i+(0 if engine=="chromium" else 4))%6]
                f.locator(f'[data-id="{selected}"]').click()
                f.locator("#union-edit").click()
                expect(f.locator("#union-edit")).to_have_attribute("aria-pressed","true")
                expect(f.locator("#union-edit-state")).to_have_text("Правка на холсте")
                expect(f.locator("#u-edit")).to_have_attribute("aria-pressed","true")
                canvas=f.frame_locator("#preview")
                canvas.locator("#name").click()
                edit=canvas.get_by_role("textbox",name="Имя на холсте")
                edit.fill(name+" Studio");edit.press("Enter")
                expect(f.locator("#name")).to_have_value(name+" Studio")
                assert f.locator("body").evaluate("e=>e.ownerDocument.documentElement.scrollWidth <= e.ownerDocument.defaultView.innerWidth+1"),(engine,width,"studio overflow")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-studio.png"),full_page=True)
                page.get_by_role("button",name="Сохранить макет").click()
                expect(page.locator("#status")).to_have_text("Макет сохранён на сервере",timeout=20000)
                saved=page.request.get(ORIGIN+"/api/orders/"+rid).json()["design"]
                assert saved["selected"]==selected and saved["fields"]["name"]==name+" Studio"
                assert saved["fields"]["telegram"]=="atelier_demo" and saved["fields"]["instagram"]=="atelier.demo"
                assert saved["portrait"].startswith("data:image/jpeg;base64,")
                page.reload();page.locator(f'#queue button[data-id="{rid}"]').click()
                expect(f.locator("#name")).to_have_value(name+" Studio")
                expect(f.locator(f'[data-id="{selected}"]')).to_have_attribute("aria-pressed","true")
                expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 48 px")
                assert not errors,errors
                print("PASS Union Atelier",engine,width,selected,flush=True)
                guest.close();op.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
