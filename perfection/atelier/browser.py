"""Operator layout acceptance on the real disposable pilot."""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8783"
OUT=ROOT/"perfection-003-evidence";OUT.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8783",PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","cloud-010/start.mjs"],cwd=ROOT,env=env)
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
                g=guest.new_page();page=op.new_page();errors=[]
                for tab in (g,page):tab.on("pageerror",lambda e:errors.append(str(e)))
                g.goto(ORIGIN);g.locator("#fitting summary").click()
                g.locator("#name").fill("Анна");g.locator("#role").fill("Архитектор")
                g.locator("[data-id=one]").click();g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                page.goto(ORIGIN+"/desk")
                page.locator("#login-name").fill("demo-operator");page.locator("#password").fill(env["PILOT_OPERATOR_PASSWORD"])
                page.get_by_role("button",name="Войти").click()
                page.locator(f'#queue button[data-id="{rid}"]').click()
                expect(page.locator("#title")).to_have_text("Заказ · "+rid[-8:])
                expect(page.locator("#brief")).to_contain_text("Данные открываются назначенному оператору")
                expect(page.locator("#perfection-canvas-jump")).to_be_hidden()
                page.screenshot(path=str(OUT/f"{engine}-{width}-queue.png"),full_page=True)
                page.get_by_role("button",name="Взять в работу").click()
                f=page.frame_locator("#canvas")
                expect(f.locator("body")).to_have_attribute("data-mdn-surface","atelier")
                expect(f.locator("#name")).to_have_value("Анна")
                assert page.locator("#canvas").evaluate("e=>e.nextElementSibling.id")=="live-panel"
                if width<=760:
                    expect(page.locator("#perfection-canvas-jump")).to_be_visible()
                    expect(page.locator("#perfection-queue-jump")).to_be_visible()
                    assert page.locator("#queue").evaluate("e=>e.clientHeight<=145")
                    page.locator("#perfection-canvas-jump").click()
                    assert page.locator("#canvas").bounding_box()["y"]<100
                    page.locator("#perfection-queue-jump").click()
                    expect(page.locator("#search")).to_be_focused()
                    assert f.locator(".preview").evaluate("e=>e.getBoundingClientRect().top < e.previousElementSibling.getBoundingClientRect().top")
                else:
                    expect(page.locator("#perfection-canvas-jump")).to_be_hidden()
                for key in ("contact","original","poster","winter","light","one"):
                    f.locator(f'[data-id="{key}"]').click()
                    expect(f.frame_locator("#preview").locator("#name")).to_have_text("Анна")
                f.locator("#name").fill("Анна Студия")
                page.get_by_role("button",name="Сохранить макет").click()
                expect(page.locator("#status")).to_have_text("Макет сохранён на сервере",timeout=20000)
                assert page.request.get(ORIGIN+"/api/orders/"+rid).json()["design"]["fields"]["name"]=="Анна Студия"
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                page.screenshot(path=str(OUT/f"{engine}-{width}-studio.png"),full_page=True)
                page.get_by_role("button",name="На контроль качества").click()
                expect(page.locator("#stage")).to_contain_text("Контроль качества")
                expect(page.locator("#perfection-canvas-jump")).to_be_hidden()
                assert page.locator("#live-panel").evaluate("e=>e.compareDocumentPosition(document.getElementById('canvas')) & Node.DOCUMENT_POSITION_FOLLOWING")!=0
                page.locator("#logout").click();expect(page.locator("#login")).to_be_visible()
                expect(page.locator("#perfection-canvas-jump")).to_be_hidden()
                assert not errors,errors
                guest.close();op.close()
                print("PASS Perfection 003 operator layout",engine,width,flush=True)
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
