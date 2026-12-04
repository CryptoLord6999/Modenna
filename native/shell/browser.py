"""Native shell: real browser interactions in isolated static lab, not production."""
import os,subprocess,time,urllib.request,gzip
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
SHELL=ROOT/"native/shell"
ORIGIN="http://127.0.0.1:8791"
OUT=ROOT/"native-shell-evidence";OUT.mkdir(exist_ok=True)
bundle=(SHELL/"motion-runtime.js").read_bytes()
assert len(gzip.compress(bundle))<=49152,"Motion bundle exceeds 48 KiB gzip budget"
print("Motion bundle gzip bytes:",len(gzip.compress(bundle)),flush=True)
server=subprocess.Popen(["python3","-m","http.server","8791","--bind","127.0.0.1","--directory",str(SHELL)])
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
                ctx=browser.new_context(viewport={"width":width,"height":844},reduced_motion="no-preference")
                page=ctx.new_page();errors=[];external=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.on("request",lambda r:external.append(r.url) if not r.url.startswith(ORIGIN+"/") else None)
                page.goto(ORIGIN+"/");expect(page.locator("#engine")).to_have_text("Motion / mini")
                dock=page.locator(".dock")
                def select(key):
                    dock.locator(f'a[href="#{key}"]').click()
                    expect(page.locator(f'[data-workspace="{key}"]')).to_be_visible()
                    expect(dock.locator('[aria-current=page]')).to_have_attribute("href","#"+key)
                    expect(page.locator("[data-workspace]:visible")).to_have_count(1)
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,key)
                select("production")
                page.locator("#search").fill("Лев")
                expect(page.locator("#production-list button")).to_have_count(1)
                page.locator("#production-list button").click()
                expect(page.locator("#active-order")).to_contain_text("DEMO-002")
                expect(page.locator("#name")).to_have_value("Лев Соколов")
                if width<=760:
                    assert not page.locator("#studio-queue").evaluate("e=>e.open")
                    assert page.locator("#canvas").bounding_box()["y"]<page.locator(".inspector").bounding_box()["y"]
                    assert dock.evaluate("e=>getComputedStyle(e).position")=="fixed"
                page.locator("#name").fill("Лев Новое имя")
                expect(page.locator("#card-name")).to_have_text("Лев Новое имя")
                page.locator("#role").fill("Фотограф и дизайнер")
                expect(page.locator("#card-role")).to_have_text("Фотограф и дизайнер")
                for key in ("contact","original","poster","winter","light","one"):
                    select("gallery")
                    page.locator(f'#formats button[data-format="{key}"]').click()
                    expect(page.locator("#sample-card")).to_have_attribute("data-format",key)
                    expect(page.locator("#format")).to_have_value(key)
                    expect(page.locator("#name")).to_have_value("Лев Новое имя")
                select("executive");expect(page.locator("#edited")).to_have_text("1")
                page.go_back();expect(page.locator("#name")).to_have_value("Лев Новое имя")
                page.locator("#motion-toggle").click();expect(page.locator("#engine")).to_have_text("Без анимации")
                select("overview");page.locator("#resume").click();expect(page.locator("#active-order")).to_contain_text("DEMO-002")
                page.locator("#reset").click();expect(page.locator("#name")).to_have_value("Лев Соколов")
                page.screenshot(path=str(OUT/f"{engine}-{width}-studio.png"),full_page=True)
                select("overview");page.screenshot(path=str(OUT/f"{engine}-{width}-overview.png"),full_page=True)
                assert not errors,errors
                assert not external,external
                ctx.close()
                reduced=browser.new_context(viewport={"width":width,"height":844},reduced_motion="reduce")
                tab=reduced.new_page();tab.goto(ORIGIN+"/#studio");expect(tab.locator("#engine")).to_have_text("Без анимации")
                tab.locator('.dock a[href="#production"]').click();expect(tab.locator("#production-list button")).to_have_count(3)
                assert tab.evaluate("document.getAnimations().length===0")
                reduced.close()
                fallback=browser.new_context(viewport={"width":width,"height":844})
                tab=fallback.new_page();tab.route("**/motion-runtime.js",lambda r:r.abort())
                tab.goto(ORIGIN+"/");expect(tab.locator("#engine")).to_have_text("Нативный режим")
                tab.locator('.dock a[href="#studio"]').click();expect(tab.locator("#name")).to_have_value("Анна Орлова")
                fallback.close()
                print("PASS Native Shell",engine,width,flush=True)
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
