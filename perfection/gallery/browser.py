"""Targeted presentation regression; synthetic pilot only."""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8782"
OUT=ROOT/"perfection-002-evidence";OUT.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8782",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","signature/commercial/start.mjs"],cwd=ROOT,env=env)
def overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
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
                page.goto(ORIGIN);overflow(page)
                expect(page.locator("#templates button")).to_have_count(6)
                expect(page.locator('[data-id="one"] small')).to_contain_text("Telegram и Instagram")
                if width<=760:
                    assert page.locator("#preview").bounding_box()["y"]<650,(engine,width,"preview below first screen")
                    assert page.locator(".mobile-cta").evaluate("e=>getComputedStyle(e).position")=="static"
                    assert page.locator(".stage").bounding_box()["y"]<page.locator(".smart-path").bounding_box()["y"]
                page.screenshot(path=str(OUT/f"{engine}-{width}-gallery.png"),full_page=True)
                page.locator("#fitting summary").click()
                page.locator("#name").fill("Анна")
                page.locator("#role").fill("Архитектор")
                for key in ("contact","original","poster","winter","light","one"):
                    page.locator(f'[data-id="{key}"]').click()
                    expect(page.frame_locator("#preview").locator("#name")).to_have_text("Анна")
                expect(page.locator("#smart-review-format")).to_have_text("Три контакта")
                expect(page.locator("#smart-review-profile")).to_have_text("Анна · Архитектор")
                page.locator("#phone").fill("+79991234567")
                page.locator(".smart-review").scroll_into_view_if_needed()
                page.screenshot(path=str(OUT/f"{engine}-{width}-review.png"),full_page=True)
                page.locator("#submit-order").click();expect(page.locator("#receipt")).to_be_visible(timeout=20000)
                page.locator("#smart-account").click();expect(page.locator("#workspace")).to_be_visible()
                expect(page.locator("body")).to_have_attribute("data-mdn-surface","client")
                page.locator("#queue button").first.click()
                expect(page.locator("#client-next")).to_contain_text("Заявка принята")
                overflow(page)
                page.screenshot(path=str(OUT/f"{engine}-{width}-client.png"),full_page=True)
                page.goto(ORIGIN+"/access")
                expect(page.locator("#issue")).to_be_visible()
                expect(page.locator("#recover button")).to_be_visible()
                assert page.locator("#issue").evaluate("e=>getComputedStyle(e).backgroundColor")!=page.locator("#recover button").evaluate("e=>getComputedStyle(e).backgroundColor")
                overflow(page)
                page.screenshot(path=str(OUT/f"{engine}-{width}-access.png"),full_page=True)
                assert not errors,errors
                print("PASS Perfection 002 client presentation",engine,width,flush=True)
                context.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
