"""Perfection 005 — Executive Experience browser acceptance."""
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
        page.goto(base+"modenna-perfection-004.html")
        page.wait_for_function("typeof db !== 'undefined' && !!db")
        page.locator("#exRole").select_option("executive")
        page.evaluate("localStorage.setItem(KEY,JSON.stringify(db))")
        old=page.evaluate("localStorage.getItem(KEY)")
        old_ui=page.evaluate("localStorage.getItem(EXKEY)")
        page.goto(base+"modenna-perfection-005.html")
        page.wait_for_function("typeof e5Snapshot==='function' && !!db")
        check(page.evaluate("KEY==='modenna-os-perfection-005' && !locked"),"isolated 005")
        check(page.evaluate("JSON.stringify(db)===localStorage.getItem(P004_KEY)"),"read-only 004 migration")
        check(page.evaluate("localStorage.getItem(KEY)===null"),"no initial write")
        expect(page.locator("#e5Overview")).to_be_visible()
        before=page.evaluate("JSON.stringify(db)")
        for period in ["7","30","all"]:
            page.locator("#exPeriod").select_option(period)
            check(page.evaluate("""()=>{const s=e5Snapshot(db,exPrefs.period),f=exFinance(db,exPrefs.period),b=e5Buckets(f,exPrefs.period);return s.cash.net===f.net&&fiRound(b.reduce((n,x)=>n+x.incoming,0))===f.incoming&&fiRound(b.reduce((n,x)=>n+x.outgoing,0))===f.outgoing}"""),"cash chart reconciles "+period)
            for key,expr in [("incoming","s.cash.incoming"),("outgoing","s.cash.outgoing"),("net","s.cash.net"),("mrr","s.mrr"),("receivable","s.receivable")]:
                expected=page.evaluate("(expr)=>{const s=e5Snapshot(db,exPrefs.period);return rub(eval(expr))}",expr)
                expect(page.locator(f'[data-e5-kpi="{key}"]')).to_have_text(expected)
            check(page.evaluate("Number(document.querySelector('[data-e5-kpi=active]').textContent)===db.orders.filter(o=>o.stage<5).length"),"active count "+period)
        check(page.evaluate("JSON.stringify(db)") == before,"period and snapshot read-only")
        check(page.locator('[data-e5-issue="order:MDN-0752"]').count()==1,"one issue per unpaid order")
        issue=page.locator('[data-e5-issue="order:MDN-0752"]')
        if not issue.is_visible():
            page.locator("#e5More summary").click()
        issue.locator("button").click()
        check(page.evaluate("selected==='MDN-0752' && owTab==='finance'"),"direct unpaid drilldown")
        check(page.evaluate("JSON.stringify(db)") == before,"no automatic payment")
        page.locator("#drawer [data-act=close]").click()
        page.locator('.e5Cash [data-e5-route=finance]').click()
        check(page.locator("#fiPeriod").input_value()=="all","finance drilldown carries period")
        page.locator("#fiPeriod").select_option("7")
        page.evaluate("go('dash')")
        check(page.locator("#exPeriod").input_value()=="7","finance period synchronized back")
        page.locator("#e5Legacy summary").first.click()
        page.locator("#exConfig summary").click()
        page.locator('[data-ex-widget="stock"]').check()
        check(page.evaluate("exPrefs.widgets.includes('stock')"),"executive custom widget")
        page.locator("#exRole").select_option("operator")
        expect(page.locator("#opQueue")).to_be_visible()
        page.locator("#exPeriod").select_option("30")
        page.locator("#exRole").select_option("executive")
        check(page.evaluate("exPrefs.widgets.includes('stock') && exPrefs.period==='7'"),"mode settings restored")
        page.reload()
        page.wait_for_function("typeof e5Snapshot==='function' && !!db")
        check(page.evaluate("exPrefs.role==='executive' && exPrefs.widgets.includes('stock') && exPrefs.period==='7'"),"mode settings persisted")
        page.locator("#exRole").select_option("operator")
        check(page.evaluate("exPrefs.period==='30'"),"operator period retained")
        page.locator("#exRole").select_option("executive")
        # Synthetic read-only edge cases; not persisted.
        check(page.evaluate("""()=>{const x=clone(db),o=x.orders[0];o.due=exDate(-2);x.stock.metal=0;const s=e5Snapshot(x,'all',day(),false);return s.overdue===1&&s.issues.some(i=>i.id==='stock:metal')&&s.issues.filter(i=>i.id==='order:'+o.id).length===1}"""),"overdue and stock exceptions")
        check(page.evaluate("""()=>{const x=clone(db);x.tx=[{date:day(),type:'expense',amount:123.45}];const s=e5Snapshot(x,'7',day(),false);return s.cash.net===-123.45&&s.issues.some(i=>i.id==='cash')}"""),"negative cash alert")
        check(page.evaluate("""()=>{const x=clone(db);x.orders=[];x.subs=[];x.leads=[];x.tx=[];const s=e5Snapshot(x,'all',day(),false);return s.active===0&&s.issues.length===0&&e5Buckets(s.cash,'all').length===0}"""),"empty state")
        check(page.evaluate("e5Snapshot(db,'7',day(),true).issues.length===1 && e5Snapshot(db,'7',day(),true).issues[0].id==='integrity'"),"locked state prioritizes recovery")
        check(page.evaluate("""()=>{const x=clone(db);x.subs=[{active:true,monthly:399,lastPaid:''}];const s=e5Snapshot(x,'7',day(),false);return s.mrr===399&&s.issues.some(i=>i.id==='subs'&&i.reason.includes('не подтверждённая'))}"""),"subscription alert not debt")
        check(page.evaluate("""()=>{const x=clone(db);x.tx=[{date:exDate(-12),type:'income',amount:10.15},{date:day(),type:'expense',amount:2.05},{date:exDate(1),type:'income',amount:999}];const a=e5Snapshot(x,'7',day(),false),b=e5Snapshot(x,'30',day(),false);return a.cash.incoming===0&&b.cash.incoming===10.15&&a.cash.outgoing===2.05&&a.mrr===b.mrr&&a.receivable===b.receivable}"""),"period boundaries and current KPIs")
        for width,height in [(1440,1000),(768,1024),(390,844)]:
            page.set_viewport_size({"width":width,"height":height})
            for theme in ["light","dark"]:
                if page.evaluate("db.theme")!=theme:
                    if not page.locator("#awSettings").evaluate("(el)=>el.open"):
                        page.locator("#awSettings summary").click()
                    page.locator("#theme").click()
                for period in ["7","30","all"]:
                    page.locator("#exPeriod").select_option(period)
                    check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"layout {width} {theme} {period}")
        check(page.evaluate("localStorage.getItem(P004_KEY)") == old,"004 database unchanged")
        check(page.evaluate("localStorage.getItem('modenna-os-perfection-004-ui')") == old_ui,"004 preferences unchanged")
        check(page.evaluate("localStorage.getItem(KEY)!==null"),"005 persistence")
        check(not errors,"no uncaught page errors "+str(errors))
        browser.close()
finally:
    server.shutdown()
print("PERFECTION 005:",len(passed),"checks passed")
