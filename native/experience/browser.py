"""Native Experience — original renderer previews, synthetic fields only."""
import subprocess,time,urllib.request,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2];SHELL=ROOT/"native/shell";ORIGIN="http://127.0.0.1:8793"
OUT=ROOT/"native-experience-evidence";OUT.mkdir(exist_ok=True)
keys=("contact","original","poster","winter","light","one")
manifest=json.loads((SHELL/"previews/manifest.json").read_text())
assert manifest["formats"]==list(keys) and manifest["synthetic"] is True
server=subprocess.Popen(["python3","-m","http.server","8793","--bind","127.0.0.1","--directory",str(SHELL)])
try:
    for _ in range(80):
        try:
            with urllib.request.urlopen(ORIGIN,timeout=1):break
        except OSError:time.sleep(.2)
    else:raise RuntimeError("Lab unavailable")
    with sync_playwright() as p:
        for engine in ("chromium","webkit"):
            browser=getattr(p,engine).launch(**({"args":["--no-sandbox"]} if engine=="chromium" else {}))
            for width in (320,390,768,1440):
                ctx=browser.new_context(viewport={"width":width,"height":844},reduced_motion="reduce")
                page=ctx.new_page();external=[];errors=[]
                page.on("request",lambda r:external.append(r.url) if not r.url.startswith(ORIGIN+"/") and not r.url.startswith("data:") else None)
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(ORIGIN+"/#studio")
                page.locator("#name").fill("Анна <учебная>")
                page.locator("#role").fill("Архитектор · тест")
                page.locator("#native-preview-toggle").click()
                host=page.locator("#native-preview-host")
                frame=page.frame_locator("#native-preview-frame")
                for key in keys:
                    page.locator("#format").select_option(key)
                    expect(page.locator("#native-preview-frame")).to_have_attribute("src","previews/"+key+".html")
                    expect(host).to_be_visible(timeout=7000)
                    expect(page.locator("#sample-card")).to_be_hidden()
                    expect(page.locator("#native-preview-frame")).to_have_attribute("sandbox","allow-scripts")
                    expect(frame.locator("#name")).to_have_text("Анна <учебная>")
                    expect(frame.locator(".identity p")).to_have_text("Архитектор · тест")
                    expect(frame.locator(".portrait")).to_have_attribute("src",__import__("re").compile(r"^data:image/png;base64,"))
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,key)
                    if width==390:page.locator("#native-preview-frame").screenshot(path=str(OUT/f"{engine}-{width}-{key}.png"))
                # Mobile original preview must occupy a scrollport outside the navigation area.
                if width<=760:
                    assert page.locator(".dock").evaluate("e=>getComputedStyle(e).position")=="static"
                    assert page.evaluate("document.getElementById('workspace').getBoundingClientRect().bottom <= document.querySelector('.dock').getBoundingClientRect().top"),(engine,width)
                # Direct name manipulation delegates to the original input, not a second store.
                frame.locator("#name").click()
                expect(page.locator("#name")).to_be_focused()
                page.locator("#name").fill("Новое имя")
                expect(frame.locator("#name")).to_have_text("Новое имя")
                page.locator('.dock a[href="#gallery"]').click()
                expect(page.locator(".native-format-description")).to_have_count(6)
                page.locator('#formats button[data-format="contact"]').click()
                expect(host).to_be_visible(timeout=7000)
                expect(frame.locator("#name")).to_have_text("Новое имя")
                page.locator("#reset").click();expect(frame.locator("#name")).to_have_text("Анна Орлова")
                page.locator("#native-preview-toggle").click()
                expect(host).to_be_hidden();expect(page.locator("#sample-card")).to_be_visible()
                if width<=760:assert page.locator(".dock").evaluate("e=>getComputedStyle(e).position")=="fixed"
                assert not external,external
                assert not errors,errors
                ctx.close()
                print("PASS Native Experience",engine,width,flush=True)
            ctx=browser.new_context(viewport={"width":390,"height":844})
            page=ctx.new_page();page.route("**/previews/*.html",lambda r:r.abort())
            page.goto(ORIGIN+"/#studio");page.locator("#native-preview-toggle").click()
            expect(page.locator("#native-preview-status")).to_contain_text("недоступен",timeout=9000)
            expect(page.locator("#sample-card")).to_be_visible()
            expect(page.locator("#native-preview-toggle")).to_have_attribute("aria-pressed","false")
            ctx.close();browser.close()
finally:
    server.terminate();server.wait(timeout=10)
