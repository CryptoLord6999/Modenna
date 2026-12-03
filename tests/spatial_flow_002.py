"""Browser acceptance for Flow 002. Requires Playwright and a browser."""
import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts" / "flow-002"
PHOTO = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMwTpsJAAICATNWh+JUAAAAAElFTkSuQmCC")


def run(page, engine, width, reduced, mobile):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((ROOT / "spatial" / "flow-002.html").as_uri())
    expect(page.get_by_role("heading", name="Пульт", exact=True)).to_be_visible()
    page.get_by_role("button", name="Открыть заказы").click()
    page.get_by_role("button", name="Открыть макет").click()
    expect(page.get_by_role("heading", name="Studio", exact=True)).to_be_visible()
    page.get_by_role("button", name="Редактировать: Имя").click()
    name = page.get_by_label("Имя", exact=True)
    expect(name).to_be_focused()
    card = page.locator(".mock-card")
    expect(card.get_by_role("textbox", name="Имя", exact=True)).to_be_focused()
    name.fill("Отменённое имя")
    name.press("Escape")
    expect(name).to_have_value("Анна Ветрова")
    expect(card.get_by_role("button", name="Редактировать: Имя")).to_be_focused()
    card.get_by_role("button", name="Редактировать: Имя").click()
    name.fill("Ирина Миронова")
    name.press("Enter")
    card.get_by_role("button", name="Редактировать: Подпись").click()
    role = card.get_by_role("textbox", name="Подпись", exact=True)
    role.fill("Архитектор")
    page.get_by_role("heading", name="Макет визитки").click()
    expect(card).to_contain_text("Архитектор")
    expect(card).to_contain_text("Ирина Миронова")
    page.get_by_role("button", name="Бумага", exact=True).click()
    expect(card).to_have_attribute("data-skin", "paper")
    page.get_by_role("button", name="Поднять подпись ателье").click()
    expect(card.locator(".specimen-face > :nth-child(2)")).to_have_class("specimen-id")
    page.get_by_role("button", name="Отменить оформление").click()
    expect(card.locator(".specimen-face > :nth-child(2)")).to_have_class("mock-profile")
    expect(name).to_have_value("Ирина Миронова")
    page.get_by_text("Фото и переходы", exact=True).click()
    picker = page.get_by_label("Фото визитки", exact=True)
    picker.set_input_files({"name": "invalid.png", "mimeType": "image/png", "buffer": b"not an image"})
    expect(page.get_by_role("status")).to_have_text("Фото не удалось прочитать.")
    picker.set_input_files({"name": "photo.png", "mimeType": "image/png", "buffer": PHOTO})
    expect(page.get_by_role("status")).to_have_text("Фото добавлено в локальный черновик")
    expect(page.locator(".portrait")).to_be_visible()
    assert page.locator(".portrait").evaluate("(img) => img.complete && img.naturalWidth === 1")
    page.get_by_label("Переход между сторонами", exact=True).select_option("fade")
    page.get_by_role("button", name="Показать вторую сторону").click()
    expect(card.locator(".specimen-back.fade")).to_be_visible()
    if reduced:
        assert card.locator(".specimen-back").evaluate("(el) => getComputedStyle(el).animationName") == "none"
    page.get_by_role("button", name="Показать первую сторону").click()
    expect(page.locator(".portrait")).to_be_visible()
    page.get_by_role("button", name="К проверке", exact=True).click()
    page.get_by_role("checkbox", name="Имя и подпись", exact=True).check()
    expect(page.locator(".status")).to_contain_text("1 из 3")
    page.get_by_role("button", name="Вернуться в Studio").click()
    expect(page.locator(".portrait")).to_be_visible()
    expect(card).to_have_attribute("data-skin", "paper")
    page.get_by_text("Фото и переходы", exact=True).click()
    expect(page.get_by_label("Переход между сторонами", exact=True)).to_have_value("fade")
    page.get_by_role("button", name="Убрать фото").click()
    expect(page.locator(".portrait")).to_be_hidden()
    page.get_by_role("button", name="Сбросить демоправки").click()
    expect(card).to_have_attribute("data-skin", "atelier")
    expect(page.get_by_label("Имя", exact=True)).to_have_value("Анна Ветрова")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "Page overflows horizontally"
    if mobile:
        expect(page.get_by_role("navigation", name="Мобильная навигация")).to_be_visible()
    else:
        expect(page.get_by_role("navigation", name="Рабочие пространства")).to_be_visible()
    assert not errors, errors
    page.screenshot(path=str(OUT / f"{engine}-{width}.png"), full_page=True, animations="disabled")
    print(f"{engine} / {width}px / reduced motion {reduced}: passed")


if __name__ == "__main__":
    engine = sys.argv[1]
    if engine not in {"chromium", "webkit"}:
        raise ValueError(engine)
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = getattr(pw, engine).launch()
        for width in (320, 390, 768, 1440):
            mobile = width <= 390
            ctx = browser.new_context(
                viewport={"width": width, "height": 900}, is_mobile=mobile, has_touch=mobile,
                device_scale_factor=2 if mobile else 1, reduced_motion="reduce" if width == 320 else "no-preference",
            )
            try:
                run(ctx.new_page(), engine, width, width == 320, mobile)
            finally:
                ctx.close()
        browser.close()
