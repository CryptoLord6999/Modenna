"""Real pilot command: guest order -> operator -> Studio -> QC -> approval.
Only synthetic data and a disposable CI database.
"""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8799"
SCREENS=ROOT/"union-005-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",MODENNA_UNION_CLIENT="1",MODENNA_UNION_ATELIER="1",MODENNA_UNION_COMMAND="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8799",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","union/command/start.mjs"],cwd=ROOT,env=env)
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
                name="Command "+engine+" "+str(width)
                g.goto(ORIGIN)
                g.locator("#fitting summary").click()
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                g.locator("[data-id=one]").click()
                g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click()
                expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                g.locator("#smart-account").click()
                expect(g.locator("#workspace")).to_be_visible()
                expect(g.locator("#command-filter")).to_be_hidden()
                # Signature 008 has a separate client surface; Command remains operator-only.
                expect(g.locator("body")).to_have_attribute("data-mdn-surface","client")
                expect(g.locator("#command-summary")).to_be_hidden()
                expect(g.locator("#union-order-context")).to_be_hidden()
                expect(g.locator("#union-next")).to_have_text("")
                page.goto(ORIGIN+"/desk")
                expect(page.locator("#login")).to_be_visible()
                expect(page.locator("#union-order-context")).to_be_hidden()
                expect(page.locator("#command-filter")).to_be_hidden()
                page.locator("#login-name").fill("demo-operator");page.locator("#password").fill(env["PILOT_OPERATOR_PASSWORD"])
                page.get_by_role("button",name="Войти").click()
                expect(page.locator("body")).to_have_attribute("data-mdn-surface","command")
                expect(page.locator("#command-filter")).to_be_visible()
                expect(page.locator("#command-summary")).to_contain_text("доступных заказов")
                expect(page.locator("body")).to_have_attribute("data-union-command","005")
                assert page.locator("body").evaluate("e=>getComputedStyle(e).backgroundColor")=="rgb(24, 30, 28)"
                expect(page.locator("#union-home")).to_have_attribute("href","/union")
                expect(page.locator("#union-next")).to_have_text("Выберите заказ в очереди.")
                page.locator("#union-focus-queue").click()
                expect(page.locator("#search")).to_be_focused()
                row=page.locator(f'#queue button[data-id="{rid}"]')
                expect(row).to_be_visible()
                assert name not in row.inner_text(),"Unassigned order must not reveal client name"
                page.locator("#search").fill(rid)
                page.locator('[data-command-stage="received"]').click()
                expect(row).to_be_visible()
                expect(page.locator("#command-summary")).to_contain_text("Показано 1 из")
                page.locator('[data-command-stage="approved"]').click()
                expect(row).to_be_hidden();expect(page.locator("#command-empty")).to_be_visible()
                page.locator('[data-command-stage="received"]').click()
                row.click()
                expect(page.locator("#brief")).to_contain_text("Данные открываются назначенному оператору")
                expect(page.locator("#union-next")).to_contain_text("Возьмите заявку")
                expect(page.locator("#union-focus-canvas")).to_be_hidden()
                expect(page.locator("#union-focus-quality")).to_be_hidden()
                page.locator("#union-focus-actions").click()
                expect(page.locator("#actions")).to_be_focused()
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-queue.png"),full_page=True)
                page.get_by_role("button",name="Взять в работу").click()
                expect(page.locator("#stage")).to_contain_text("В работе")
                page.locator('[data-command-stage="in_work"]').click()
                expect(row).to_contain_text(name)
                f=page.frame_locator("#canvas")
                expect(f.locator("#name")).to_have_value(name)
                expect(f.locator("body")).to_have_attribute("data-union-atelier","004")
                expect(page.locator("#union-next")).to_contain_text("Подготовьте макет")
                page.locator("#union-focus-canvas").click()
                expect(page.locator("#canvas")).to_be_focused()
                expect(f.locator("[data-id=one]")).to_have_attribute("aria-pressed","true")
                f.locator("#name").fill(name+" Studio")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-studio.png"),full_page=True)
                page.get_by_role("button",name="На контроль качества").click()
                expect(page.locator("#stage")).to_contain_text("Контроль качества")
                page.locator('[data-command-stage="review"]').click()
                expect(row).to_be_visible()
                expect(page.get_by_role("button",name="На согласование")).to_be_disabled()
                expect(page.locator("#union-next")).to_contain_text("Подтвердите проверки")
                page.locator("#union-focus-quality").click()
                expect(page.locator("#qc")).to_be_focused()
                for key in ("profile","contacts","media","mobile"):
                    page.locator(f"[data-check={key}]").check()
                    expect(page.locator("#status")).to_have_text("Сохранено")
                page.get_by_role("button",name="На согласование").click()
                expect(page.locator("#stage")).to_contain_text("На согласовании")
                page.locator('[data-command-stage="awaiting"]').click()
                expect(row).to_be_visible()
                expect(page.locator("#command-history-label")).to_be_visible()
                expect(page.locator("#union-next")).to_contain_text("Ожидается решение")
                expect(page.locator("#union-focus-quality")).to_be_hidden()
                page.locator("#union-focus-history").click()
                expect(page.locator("#history")).to_be_focused()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,"overflow")
                page.screenshot(path=str(SCREENS/f"{engine}-{width}-awaiting.png"),full_page=True)
                g.reload()
                g.locator(f'#queue button[data-id="{rid}"]').click()
                expect(g.frame_locator("#canvas").frame_locator("#preview").locator("#name")).to_have_text(name+" Studio")
                g.once("dialog",lambda d:d.accept())
                g.get_by_role("button",name="Согласовать версию 1").click()
                expect(g.locator("#stage")).to_contain_text("Согласована")
                # Verify operator logout removes role-specific presentation and data.
                page.locator("#logout").click();expect(page.locator("#login")).to_be_visible()
                expect(page.locator("#command-filter")).to_be_hidden()
                assert page.locator("body").get_attribute("data-mdn-surface") is None
                assert page.locator("body").get_attribute("data-union-command") is None
                expect(page.locator("#union-next")).to_have_text("")
                expect(page.locator("#queue button")).to_have_count(0)
                assert not errors,errors
                print("PASS Union Command",engine,width,flush=True)
                guest.close();op.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
