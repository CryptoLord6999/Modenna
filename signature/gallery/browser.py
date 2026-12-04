"""Capture the actual Unity 010 guest flow on a disposable CI database."""
import os
import base64
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = "http://127.0.0.1:8772"
SCREENS = ROOT / "signature-gallery-evidence"
SCREENS.mkdir(exist_ok=True)
env = dict(os.environ, MODENNA_PILOT="1", LOCAL_INSECURE="1", PUBLIC_ORIGIN=ORIGIN, PORT="8772",
           PILOT_CLIENT_PASSWORD="ci-only-client-password-001",
           PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",
           PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server = subprocess.Popen(["node", "cloud-010/start.mjs"], cwd=ROOT, env=env)
try:
    for _ in range(120):
        if server.poll() is not None:
            raise RuntimeError("Pilot server exited")
        try:
            with urllib.request.urlopen(ORIGIN + "/health", timeout=1) as r:
                if r.status == 200:
                    break
        except OSError:
            time.sleep(.25)
    else:
        raise RuntimeError("Pilot health check failed")
    with sync_playwright() as p:
        for engine in ("chromium", "webkit"):
            browser = getattr(p, engine).launch(**({"args": ["--no-sandbox"]} if engine == "chromium" else {}))
            for width in (320, 390, 768, 1440):
                context = browser.new_context(viewport={"width": width, "height": 844})
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(ORIGIN)
                expect(page.locator("body")).to_have_attribute("data-mdn-surface","gallery")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (engine,width,"overflow")
                assert page.locator("body").evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(244, 241, 234)"
                expect(page.get_by_text("Примерка без обязательств.")).to_be_visible()
                assert page.request.get(ORIGIN+"/client").text()==page.request.get(ORIGIN+"/").text()
                expect(page.get_by_role("link", name="Мои заказы")).to_be_visible()
                assert not any(c["name"] == "mdn_session" for c in context.cookies())
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-gallery.png"), full_page=True)
                page.locator("#fitting summary").click()
                page.locator("#name").fill("Тест " + engine + " " + str(width))
                page.locator("#role").fill("Дизайнер")
                formats=("contact","original","poster","winter","light","one")
                for key in formats:
                    page.locator(f"[data-id={key}]").click()
                    expect(page.locator(f"[data-id={key}]")).to_have_attribute("aria-pressed","true")
                    expect(page.frame_locator("#preview").locator("#name")).to_have_text("Тест " + engine + " " + str(width))
                    if engine=="chromium" and width==390:
                        page.locator("#preview").screenshot(path=str(SCREENS / f"format-{key}.png"))
                selected=formats[(0 if engine=="chromium" else 4)+(320,390,768,1440).index(width) if engine=="chromium" or width in (320,390) else 5]
                page.locator(f"[data-id={selected}]").click()
                picture=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=")
                page.locator("#portrait").set_input_files({"name":"test.png","mimeType":"image/png","buffer":picture})
                expect(page.locator("#fit-status")).to_have_text("Портрет обновлён")
                page.locator("#phone").fill("+79991234567")
                page.locator("#telegram").fill("@example_user")
                page.locator("#instagram").fill("@example.user")
                page.locator("#submit-order").click()
                expect(page.locator("#receipt")).to_be_visible(timeout=15000)
                expect(page.locator("#order-status")).to_contain_text("Заявка принята")
                assert any(c["name"] == "mdn_session" and c["httpOnly"] for c in context.cookies())
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-receipt.png"), full_page=True)
                page.goto(ORIGIN + "/desk")
                expect(page.locator("#workspace")).to_be_visible()
                orders = page.request.get(ORIGIN + "/api/orders")
                assert orders.ok, orders.status
                rows = orders.json()
                assert len(rows)==1 and rows[0]["name"]=="Тест "+engine+" "+str(width), rows
                response=page.request.get(ORIGIN+"/api/orders/"+rows[0]["id"])
                assert response.ok, response.status
                saved=response.json()["incoming"]["brief"]
                assert saved["template"]==selected, (selected,saved["template"])
                assert saved["contacts"]=={"phone":"+79991234567","telegram":"example_user","instagram":"example.user"},saved["contacts"]
                assert saved["photo"].startswith("data:image/jpeg;base64,")
                assert not errors, (engine, width, errors)
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-desk.png"), full_page=True)
                print(f"PASS gallery browser {engine} {width}", flush=True)
                context.close()
            browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
