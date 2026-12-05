"""Signature 008: real pilot finance and strictly own-order service, two browsers."""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8800"
SCREENS=ROOT/"union-006-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",MODENNA_UNION_CLIENT="1",MODENNA_UNION_ATELIER="1",MODENNA_UNION_COMMAND="1",MODENNA_UNION_EXECUTIVE="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8800",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","union/executive/start.mjs"],cwd=ROOT,env=env)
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
                view={"width":width,"height":844}
                guest=browser.new_context(viewport=view,reduced_motion="reduce")
                director=browser.new_context(viewport=view,reduced_motion="reduce")
                outsider=browser.new_context(viewport=view)
                g=guest.new_page();d=director.new_page();errors=[]
                for tab in (g,d):tab.on("pageerror",lambda e:errors.append(str(e)))
                name=f"Executive {engine} {width}"
                g.goto(ORIGIN);g.locator("#fitting summary").click()
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                g.locator("[data-id=one]").click();g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                service=ORIGIN+"/api/client/service/"+rid
                assert outsider.request.get(service).status==401
                assert outsider.request.post(ORIGIN+"/api/guest-session",data={},headers={"Origin":ORIGIN}).status==201
                assert outsider.request.get(service).status==404
                assert guest.request.get(service).json()=={"subscription":None}
                assert guest.request.get(ORIGIN+"/director").status==403
                g.goto(ORIGIN+"/desk");g.locator(f'#queue button[data-id="{rid}"]').click()
                expect(g.locator("body")).to_have_attribute("data-mdn-surface","client")
                expect(g.locator("#client-overview")).to_contain_text("Доступно заказов: 1")
                expect(g.locator("#client-next")).to_contain_text("Заявка принята")
                expect(g.locator("#client-plan")).to_have_text("Подписка не оформлена")
                d.goto(ORIGIN+"/desk");d.locator("#login-name").fill("demo-director");d.locator("#password").fill(env["PILOT_DIRECTOR_PASSWORD"])
                d.get_by_role("button",name="Войти").click()
                d.get_by_role("link",name="Управление").click()
                expect(d.locator("body")).to_have_attribute("data-mdn-surface","executive")
                expect(d.locator("body")).to_have_attribute("data-union-executive","006")
                expect(d.locator("header .brand")).to_have_attribute("href","/union")
                expect(d.locator("#status")).to_have_text("Данные актуальны")
                assert director.request.get(service).status==403
                date=d.locator("#to").input_value()
                url=ORIGIN+"/api/director/dashboard?from="+d.locator("#from").input_value()+"&to="+date
                before=director.request.get(url).json()
                counts={x["status"]:x["count"] for x in before["stages"]}
                expect(d.locator("#union-production")).to_have_text(str(sum(counts.get(k,0) for k in ("received","in_work","review"))))
                expect(d.locator("#union-awaiting")).to_have_text(str(counts.get("awaiting",0)))
                expect(d.locator("#union-approved")).to_have_text(str(counts.get("approved",0)))
                expect(d.locator("#union-snapshot-status")).to_have_text("Данные сервера")
                assert outsider.request.get(url).status==403
                assert guest.request.get(url).status==403
                def totals(data,kind):return sum(int(x["total"]) for x in data["finance"] if x["kind"]==kind)
                d.get_by_text("Добавить операцию",exact=True).click()
                for kind,amount in (("income","100,25"),("expense","20,25")):
                    d.locator("#kind").select_option(kind);d.locator("#amount").fill(amount);d.locator("#cash-order").fill(rid)
                    d.locator("#note").fill(name+" "+kind);d.locator("#cash button").click()
                    expect(d.locator("#status")).to_have_text("Запись сохранена")
                    expect(d.locator("#ledger")).to_contain_text(name+" "+kind)
                    expect(d.locator("#amount")).to_have_value("")
                after=director.request.get(url).json()
                assert totals(after,"income")-totals(before,"income")==10025
                assert totals(after,"expense")-totals(before,"expense")==2025
                assert after["totals"]["orders"]==before["totals"]["orders"]
                expect(d.locator("#executive-categories")).to_contain_text("Поступление")
                expect(d.locator("#executive-categories")).to_contain_text("Расход")
                expect(d.locator("#executive-period")).to_contain_text(date)
                expect(d.locator("#flow meter")).to_have_count(2)
                d.get_by_text("Движение по дням",exact=True).click()
                expect(d.locator("#executive-daily")).to_contain_text(date)
                d.get_by_text("Добавить состояние подписки",exact=True).click()
                for state,amount,label in (("active","290","Активна"),("paused","290","Пауза")):
                    d.locator("#sub-order").fill(rid);d.locator("#sub-status").select_option(state);d.locator("#sub-amount").fill(amount)
                    d.locator("#subscription button").click();expect(d.locator("#status")).to_have_text("Запись сохранена")
                    expect(d.locator("#subscriptions tr").filter(has_text=rid)).to_contain_text(label)
                    assert guest.request.get(service).json()=={"subscription":{"status":state,"amount":"29000"}}
                    assert outsider.request.get(service).status==404
                    current=director.request.get(url).json()
                    for key in ("active","paused","cancelled"):
                        expect(d.locator("#union-"+key)).to_have_text(str(sum(x["status"]==key for x in current["subscriptions"])))
                    def mrr(data):return sum(int(x["amount"]) for x in data["subscriptions"] if x["status"]=="active")
                    assert mrr(current)-mrr(before)==(29000 if state=="active" else 0)
                    g.reload();g.locator(f'#queue button[data-id="{rid}"]').click()
                    expect(g.locator("#client-plan")).to_contain_text(label)
                    expect(g.locator("#client-plan")).to_contain_text("290")
                d.route("**/api/director/dashboard?*",lambda route:route.fulfill(status=503,content_type="application/json",body=\'{"error":"Test unavailable"}\'))
                d.locator("#period button").click()
                expect(d.locator("#union-snapshot-status")).to_have_text("Срез недоступен")
                expect(d.locator("#union-production")).to_have_text("—")
                expect(d.locator("#income")).to_have_text("—")
                d.unroute("**/api/director/dashboard?*")
                d.locator("#period button").click()
                expect(d.locator("#union-snapshot-status")).to_have_text("Данные сервера")
                for tab,label in ((g,"client"),(d,"executive")):
                    assert tab.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,label,"overflow")
                    tab.screenshot(path=str(SCREENS/f"{engine}-{width}-{label}.png"),full_page=True)
                g.get_by_role("button",name="Выйти").click()
                expect(g.locator("#client-service")).to_be_hidden()
                expect(g.locator("#client-plan")).to_have_text("")
                expect(g.locator("#client-overview")).to_be_hidden()
                assert guest.request.get(service).status==401
                assert not errors,errors
                print("PASS Union Executive & Client",engine,width,flush=True)
                guest.close();director.close();outsider.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
