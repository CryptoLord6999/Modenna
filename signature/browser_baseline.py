"""Capture the actual Unity 010 guest flow on a disposable CI database."""
import os
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "http://127.0.0.1:8772"
SCREENS = ROOT / "signature-evidence"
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
                expect(page.get_by_role("link", name="Мои заказы")).to_be_visible()
                assert not any(c["name"] == "mdn_session" for c in context.cookies())
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-gallery.png"), full_page=True)
                page.locator("#fitting summary").click()
                page.locator("#name").fill("Тест " + engine + " " + str(width))
                page.locator("#role").fill("Дизайнер")
                page.locator("[data-id=one]").click()
                page.locator("#phone").fill("+79991234567")
                page.locator("#submit-order").click()
                expect(page.locator("#receipt")).to_be_visible(timeout=15000)
                expect(page.locator("#order-status")).to_contain_text("Заявка принята")
                assert any(c["name"] == "mdn_session" and c["httpOnly"] for c in context.cookies())
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-receipt.png"), full_page=True)
                page.goto(ORIGIN + "/desk")
                expect(page.locator("#workspace")).to_be_visible()
                orders = page.request.get(ORIGIN + "/api/orders")
                assert orders.ok, orders.status
                assert not errors, (engine, width, errors)
                page.screenshot(path=str(SCREENS / f"{engine}-{width}-desk.png"), full_page=True)
                print(f"PASS guest browser {engine} {width}", flush=True)
                context.close()
            browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
