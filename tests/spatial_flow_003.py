"""Desktop Studio acceptance against the deployed directory layout."""
import os
import re
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = os.environ.get("STUDIO_TEST_URL", "http://127.0.0.1:8080")
engine = sys.argv[1]
output = Path("artifacts/flow-003")
output.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    for width in (1440, 1024, 390):
        page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.route("https://fonts.googleapis.com/**", lambda route: route.abort())
        page.goto(url)
        page.get_by_role("button", name="Открыть заказы").click()
        page.get_by_role("link", name="Игорь Ветров", exact=False).click()
        work = page.frame_locator("#working")
        ref = page.frame_locator("#reference iframe")
        name = work.locator(".cover h4")
        expect(name).to_have_text("Игорь Ветров")
        page.get_by_role("button", name="Сравнить").click()
        expect(ref.locator(".cover h4")).to_have_text("Игорь Ветров")
        for frame in (ref, work):
            expect(frame.locator(".vp")).to_have_attribute("data-trans", "fade")
            expect(frame.locator(".mpTheme-midnight")).to_have_count(9)
        def signature(frame):
            expect(frame.locator('[data-scr="cover"]')).to_have_class(re.compile(r"\bscrOn\b"))
            frame.locator("body").evaluate("async el => { await el.ownerDocument.fonts.ready; }")
            return frame.locator(".cover").evaluate("""el => {
              const h = el.querySelector('h4'), c = getComputedStyle(h);
              return [h.textContent, c.fontFamily, c.fontSize, c.fontWeight, c.letterSpacing,
                      c.color, h.offsetLeft, h.offsetTop, h.offsetWidth, h.offsetHeight, el.querySelector('img').src];
            }""")
        assert signature(work) == signature(ref), (signature(work)[:-1],signature(ref)[:-1])
        page.screenshot(path=output / f"{engine}-{width}.png", full_page=True)
        name.click()
        typed = work.get_by_role("textbox", name="Имя", exact=True)
        typed.fill("Вернуть")
        typed.press("Escape")
        expect(name).to_have_text("Игорь Ветров")
        name.click()
        typed.fill("Ирина Ветрова")
        typed.press("Enter")
        expect(name).to_have_text("Ирина Ветрова")
        expect(ref.locator(".cover h4")).to_have_text("Игорь Ветров")
        work.locator(".cover .cvRole").click()
        role = work.get_by_role("textbox", name="Подпись", exact=True)
        role.fill("Фотограф · Иркутск")
        role.press("Enter")
        expect(work.locator(".cover .cvRole")).to_have_text("Фотограф · Иркутск")
        work.locator('.dots [data-i="1"]').click()
        expect(ref.locator('.dots [data-i="1"]')).to_have_attribute("aria-current", "true")
        expect(work.locator('[data-scr="about"] .csChips')).to_contain_text("Иркутск")
        page.reload()
        expect(name).to_have_text("Ирина Ветрова")
        page.get_by_role("button", name="Инструменты").click()
        page.get_by_role("button", name="Вернуть эталонный текст").click()
        expect(name).to_have_text("Игорь Ветров")
        page.get_by_role("button", name="Сравнить").click()
        expect(ref.locator(".cover h4")).to_be_visible()
        assert signature(work) == signature(ref), (signature(work)[:-1],signature(ref)[:-1])
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.get_by_role("link", name="Заказы").click()
        expect(page.get_by_role("heading", name="Заказы", exact=True)).to_be_visible()
        assert not errors, errors
        print(engine, width, "passed")
        page.close()
    browser.close()
