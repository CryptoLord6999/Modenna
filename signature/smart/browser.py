"""Real pilot guest UX, no real data. Covers validation, retry and deduplication."""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8773"
SCREENS=ROOT/"signature-smart-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8773",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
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
                context=browser.new_context(viewport={"width":width,"height":844},reduced_motion="reduce")
                page=context.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(ORIGIN)
                expect(page.locator("#smart-step-fit")).to_have_attribute("aria-current","step")
                expect(page.locator("#smart-review-photo")).to_have_text("Демонстрационное фото")
                page.locator("#submit-order").click()
                expect(page.locator("#name")).to_be_focused()
                expect(page.locator("#smart-error-name")).to_be_visible()
                assert not any(c["name"]=="mdn_session" for c in context.cookies())
                page.locator("#name").fill("Тест "+engine+" "+str(width))
                page.locator("#role").fill("Дизайнер")
                page.locator("[data-id=one]").click()
                expect(page.locator("#smart-review-format")).to_have_text("Три контакта")
                expect(page.locator("#smart-step-order")).to_have_attribute("aria-current","step")
                expect(page.frame_locator("#preview").locator("#name")).to_have_text("Тест "+engine+" "+str(width))
                page.locator("#phone").fill("неверно")
                page.locator("#submit-order").click()
                expect(page.locator("#phone")).to_be_focused()
                expect(page.locator("#phone")).to_have_attribute("aria-invalid","true")
                assert not any(c["name"]=="mdn_session" for c in context.cookies())
                page.locator("#phone").fill("+79991234567")
                page.locator("#telegram").fill("@example_user")
                expect(page.locator("#smart-review-contacts")).to_have_text("2 из 3")
                expect(page.locator("#phone")).to_have_attribute("aria-invalid","false")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-review.png"),full_page=True)
                sent=[]
                def lose_first_response(route):
                    if route.request.method!="POST":
                        route.continue_();return
                    sent.append(route.request.post_data_json["requestKey"])
                    response=route.fetch()
                    assert response.status==201,response.status
                    if len(sent)==1:route.abort("failed")
                    else:route.fulfill(response=response)
                page.route("**/api/orders",lose_first_response)
                page.locator("#submit-order").click()
                expect(page.locator("#submit-order")).to_be_enabled(timeout=20000)
                expect(page.locator("#receipt")).to_be_hidden()
                assert len(sent)==1
                page.locator("#submit-order").click()
                expect(page.locator("#receipt")).to_be_visible(timeout=20000)
                expect(page.locator("#submit-order")).to_be_enabled()
                assert len(sent)==2 and sent[0]==sent[1],sent
                page.locator("#submit-order").click()
                expect(page.locator("#order-status")).to_contain_text("принята ранее")
                assert len(sent)==2
                page.unroute("**/api/orders")
                rows=page.request.get(ORIGIN+"/api/orders").json()
                assert len(rows)==1,rows
                saved=page.request.get(ORIGIN+"/api/orders/"+rows[0]["id"]).json()["incoming"]["brief"]
                assert saved["template"]=="one" and saved["photo"]=="" and saved["contacts"]["telegram"]=="example_user"
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,"overflow")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-receipt.png"),full_page=True)
                page.locator("#smart-account").click()
                expect(page.locator("#workspace")).to_be_visible()
                assert not errors,errors
                print("PASS smart experience",engine,width,flush=True)
                context.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
