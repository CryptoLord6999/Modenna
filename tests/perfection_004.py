"""Perfection 004 acceptance: actual operator controls plus synthetic branch cases."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/prototypes/"
passed=[]
def check(value,name):
    assert value,name
    passed.append(name)
    print("PASS",name,flush=True)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        ctx=browser.new_context(viewport={"width":1440,"height":1000},accept_downloads=True)
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(base+"modenna-perfection-003.html")
        page.wait_for_function("typeof db !== 'undefined' && !!db")
        page.locator("#exRole").select_option("operator")
        page.evaluate("localStorage.setItem(KEY,JSON.stringify(db))")
        old=page.evaluate("localStorage.getItem(KEY)")
        old_ui=page.evaluate("localStorage.getItem(EXKEY)")
        page.goto(base+"modenna-perfection-004.html")
        page.wait_for_function("typeof opNext==='function' && !!db")
        check(page.evaluate("KEY==='modenna-os-perfection-004' && !locked"),"separate 004 key")
        check(page.evaluate("JSON.stringify(db)===localStorage.getItem(P003_KEY)"),"003 database migrated read-only")
        check(page.evaluate("localStorage.getItem(KEY)===null"),"no initial write")
        check(page.locator("#exRole").input_value()=="operator","003 operator preference inherited")
        expect(page.locator("#opQueue")).to_be_visible()
        check(page.locator("[data-op-row]").count()==3,"all active demo orders")
        before=page.evaluate("JSON.stringify(db)")
        check(page.locator("[data-op-row='MDN-0752']").get_attribute("data-op-state")=="blocked","unpaid classification")
        check("Не учтена оплата" in page.locator("[data-op-row='MDN-0752']").inner_text(),"explicit unpaid reason")
        check(page.locator("[data-op-row='MDN-0751']").get_attribute("data-op-state")=="ready","assembly ready")
        check(page.locator("[data-op-row='MDN-0753']").get_attribute("data-op-state")=="blocked","quality blocked")
        check("Сохранённая версия" in page.locator("[data-op-row='MDN-0753']").inner_text(),"quality reason")
        for key,count in [("ready",1),("blocked",2),("waiting",0),("all",3)]:
            page.locator(f'[data-op-filter="{key}"]').click()
            check(page.locator("[data-op-row]").count()==count,"filter "+key)
            check(page.evaluate("(k)=>document.activeElement.dataset.opFilter===k",key),"filter focus "+key)
        check(page.evaluate("JSON.stringify(db)") == before,"filter read-only")
        page.locator("[data-aw-order='MDN-0752']").click()
        check(page.evaluate("selected==='MDN-0752' && owTab==='finance'"),"one click to payment")
        expect(page.locator(".opHint")).to_contain_text("Не учтена оплата")
        check(page.evaluate("JSON.stringify(db)") == before,"opening order read-only")
        page.locator('[data-form="payment"] button').click()
        check(page.evaluate("find('MDN-0752').paid===find('MDN-0752').price"),"existing payment form works")
        page.locator("#drawer [data-act=close]").click()
        check(page.locator("[data-op-row='MDN-0752']").get_attribute("data-op-state")=="ready","queue updates after payment")
        page.locator("[data-aw-order='MDN-0752']").click()
        check(page.evaluate("owTab==='studio'"),"paid order routes to Studio")
        advance=page.locator("#drawer [data-act=advance]")
        expect(advance).to_have_text("Начать сборку")
        advance.click()
        expect(advance).to_have_text("Передать на согласование")
        advance.click()
        expect(advance).to_have_text("Передать на проверку")
        page.locator("#drawer [data-act=close]").click()
        page.locator("[data-op-filter='waiting']").click()
        check(page.locator("[data-op-row='MDN-0752']").count()==1,"waiting after explicit transition")
        page.locator("[data-op-filter='all']").click()
        page.locator("[data-aw-order='MDN-0752']").click()
        advance.click()
        page.locator("#drawer [data-act=close]").click()
        check(page.locator("[data-op-row='MDN-0752']").get_attribute("data-op-state")=="blocked","quality gate still blocks")
        page.locator("[data-aw-order='MDN-0752']").click()
        check(page.evaluate("owTab==='quality'"),"quality direct route")
        check(page.get_by_role("button",name="Утвердить локальный выпуск",exact=True).count()==0,"no bypass of quality")
        page.locator("#drawer [data-act=close]").click()
        page.locator('[data-op-legacy="dash"] summary').first.click()
        expect(page.locator("#exConfig")).to_be_visible()
        check(page.locator("[data-op-legacy-order]").count()>0,"legacy recommendations preserved")
        page.evaluate("go('studio')")
        check(page.locator("#opQueue").get_attribute("data-op-scope")=="studio","operator Studio queue")
        page.locator('[data-op-legacy="studio"] summary').first.click()
        expect(page.locator('[data-op-legacy="studio"] table')).to_be_visible()
        page.evaluate("go('quality')")
        check(page.locator("#opQueue").get_attribute("data-op-scope")=="quality","operator quality queue")
        check(page.locator("[data-op-row='MDN-0751']").count()==0,"quality excludes assembly")
        page.locator('[data-op-legacy="quality"] summary').first.click()
        check(page.locator('[data-op-legacy="quality"] [data-act=open]').count()==3,"old quality list retained")
        # Pure classifier fixtures, no fake data persisted and no simulated production success.
        cases=[
            ("no stock","blocked","touch","Нет свободных носителей",{"stockUsed":False,"nfc":"Не заказан","ship":""},0,None),
            ("reserve","ready","touch","Зарезервируйте",{"stockUsed":False,"nfc":"Не заказан","ship":""},2,None),
            ("NFC","ready","touch","проверку носителя",{"stockUsed":True,"nfc":"Зарезервирован","ship":""},2,None),
            ("pack","ready","touch","упаковку",{"stockUsed":True,"nfc":"Проверен","ship":""},2,None),
            ("ship","ready","touch","перевозчика",{"stockUsed":True,"nfc":"Проверен","ship":""},2,{"state":"packed","carrier":"","legacy":False}),
            ("finish","ready","studio","завершить",{"stockUsed":True,"nfc":"Проверен","ship":"DEMO"},2,{"state":"shipped","carrier":"demo","legacy":False})
        ]
        for name,state,tab,reason,fields,stock,delivery in cases:
            result=page.evaluate("""(p)=>{const x=clone(db),o={...find('MDN-0751'),stage:4,...p.fields};x.stock.metal=p.stock;if(p.delivery)x.factory.delivery[o.id]=p.delivery;else delete x.factory.delivery[o.id];return opNext(o,x,false)}""",{"fields":fields,"stock":stock,"delivery":delivery})
            check(result["state"]==state and result["tab"]==tab and reason in result["reason"],"classifier "+name)
        check(page.evaluate("opNext(find('MDN-0751'),db,true).state==='blocked'"),"locked classification")
        page.evaluate("go('dash')")
        for role in ["executive","designer","production"]:
            page.locator("#exRole").select_option(role)
            check(page.locator("#opQueue").count()==0,"unchanged other mode "+role)
        page.locator("#exRole").select_option("operator")
        for width,height in [(1440,1000),(768,1024),(390,844)]:
            page.set_viewport_size({"width":width,"height":height})
            for theme in ["light","dark"]:
                if page.evaluate("db.theme")!=theme:
                    if not page.locator("#awSettings").evaluate("(el)=>el.open"):
                        page.locator("#awSettings summary").click()
                    page.locator("#theme").click()
                for route in ["dash","studio","quality"]:
                    page.evaluate("(r)=>go(r)",route)
                    check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"layout {width} {theme} {route}")
        check(page.evaluate("localStorage.getItem(P003_KEY)") == old,"003 database unchanged")
        check(page.evaluate("localStorage.getItem('modenna-os-perfection-003-ui')") == old_ui,"003 UI preferences unchanged")
        check(page.evaluate("localStorage.getItem(KEY)!==null"),"004 data persisted")
        check(not errors,"no uncaught page errors "+str(errors))
        browser.close()
finally:
    server.shutdown()
print("PERFECTION 004:",len(passed),"checks passed")
