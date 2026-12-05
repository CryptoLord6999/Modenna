"""Final integrated acceptance: one full Union server, eight configurations, no new product code."""
import os,subprocess,time,urllib.request,struct,zlib,uuid
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8803"
SCREENS=ROOT/"signature-release-001-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",MODENNA_UNION_CLIENT="1",MODENNA_UNION_ATELIER="1",MODENNA_UNION_COMMAND="1",MODENNA_UNION_EXECUTIVE="1",MODENNA_UNION_LIVE="1",MODENNA_SIGNATURE_RELEASE="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8803",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
def chunk(kind,data):
    return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data)&0xffffffff)
picture=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",48,64,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x82\xa4\x93"*48)*64))+chunk(b"IEND",b"")
server=subprocess.Popen(["node","release/signature/start.mjs"],cwd=ROOT,env=env)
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
                name="Union "+engine+" "+str(width)
                g.goto(ORIGIN+"/union")
                expect(g.locator("#guest")).to_be_visible()
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-guest.png"),full_page=True)
                g.get_by_role("link",name="Начать примерку").click()
                expect(g.locator("body")).to_have_attribute("data-union-client","003")
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-gallery.png"),full_page=True)
                g.locator("#union-personalize").click()
                expect(g.locator("#fitting")).to_have_attribute("open","")
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                for index,key in enumerate(("contact","original","poster","winter","light","one"),1):
                    g.locator(f"[data-id={key}]").click()
                    expect(g.locator("#union-position")).to_have_text(f"{index:02d} / 06")
                    expect(g.frame_locator("#preview").locator("#name")).to_have_text(name)
                    if engine=="chromium" and width==390:
                        g.locator("#preview").screenshot(path=str(SCREENS/f"format-{key}.png"))
                g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                api=ORIGIN+"/api/orders/"+rid
                # Verify the existing iframe in its actual visible viewport after receipt.
                preview=g.locator("#preview")
                preview.scroll_into_view_if_needed()
                expect(g.frame_locator("#preview").locator("#name")).to_have_text(name)
                expect(g.frame_locator("#preview").locator(".portrait")).to_be_visible()
                assert g.frame_locator("#preview").locator(".portrait").evaluate("async e=>{await e.decode();return e.naturalWidth>0 && e.naturalHeight>0}")
                preview.screenshot(path=str(SCREENS/f"{engine}-{width}-receipt-preview.png"),animations="disabled")
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-receipt.png"),full_page=True)
                g.goto(ORIGIN+"/union")
                expect(g.locator("#role-label")).to_have_text("Клиент")
                expect(g.locator("#count")).to_have_text("1")
                assert g.request.get(ORIGIN+"/director").status==403
                assert public.request.get(api).status==401
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-client-home.png"),full_page=True)
                def open_order(tab):
                    tab.goto(ORIGIN+"/desk");tab.locator(f'#queue button[data-id="{rid}"]').click()
                page.goto(ORIGIN+"/desk")
                page.locator("#login-name").fill("demo-operator");page.locator("#password").fill(env["PILOT_OPERATOR_PASSWORD"])
                page.get_by_role("button",name="Войти").click()
                expect(page.locator("body")).to_have_attribute("data-union-command","005")
                page.goto(ORIGIN+"/union")
                expect(page.locator("#role-label")).to_have_text("Оператор")
                page.locator("#primary").click()
                expect(page.locator("body")).to_have_attribute("data-union-command","005")
                expect(page.locator("body")).to_have_attribute("data-mdn-surface","command")
                expect(page.locator("body")).to_have_attribute("data-signature-release","001")
                assert page.locator("body").evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(24, 30, 28)"
                expect(page.locator("#release-queue-fold")).to_have_attribute("open","")
                page.locator(f'#queue button[data-id="{rid}"]').click()
                expect(page.locator("#live-panel")).to_be_hidden()
                expect(page.locator("#union-release-context")).to_be_hidden()
                expect(page.locator("#union-public-url")).to_have_count(0)
                assert name not in page.locator("#queue").inner_text()
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-queue.png"),full_page=True)
                page.get_by_role("button",name="Взять в работу").click()
                f=page.frame_locator("#canvas")
                expect(f.locator("#name")).to_have_value(name)
                expect(page.locator("#union-release-next")).to_contain_text("Публичная версия защищена")
                expect(f.locator("body")).to_have_attribute("data-union-atelier","004")
                expect(page.locator("body")).to_have_attribute("data-release-active","true")
                if width<=760:
                    assert page.locator("#release-queue-fold").get_attribute("open") is None
                    expect(page.locator("#search")).to_be_hidden()
                    page.locator("#union-focus-queue").click()
                    expect(page.locator("#release-queue-fold")).to_have_attribute("open","")
                    expect(page.locator("#search")).to_be_focused()
                    page.locator("#release-queue-summary").click()
                    expect(page.locator("#search")).to_be_hidden()
                    assert page.locator("#canvas").evaluate("e=>e.getBoundingClientRect().top+scrollY")<844
                else:
                    expect(page.locator("#search")).to_be_visible()
                assert g.request.get(ORIGIN+"/studio?order="+rid).status==403
                # The established Atelier flow uploads the portrait before format traversal.
                # Require the thumbnail, actual canvas and persisted revision to agree.
                f.locator("#union-photo").click()
                expect(f.locator("#portrait")).to_be_focused()
                f.locator("#portrait").set_input_files({"name":"portrait.png","mimeType":"image/png","buffer":picture})
                expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 64 px",timeout=20000)
                uploaded=f.locator("#atelier-portrait").get_attribute("src")
                assert uploaded.startswith("data:image/jpeg;base64,")
                for index,key in enumerate(("contact","original","poster","winter","light","one"),1):
                    f.locator(f"[data-id={key}]").click()
                    expect(f.locator("#union-format-index")).to_have_text(f"{index:02d} / 06")
                    expect(f.locator(f"[data-id={key}]")).to_have_attribute("aria-pressed","true")
                    expect(f.frame_locator("#preview").locator("#name")).to_have_text(name)
                    expect(f.frame_locator("#preview").locator(".portrait")).to_have_attribute("src",uploaded)
                    expect(f.locator("#atelier-photo-detail")).to_have_text("48 × 64 px")
                # Also replace the portrait after traversing the formats; use a different
                # valid image and verify the actual changed data, not just status text.
                replacement=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">2I5B",40,60,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\x00"+b"\x95\x82\xa4"*40)*60))+chunk(b"IEND",b"")
                f.locator("#union-photo").click()
                expect(f.locator("#portrait")).to_be_focused()
                # Record real browser events and state on failure; no forced event dispatch.
                f.locator("#portrait").evaluate("""e=>{
                    window.__unionPhotoTrace=[];
                    for(const type of ['input','change'])e.addEventListener(type,()=>{
                        window.__unionPhotoTrace.push({type,files:[...e.files].map(f=>({name:f.name,size:f.size,type:f.type})),busy});
                    },{capture:true});
                }""")
                # Use a physical temporary file for the second selection, avoiding
                # Playwright's buffer transport while preserving native input events.
                import tempfile
                with tempfile.TemporaryDirectory() as tmp:
                    photo_path=Path(tmp)/"replacement.png"
                    photo_path.write_bytes(replacement)
                    f.locator("#portrait").set_input_files(str(photo_path))
                    try:
                        assert f.locator("#portrait").evaluate("e=>e.files.length===1 && e.files[0].name==='replacement.png'")
                        expect(f.locator("#atelier-photo-detail")).to_have_text("40 × 60 px",timeout=20000)
                        uploaded=f.locator("#atelier-portrait").get_attribute("src")
                        expect(f.frame_locator("#preview").locator(".portrait")).to_have_attribute("src",uploaded)
                        assert f.locator("#atelier-portrait").evaluate("e=>e.naturalWidth===40 && e.naturalHeight===60")
                    except Exception:
                        print("PHOTO DIAGNOSTICS",f.locator("#portrait").evaluate("""e=>({
                          events:window.__unionPhotoTrace, files:[...e.files].map(f=>({name:f.name,size:f.size,type:f.type})),
                          busy, selected, status:document.getElementById('status').textContent,
                          history:document.getElementById('u-save').textContent,
                          thumbnail:[document.getElementById('atelier-portrait').naturalWidth,document.getElementById('atelier-portrait').naturalHeight],
                          matching:document.getElementById('atelier-portrait').src===portrait,
                          portraitLength:portrait.length, inputConnected:e.isConnected, handler:typeof e.onchange
                        })"""),flush=True)
                        page.screenshot(path=str(SCREENS/f"{engine}-{width}-photo-failure.png"),full_page=True)
                        raise
                assert f.locator("body").evaluate("e=>e.ownerDocument.documentElement.scrollWidth <= e.ownerDocument.defaultView.innerWidth+1")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-studio.png"),full_page=True)
                # The review action already saves the canvas before advancing.
                page.get_by_role("button",name="На контроль качества").click()
                expect(page.locator("#status")).to_have_text("Макет сохранён на сервере",timeout=20000)
                expect(page.locator("#live-version")).to_have_text("Версия 1")
                expect(page.locator("#release-queue-fold")).to_have_attribute("open","")
                first=page.request.get(api+"/revisions/1").json()["design"]
                assert first["portrait"]==uploaded,"Persisted portrait differs from the canvas"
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
                visitor.screenshot(path=str(SCREENS/f"{engine}-{width}-public.png"),full_page=True)
                owner=browser.new_context(viewport=viewport,reduced_motion="reduce")
                try:
                    d=owner.new_page();d.on("pageerror",lambda e:errors.append(str(e)))
                    login=owner.request.post(ORIGIN+"/api/login",data={"login":"demo-director","password":env["PILOT_DIRECTOR_PASSWORD"]},headers={"Origin":ORIGIN})
                    assert login.status==200
                    d.goto(ORIGIN+"/union")
                    expect(d.locator("#role-label")).to_have_text("Директор")
                    d.locator("#primary").click()
                    expect(d.locator("body")).to_have_attribute("data-union-executive","006")
                    expect(d.locator("#union-snapshot-status")).to_have_text("Данные сервера")
                    date=d.locator("#to").input_value()
                    dashboard=ORIGIN+"/api/director/dashboard?from="+d.locator("#from").input_value()+"&to="+date
                    before=owner.request.get(dashboard).json()
                    def post(path,data):
                        res=owner.request.post(ORIGIN+"/api/director/"+path,data={**data,"id":str(uuid.uuid4())},headers={"Origin":ORIGIN})
                        assert res.status==201,res.text()
                    post("cash",{"kind":"income","category":"setup","amount":590000,"date":date,"orderId":rid,"note":"CI synthetic"})
                    post("cash",{"kind":"expense","category":"production","amount":100000,"date":date,"orderId":rid,"note":"CI synthetic"})
                    for status in ("active","paused"):
                        post("subscription",{"orderId":rid,"status":status,"amount":29000})
                        assert guest.request.get(ORIGIN+"/api/client/service/"+rid).json()=={"subscription":{"status":status,"amount":"29000"}}
                    after=owner.request.get(dashboard).json()
                    for kind,delta in (("income",590000),("expense",100000)):
                        assert sum(int(x["total"]) for x in after["finance"] if x["kind"]==kind)-sum(int(x["total"]) for x in before["finance"] if x["kind"]==kind)==delta
                    d.locator("#period button").click()
                    expect(d.locator("#union-approved")).to_have_text(str(after["totals"]["orders"]))
                    expect(d.locator("#union-paused")).to_have_text(str(sum(x["status"]=="paused" for x in after["subscriptions"])))
                    expect(d.locator("#union-snapshot-status")).to_have_text("Данные сервера")
                    assert op.request.get(dashboard).status==403
                    assert public.request.get(dashboard).status==401
                    assert d.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                    d.screenshot(path=str(SCREENS/f"{engine}-{width}-executive.png"),full_page=True)
                finally:owner.close()
                g.get_by_role("button",name="Снять с публикации").click()
                expect(g.locator("#live-publication")).to_have_text(f"Версия {final_revision} снята с публикации")
                for suffix in ("","/qr.png","/contact.vcf","/nfc.ndef"):assert public.request.get(url+suffix).status==404
                expect(g.locator("#union-public-url")).to_have_count(0)
                g.locator("#logout").click()
                expect(g.locator("#union-release-context")).to_be_hidden()
                expect(g.locator("#union-release-next")).to_have_text("")
                assert g.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,"overflow")
                page.locator("#logout").click()
                expect(page.locator("#login")).to_be_visible()
                expect(page.locator("#release-queue-fold")).to_have_count(0)
                assert page.locator("body").get_attribute("data-signature-release") is None
                assert not errors,errors
                print("PASS Union Perfection integrated",engine,width,flush=True)
                guest.close();op.close();public.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
