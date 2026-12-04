"""Native Intelligence: actual browser coherence and draft drilldown."""
from pathlib import Path
import subprocess,time,urllib.request
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2];ORIGIN="http://127.0.0.1:8794"
OUT=ROOT/"native-intelligence-evidence";OUT.mkdir(exist_ok=True)
server=subprocess.Popen(["python3","-m","http.server","8794","--bind","127.0.0.1","--directory",str(ROOT/"native/shell")])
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
                page=ctx.new_page();errors=[];external=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.on("request",lambda r:external.append(r.url) if not r.url.startswith(ORIGIN+"/") else None)
                page.goto(ORIGIN+"/")
                def select(key):
                    page.locator('.dock a[href="#'+key+'"]').click()
                    expect(page.locator('[data-workspace="'+key+'"]')).to_be_visible()
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,key)
                def counts(expected):
                    assert page.locator(".intelligence-row progress").evaluate_all("es=>es.map(e=>e.value)")==expected
                    assert sum(expected)==3
                expect(page.locator("#intelligence-client-name")).to_have_text("Анна Орлова")
                select("executive");expect(page.locator("#intelligence-untouched")).to_have_text("3");counts([1,0,1,0,0,1])
                page.locator('#intelligence-orders button[data-order="DEMO-002"]').click()
                expect(page.locator("#active-order")).to_contain_text("DEMO-002")
                page.locator("#name").fill("Лев · новый черновик")
                page.locator("#format").select_option("contact")
                select("executive");expect(page.locator("#edited")).to_have_text("1")
                expect(page.locator("#intelligence-untouched")).to_have_text("2");counts([2,0,0,0,0,1])
                expect(page.locator('#intelligence-orders button[data-order="DEMO-002"]')).to_contain_text("Лев · новый черновик")
                page.screenshot(path=str(OUT/f"{engine}-{width}-executive.png"),full_page=True)
                select("overview");expect(page.locator("#intelligence-client-name")).to_have_text("Лев · новый черновик")
                expect(page.locator("#intelligence-client-format")).to_have_text("Контактный лист")
                expect(page.locator("#intelligence-client-state")).to_contain_text("Есть изменения")
                page.screenshot(path=str(OUT/f"{engine}-{width}-client.png"),full_page=True)
                page.locator("#intelligence-client-gallery").click();expect(page.locator('[data-workspace="gallery"]')).to_be_visible()
                page.locator('#formats button[data-format="winter"]').click()
                expect(page.locator("#format")).to_have_value("winter")
                select("overview");expect(page.locator("#intelligence-client-format")).to_have_text("Зимний свет")
                page.locator("#intelligence-client-edit").click();expect(page.locator("#name")).to_have_value("Лев · новый черновик")
                page.locator("#reset").click();select("executive")
                expect(page.locator("#edited")).to_have_text("0");expect(page.locator("#intelligence-untouched")).to_have_text("3");counts([1,0,1,0,0,1])
                select("overview");expect(page.locator("#intelligence-client-name")).to_have_text("Лев Соколов")
                assert not errors,errors
                assert not external,external
                print("PASS Native Intelligence",engine,width,flush=True);ctx.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
