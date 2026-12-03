"""Mobile Studio 004, run with repository root served over HTTP."""
import os
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.environ.get("STUDIO_TEST_URL", "http://127.0.0.1:8080")
engine = sys.argv[1]
output = Path("artifacts/flow-004")
output.mkdir(parents=True, exist_ok=True)
expected = "Александра Константиновна Северова-Ветрова"
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    for width in [320, 390, 430]:
        page = browser.new_page(viewport={"width": width, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.route("https://fonts.googleapis.com/**", lambda route: route.abort())
        page.goto(base + "/spatial/studio-004/")
        work = page.frame_locator("#working")
        ref = page.frame_locator("#reference iframe")
        name = work.locator(".cover h4")
        expect(name).to_have_text("Игорь Ветров")
        expect(work.locator(".mpTheme-midnight")).to_have_count(9)
        expect(work.locator(".vp")).to_have_attribute("data-trans", "fade")
        expect(page.locator("#mobile-page")).to_have_text("1 / 9")
        expect(page.locator("#mobile-previous")).to_be_disabled()
        name.tap()
        field = page.get_by_role("textbox", name="Имя", exact=True)
        expect(field).to_be_focused()
        field.fill(expected)
        field.press("Enter")
        expect(name).to_have_text(expected)
        page.get_by_role("button", name="Готово", exact=True).tap()
        expect(page.locator("#panel")).to_be_hidden()
        page.get_by_role("button", name="Следующий экран").tap()
        expect(page.locator("#mobile-page")).to_have_text("2 / 9")
        page.get_by_role("button", name="Эталон", exact=True).tap()
        expect(page.locator("#specimen-work")).to_be_hidden()
        expect(ref.locator(".dots [data-i='1']")).to_have_attribute("aria-current", "true")
        page.get_by_role("button", name="Следующий экран").tap()
        expect(page.locator("#mobile-page")).to_have_text("3 / 9")
        page.get_by_role("button", name="К макету").tap()
        expect(work.locator(".dots [data-i='2']")).to_have_attribute("aria-current", "true")
        assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")
        page.reload()
        expect(name).to_have_text(expected)
        page.get_by_role("button", name="Править", exact=True).tap()
        page.get_by_role("button", name="Вернуть эталонный текст").tap()
        expect(name).to_have_text("Игорь Ветров")
        page.get_by_role("button", name="Готово", exact=True).tap()
        page.screenshot(path=output / f"{engine}-{width}.png", full_page=True)
        assert not errors, errors
        print(engine, width, "passed")
        page.close()
    if engine == "chromium":
        desktop = browser.new_page(viewport={"width": 1280, "height": 950})
        desktop.goto(base + "/spatial/studio-004/")
        desktop.get_by_role("button", name="Сравнить").click()
        expect(desktop.frame_locator("#working").locator(".cover h4")).to_be_visible()
        expect(desktop.frame_locator("#reference iframe").locator(".cover h4")).to_be_visible()
        assert desktop.evaluate("document.documentElement.scrollWidth <= innerWidth")
        print("desktop compare passed")
    browser.close()
