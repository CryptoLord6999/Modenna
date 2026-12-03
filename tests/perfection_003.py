"""Perfection 003 UI acceptance (Chromium, isolated demo state)."""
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
        page.goto(base+"modenna-os-010.html")
        page.wait_for_function("typeof db !== 'undefined' && !!db")
        page.evaluate("localStorage.setItem(KEY,JSON.stringify(db))")
        old=page.evaluate("localStorage.getItem(KEY)")
        page.goto(base+"modenna-perfection-003.html")
        page.wait_for_function("typeof awPrimary !== 'undefined' && !!db")
        check(page.evaluate("KEY==='modenna-os-perfection-003' && !locked"),"isolated boot")
        check(page.evaluate("JSON.stringify(db)===localStorage.getItem(GENESIS_KEY)"),"read-only Genesis seed migration")
        check(page.evaluate("localStorage.getItem(KEY)===null"),"no initial write")
        expected={"executive":["dash","orders","finance","analytics"],"operator":["dash","intake","orders","studio"],"designer":["dash","orders","studio","quality"],"production":["dash","touch","stock","delivery"]}
        for role,ids in expected.items():
            page.locator("#exRole").select_option(role)
            check(page.locator("#nav [data-act=nav]").evaluate_all("(els)=>els.map(e=>e.dataset.id)")==ids,"desktop primary "+role)
            check(page.locator("#spDock [data-sp=nav]").evaluate_all("(els)=>els.map(e=>e.dataset.id)")==ids,"mobile primary "+role)
        page.locator("#exRole").select_option("operator")
        for nav in ["dash","intake","orders","studio","touch","stock","delivery","clients","subs","finance","quality","analytics"]:
            page.locator("#nav [data-sp=more]").click()
            check(page.evaluate("spMatches.filter(x=>x.kind==='nav').length===12"),"all routes catalog "+nav)
            index=page.evaluate("(id)=>spMatches.findIndex(x=>x.kind==='nav'&&x.id===id)",nav)
            page.locator(f'#spResults [data-index="{index}"]').click()
            check(page.evaluate("(id)=>ws===id",nav),"UI route "+nav)
        page.evaluate("go('dash')")
        before=page.evaluate("JSON.stringify(db)")
        page.locator('[data-aw-order="MDN-0752"]').click()
        expect(page.locator('.owNav [data-ow-tab="finance"]')).to_have_attribute("aria-pressed","true")
        check(page.evaluate("selected==='MDN-0752' && owTab==='finance'"),"contextual payment")
        page.locator('#drawer [data-act="close"]').click()
        check(page.evaluate("JSON.stringify(db)") == before,"recommendation read-only")
        page.locator("#spSearch").click()
        page.locator("#spQuery").fill("MDN-0753")
        page.locator("#spResults [data-sp=choose]").first.click()
        check(page.evaluate("selected==='MDN-0753' && owTab==='quality'"),"search opens exact quality context")
        page.locator('#drawer [data-act="close"]').click()
        page.locator("#spSearch").click()
        expect(page.locator("#spQuery")).to_have_value("MDN-0753")
        page.locator("#spQuery").fill("Демо: новый клиент")
        page.locator("#spResults [data-sp=choose]").first.click()
        check(page.evaluate("ws==='intake' && document.activeElement.dataset.act==='convert'"),"search focuses exact lead")
        check(page.evaluate("JSON.stringify(db)") == before,"search read-only")
        page.evaluate("go('studio');openOrder('MDN-0751')")
        theme=page.locator('[data-ds-form=preview] select[name=theme]')
        target=theme.evaluate("(el)=>Array.from(el.options).find(o=>o.value!==el.value).value")
        theme.select_option(target)
        page.once("dialog",lambda d:d.dismiss())
        page.locator('.owNav [data-ow-tab="summary"]').click()
        check(page.evaluate("owTab==='studio'"),"cancel dirty navigation")
        expect(theme).to_have_value(target)
        page.once("dialog",lambda d:d.accept())
        page.locator('.owNav [data-ow-tab="summary"]').click()
        check(page.evaluate("owTab==='summary'"),"confirm dirty navigation")
        page.locator('#drawer [data-act="close"]').click()
        page.locator("#awSettings summary").click()
        expect(page.locator("#restore")).to_be_visible()
        expect(page.locator("#backup")).to_be_visible()
        page.locator("#theme").click()
        check(page.evaluate("localStorage.getItem(KEY)!==null"),"writes use Perfection key")
        check(page.evaluate("localStorage.getItem(GENESIS_KEY)") == old,"Genesis data not overwritten")
        page.locator("#awSettings summary").click()
        for width,height in [(1440,1000),(768,1024),(390,844)]:
            page.set_viewport_size({"width":width,"height":height})
            page.evaluate("go('dash')")
            check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"layout {width}")
            if width==390:
                page.locator("#spDock [data-sp=more]").click()
                check(page.evaluate("spMatches.filter(x=>x.kind==='nav').length===12"),"mobile all routes")
                page.keyboard.press("Escape")
                check(page.evaluate("document.activeElement.dataset.sp==='more'"),"mobile focus restore")
        check(not errors,"no uncaught page errors "+str(errors))
        browser.close()
finally:
    server.shutdown()
print("PERFECTION 003:",len(passed),"checks passed")
