"""Native Components: actual local lab, new contextual/keyboard scenarios."""
import subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
SHELL=ROOT/"native/shell";ORIGIN="http://127.0.0.1:8792"
OUT=ROOT/"native-components-evidence";OUT.mkdir(exist_ok=True)
server=subprocess.Popen(["python3","-m","http.server","8792","--bind","127.0.0.1","--directory",str(SHELL)])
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
                opener=page.locator("#native-command-open")
                dialog=page.locator("#native-command");search=page.locator("#native-command-search")
                opener.click();expect(dialog).to_be_visible();expect(search).to_be_focused()
                expect(dialog.locator("[data-command]")).to_have_count(10)
                search.fill("несуществующий");expect(dialog.locator("[data-command]")).to_have_count(0)
                expect(dialog.get_by_role("status")).to_have_text("Ничего не найдено")
                search.fill("Лев");expect(dialog.locator("[data-command]")).to_have_count(1)
                page.keyboard.press("ArrowDown");expect(dialog.locator('[data-command="DEMO-002"]')).to_be_focused()
                page.keyboard.press("Enter");expect(dialog).to_be_hidden()
                expect(page.locator("#name")).to_have_value("Лев Соколов")
                expect(page.locator("#native-order-id")).to_have_text("DEMO-002")
                expect(page.locator("#native-draft-state")).to_have_text("Исходный")
                page.locator("#native-edit-fields").click();expect(page.locator("#name")).to_be_focused()
                page.locator("#name").fill("Лев Проверка")
                expect(page.locator("#native-draft-state")).to_have_text("Изменён")
                expect(page.locator("#native-draft-state")).to_have_attribute("data-state","changed")
                page.locator("#native-queue-action").click();expect(page.locator("#search")).to_be_focused()
                page.locator("#search").fill("Лев Проверка");expect(page.locator("#production-list .mdn-card")).to_have_count(1)
                page.locator("#production-list button").click();expect(page.locator("#name")).to_have_value("Лев Проверка")
                page.locator("#reset").click();expect(page.locator("#native-draft-state")).to_have_text("Исходный")
                page.screenshot(path=str(OUT/f"{engine}-{width}-context.png"),full_page=True)
                opener.click();search.fill("управление");expect(dialog.locator("[data-command]")).to_have_count(1)
                page.screenshot(path=str(OUT/f"{engine}-{width}-command.png"))
                assert dialog.bounding_box()["width"]<=width
                page.keyboard.press("Enter");expect(page.locator('[data-workspace="executive"]')).to_be_visible()
                expect(page.locator("#edited")).to_have_text("0")
                opener.click();page.keyboard.press("Escape");expect(dialog).to_be_hidden();expect(opener).to_be_focused()
                page.keyboard.press("Control+k");expect(dialog).to_be_visible()
                page.locator("#native-command-close").click();expect(dialog).to_be_hidden();expect(opener).to_be_focused()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                assert not errors,errors
                assert not external,external
                print("PASS Native Components",engine,width,flush=True)
                ctx.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
