"""Perfection 014: real-browser role handoffs, failure injection, recovery, timing.
Runs the exact accepted Atelier 013 application in a fresh local browser context.
No production data, payments, NFC hardware, human usability claims or server ACLs.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from tempfile import TemporaryDirectory
from time import perf_counter
import json
import zipfile
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts"/"simulation-014"
OUT.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/prototypes/modenna-perfection-013.html"
passed=[]
measurements=[]
errors=[]
phase="boot"
steps=0
started=perf_counter()
def check(value,name):
    assert value,f"{phase}: {name}"
    passed.append({"phase":phase,"check":name})
    print("PASS",phase,name,flush=True)
def begin(name):
    global phase,steps,started
    phase=name
    steps=0
    started=perf_counter()
    print("SCENARIO",name,flush=True)
def finish():
    measurements.append({"scenario":phase,"scripted_ui_actions":steps,"automation_seconds":round(perf_counter()-started,3)})
def click(el):
    global steps
    el.click()
    steps+=1
def fill(el,value):
    global steps
    el.fill(value)
    steps+=1
def choose(el,value):
    global steps
    el.select_option(value)
    steps+=1
def tick(el):
    global steps
    el.check()
    steps+=1
def wait_boot(p):
    p.wait_for_function("typeof l12State==='function' && !!db")
def close_order(p):
    if p.locator("#sheet").is_visible():
        click(p.locator("#drawer [data-act=close]"))
        expect(p.locator("#sheet")).to_be_hidden()
def route(p,ws):
    close_order(p)
    loc=p.locator(f'#spDock [data-sp=nav][data-id="{ws}"]') if p.locator("#spDock").is_visible() else p.locator(f'#nav button[data-id="{ws}"]')
    if loc.count() and loc.is_visible():
        click(loc)
    else:
        click(p.locator("#spSearch"))
        fill(p.locator("#spQuery"),p.evaluate("(v)=>spaces.find(x=>x[0]===v)[2]",ws))
        click(p.locator("#spResults [data-sp=choose]").first)
    expect(p.locator("#view")).to_be_visible()
    check(p.evaluate("(v)=>ws===v",ws),"route "+ws)
def role(p,name):
    route(p,"dash")
    choose(p.locator("#exRole"),name)
    check(p.evaluate("(v)=>exPrefs.role===v",name),"role "+name)
    check(p.evaluate("awRoutes().length===4"),"four primary routes")
def tab(p,name):
    click(p.locator(f'.owNav [data-ow-tab="{name}"]'))
    check(p.evaluate("(v)=>owTab===v",name),"order tab "+name)
def search(p,oid):
    close_order(p)
    click(p.locator("#spSearch"))
    fill(p.locator("#spQuery"),oid)
    expect(p.locator("#spResults [data-sp=choose]").first).to_be_visible()
    click(p.locator("#spResults [data-sp=choose]").first)
    check(p.evaluate("(id)=>selected===id",oid),"exact order handoff")
def settings(p):
    if not p.locator("#awSettings").evaluate("(el)=>el.open"):
        click(p.locator("#awSettings summary"))
def photo_or_design(p,radius):
    if p.locator("#l7Element").count()==0:
        click(p.locator("[data-l7-toggle]"))
    if p.locator("#l7Element").input_value()!="card":
        choose(p.locator("#l7Element"),"card")
    fill(p.locator("[data-l7-field=radius]"),str(radius))
    click(p.locator("[data-l7-apply]"))
def patch_write(p,scope):
    # Fault injection is deliberately not a user action. Restore before continuing.
    p.evaluate("""scope=>{window.__simWrite=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
       if(this===localStorage&&(scope==='db'?k===KEY:k.startsWith(L11_PREFIX)))throw new DOMException('Simulation quota','QuotaExceededError');
       return window.__simWrite.call(this,k,v);
      }}""",scope)
def unpatch(p):
    p.evaluate("Storage.prototype.setItem=window.__simWrite;delete window.__simWrite")
def wire(p):
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("dialog",lambda d:d.accept())
def snap(p,name):
    p.screenshot(path=str(OUT/(name+".png")),animations="disabled")
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        ctx=browser.new_context(viewport={"width":1440,"height":1000},accept_downloads=True,reduced_motion="reduce")
        page=ctx.new_page()
        wire(page)
        page.goto(url)
        wait_boot(page)
        check(page.evaluate("KEY==='modenna-os-perfection-013'&&!locked"),"accepted 013 exact target")
        check(page.evaluate("localStorage.getItem(KEY)===null"),"clean sandbox")
        # Operator: real intake -> Express -> unpaid order -> actual accounting.
        begin("operator_intake")
        role(page,"operator")
        route(page,"intake")
        lead=page.locator('[data-form="lead"]')
        fill(lead.locator('[name="name"]'),"Учебная студия 014")
        fill(lead.locator('[name="role"]'),"Архитектор")
        click(lead.locator("button"))
        lid=page.evaluate("db.leads.find(l=>l.name==='Учебная студия 014').id")
        check(bool(lid),"lead captured")
        click(page.locator(f'[data-act=convert][data-id="{lid}"]'))
        std=page.locator('[data-form="new"]')
        fill(std.locator('[name="contact"]'),"simulation@example.com")
        choose(std.locator('[name="plan"]'),"Signature")
        choose(std.locator('[name="format"]'),"Hybrid")
        click(page.locator("[data-x6-from-standard]"))
        form=page.locator("#x6Form")
        expect(form).to_be_visible()
        check(form.locator('[name="name"]').input_value()=="Учебная студия 014","lead prefilled")
        check(form.locator('[name="contact"]').input_value()=="simulation@example.com","contact carried forward")
        click(form.locator("details summary").first)
        fill(form.locator('[name="about"]'),"Проектируем жилые пространства и сопровождаем демонстрационные проекты.")
        fill(form.locator('[name="s1"]'),"Проектирование")
        fill(form.locator('[name="url"]'),"javascript:alert(1)")
        click(form.locator('button[type="submit"]'))
        check(page.locator("#x6Save").is_disabled(),"unsafe link blocked")
        check(page.evaluate("(id)=>db.leads.some(l=>l.id===id)",lid),"invalid preview preserves lead")
        fill(form.locator('[name="url"]'),"https://example.com/simulation014")
        before=page.evaluate("JSON.stringify(db)")
        click(form.locator('button[type="submit"]'))
        expect(page.locator("#x6Save")).to_be_enabled()
        check(page.evaluate("JSON.stringify(db)")==before,"preview no official mutation")
        click(page.locator("#x6Save"))
        oid=page.evaluate("db.orders.find(o=>o.name==='Учебная студия 014').id")
        check(page.evaluate("(id)=>find(id).stage===0&&find(id).paid===0&&db.designMemory.orders[id].current.rev===1",oid),"atomic order and design v1")
        check(page.evaluate("(id)=>!db.leads.some(l=>l.id===id)",lid),"lead consumed exactly once")
        click(page.locator(f'[data-act=advance][data-id="{oid}"]'))
        check(page.evaluate("(id)=>find(id).stage===0",oid),"unpaid production blocked")
        tab(page,"finance")
        payment=page.locator('[data-form="payment"]')
        fill(payment.locator('[name="amount"]'),"5000")
        check(not payment.locator('[name="amount"]').evaluate("(el)=>el.validity.valid"),"overpayment invalid input")
        click(payment.locator("button"))
        check(page.evaluate("(id)=>find(id).paid===0",oid),"invalid payment does not mutate")
        fill(payment.locator('[name="amount"]'),"1000")
        click(payment.locator("button"))
        check(page.evaluate("(id)=>find(id).paid===1000",oid),"partial payment")
        fill(payment.locator('[name="amount"]'),"3990")
        click(payment.locator("button"))
        check(page.evaluate("(id)=>find(id).paid===4990",oid),"full payment")
        expense=page.locator('[data-fi-form="expense"]')
        fill(expense.locator('[name="amount"]'),"123.45")
        fill(expense.locator('[name="note"]'),"Учебная печать")
        click(expense.locator("button"))
        check(page.evaluate("(id)=>fiOrder(db,find(id)).total===123.45",oid),"recorded actual expense")
        tab(page,"studio")
        click(page.locator(f'[data-act=advance][data-id="{oid}"]'))
        check(page.evaluate("(id)=>find(id).stage===1",oid),"handoff to design")
        snap(page,"operator-handoff")
        finish()
        # Designer: mobile and desktop, undo/redo and failure to save official revision.
        begin("designer_recovery")
        role(page,"designer")
        search(page,oid)
        tab(page,"studio")
        page.set_viewport_size({"width":390,"height":844})
        check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"mobile workspace fits")
        click(page.locator("[data-l7-toggle]"))
        original_radius=page.evaluate("dsData(find(selected)).radius")
        photo_or_design(page,28 if original_radius!=28 else 26)
        changed=page.evaluate("dsData(find(selected)).radius")
        check(changed!=original_radius,"direct design edit")
        click(page.locator("[data-l11=undo]"))
        check(page.evaluate("dsData(find(selected)).radius")==original_radius,"undo")
        click(page.locator("[data-l11=redo]"))
        check(page.evaluate("dsData(find(selected)).radius")==changed,"redo")
        snap(page,"designer-mobile")
        check(page.evaluate("localStorage.getItem(l11Key(selected))!==null"),"draft protected")
        raw=page.evaluate("localStorage.getItem(KEY)")
        journal=page.evaluate("localStorage.getItem(l11Key(selected))")
        patch_write(page,"db")
        try:
            click(page.locator("[data-l7-save]"))
            check(page.evaluate("localStorage.getItem(KEY)")==raw,"quota failure preserves official DB")
            check(page.evaluate("db.designMemory.orders[selected].current.rev===1"),"failed save no new revision")
            check(page.evaluate("localStorage.getItem(l11Key(selected))")==journal,"failed save preserves recovery")
        finally:
            unpatch(page)
        page.reload()
        wait_boot(page)
        search(page,oid)
        tab(page,"studio")
        check(page.evaluate("l11Get(find(selected)).pending&&!dsDrafts.has(selected)"),"reload offers explicit recovery")
        click(page.locator("[data-l11=recover]"))
        check(page.evaluate("dsData(find(selected)).radius")==changed,"recovery restores edited design")
        check(page.evaluate("db.designMemory.orders[selected].current.rev===1"),"recovery not a commit")
        click(page.locator('[data-ds-form] button[name="mode"][value="save"]'))
        page.wait_for_function("(id)=>db.designMemory.orders[id].current.rev===2",arg=oid)
        check(page.evaluate("db.designMemory.orders[selected].history[0].rev===1"),"prior revision retained")
        check(page.evaluate("localStorage.getItem(l11Key(selected))===null"),"journal cleared after success")
        check(page.evaluate("find(selected).checks.every(v=>!v)"),"manual checks reset")
        page.set_viewport_size({"width":1440,"height":1000})
        for i in range(2):
            click(page.locator(f'[data-act=advance][data-id="{oid}"]'))
        check(page.evaluate("find(selected).stage===3"),"handoff to quality")
        tab(page,"quality")
        for i in range(4):
            tick(page.locator(f'[data-check="{i}"][data-id="{oid}"]'))
        check(page.evaluate("!qgEvaluate(db,find(selected)).ready&&!qgRelease(selected)"),"incomplete manual quality blocks release")
        check(page.locator("[data-de]").count()==0,"no draft delivery controls")
        tick(page.locator(f'[data-check="4"][data-id="{oid}"]'))
        check(page.evaluate("qgEvaluate(db,find(selected)).ready"),"manual and technical quality ready")
        click(page.get_by_role("button",name="Утвердить локальный выпуск",exact=True))
        page.wait_for_function("find(selected).stage===4")
        approved=page.evaluate("JSON.stringify(deSnapshot(selected))")
        check(page.evaluate("deSnapshot(selected).rev===2"),"approved exact revision")
        check(page.evaluate("!dsApply(find(selected),{...dsExtract(dsData(find(selected))),radius:20})"),"released mutation rejected")
        snap(page,"approved-quality")
        finish()
        # Production: actual handoff via search, fulfilment and real downloads.
        begin("production_delivery")
        role(page,"production")
        search(page,oid)
        tab(page,"studio")
        click(page.locator(f'[data-act=advance][data-id="{oid}"]'))
        check(page.evaluate("find(selected).stage===4"),"completion blocked without NFC and track")
        with TemporaryDirectory() as tmp:
            with page.expect_download() as di:
                click(page.locator('[data-de="zip"]'))
            archive=Path(tmp)/"client.zip"
            di.value.save_as(archive)
            with zipfile.ZipFile(archive) as z:
                check(z.testzip() is None,"real ZIP CRC")
                check(set(z.namelist())=={"card.html","contact.vcf","qr.svg","README.txt"},"complete package")
                html=z.read("card.html").decode()
                check(html==page.evaluate("deHTML(deSnapshot(selected))"),"exact approved HTML")
                check("Версия: v2" in z.read("README.txt").decode(),"correct manifest version")
                standalone=ctx.new_page()
                wire(standalone)
                standalone.set_viewport_size({"width":390,"height":844})
                standalone.set_content(html)
                expect(standalone.locator(".vp")).to_be_visible()
                check(standalone.locator(".vp").get_attribute("data-draft")=="0","standalone customer render")
                check(standalone.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"customer mobile bounds")
                standalone.close()
        tab(page,"touch")
        initial=page.evaluate("db.stock.plastic")
        click(page.locator(f'[data-act=reserve][data-id="{oid}"]'))
        check(page.evaluate("db.stock.plastic")==initial-1,"single physical reserve")
        page.evaluate("action('reserve',selected)")
        check(page.evaluate("db.stock.plastic")==initial-1,"duplicate reserve command rejected")
        click(page.locator(f'[data-act=nfcCheck][data-id="{oid}"]'))
        check(page.evaluate("find(selected).nfc==='Проверен'"),"manual NFC check")
        click(page.locator(f'[data-fl=pack][data-id="{oid}"]'))
        check(page.evaluate("db.factory.delivery[selected].state==='packed'"),"packed")
        shipment=page.locator('[data-form="ship"]')
        fill(shipment.locator('[name="carrier"]'),"Учебный перевозчик")
        check(not shipment.locator('[name="track"]').evaluate("(el)=>el.validity.valid"),"track required")
        fill(shipment.locator('[name="track"]'),"SIM-014-001")
        click(shipment.locator("button"))
        check(page.evaluate("db.factory.delivery[selected].state==='shipped'"),"shipment registered")
        click(page.locator(f'[data-fl=delivered][data-id="{oid}"]'))
        check(page.evaluate("db.factory.delivery[selected].state==='delivered'"),"delivery confirmed")
        tab(page,"studio")
        click(page.locator(f'[data-act=advance][data-id="{oid}"]'))
        check(page.evaluate("find(selected).stage===5"),"order completed")
        check(page.evaluate("JSON.stringify(deSnapshot(selected))")==approved,"release immutable through logistics")
        snap(page,"production-completed")
        finish()
        # Executive: financial reconciliation, subscription, completed work and backup.
        begin("executive_reconciliation")
        role(page,"executive")
        choose(page.locator("#exPeriod"),"all")
        expected=page.evaluate("rub(e5Snapshot(db,'all').cash.net)")
        expect(page.locator('[data-e5-kpi="net"]')).to_have_text(expected)
        check(page.evaluate("(id)=>!e5Snapshot(db,'all').issues.some(i=>i.id==='order:'+id)",oid),"completed order no active exception")
        search(page,oid)
        tab(page,"finance")
        check(page.evaluate("fiOrder(db,find(selected)).cash===4866.55"),"order cash reconciles 4990 - 123.45")
        check(page.evaluate("db.tx.filter(t=>t.note==='Оплата '+selected).reduce((a,t)=>a+t.amount,0)===4990"),"actual payment ledger total")
        tab(page,"subs")
        click(page.locator(f'[data-act=sub][data-id="{oid}"]'))
        click(page.locator(f'[data-act=subPay][data-id="{oid}"]'))
        click(page.locator(f'[data-act=subPay][data-id="{oid}"]'))
        check(page.evaluate("db.tx.filter(t=>t.note.startsWith('Подписка '+selected+' · ')).length===1"),"duplicate subscription payment blocked")
        check(page.evaluate("db.subs.find(s=>s.order===selected).monthly===399"),"subscription amount")
        route(page,"dash")
        expect(page.locator('[data-e5-kpi="mrr"]')).to_have_text(page.evaluate("rub(e5Snapshot(db,exPrefs.period).mrr)"))
        snap(page,"executive-summary")
        check(page.evaluate("!!validateDB(db)"),"database invariants after all role handoffs")
        finish()
        # Error/recovery scenarios on a different existing order, not the approved order.
        begin("journal_quota_and_two_tabs")
        other="MDN-0751"
        role(page,"designer")
        search(page,other)
        tab(page,"studio")
        photo_or_design(page,25)
        prev=page.evaluate("localStorage.getItem(l11Key(selected))")
        check(bool(prev),"baseline recovery copy")
        patch_write(page,"journal")
        try:
            photo_or_design(page,27)
            check(page.evaluate("dsData(find(selected)).radius===27"),"quota retains in-memory draft")
            check(page.evaluate("localStorage.getItem(l11Key(selected))")==prev,"quota retains previous journal")
            check(page.evaluate("!!l11Get(find(selected)).error&&!qgEvaluate(db,find(selected)).ready"),"quota warning and gate block")
        finally:
            unpatch(page)
        photo_or_design(page,29)
        check(page.evaluate("l11Decode(localStorage.getItem(l11Key(selected)),find(selected)).design.radius===29"),"successful retry updates journal")
        saved_journal=page.evaluate("localStorage.getItem(l11Key(selected))")
        second=ctx.new_page()
        wire(second)
        second.goto(url)
        wait_boot(second)
        check(second.evaluate("(id)=>l11Get(find(id)).pending",other),"second tab sees pending journal")
        settings(second)
        click(second.locator("#theme"))
        check(page.evaluate("!l12Storage(find(selected))"),"actual second-tab write detected")
        check(page.evaluate("!dsApply(find(selected),{...dsExtract(dsData(find(selected))),radius:31})"),"stale tab write rejected")
        check(page.evaluate("localStorage.getItem(l11Key(selected))")==saved_journal,"conflict does not overwrite journal")
        second.close()
        page.reload()
        wait_boot(page)
        search(page,other)
        tab(page,"studio")
        click(page.locator("[data-l11=recover]"))
        check(page.evaluate("dsData(find(selected)).radius===29"),"recover after conflict")
        click(page.locator('[data-ds-form] button[name="mode"][value="save"]'))
        check(page.evaluate("db.designMemory.orders[selected].current.design.radius===29"),"recovered revision saved")
        check(page.evaluate("(id)=>JSON.stringify(deSnapshot(id))",oid)==approved,"other-order recovery leaves release untouched")
        finish()
        begin("backup_restore")
        route(page,"dash")
        settings(page)
        with TemporaryDirectory() as tmp:
            with page.expect_download() as di:
                click(page.locator("#backup"))
            backup=Path(tmp)/"backup.json"
            di.value.save_as(backup)
            data=json.loads(backup.read_text())
            check(any(o["id"]==oid and o["stage"]==5 for o in data["orders"]),"real backup includes completed order")
            check(data["qualityGateway"]["releases"][oid]["rev"]==2,"backup contains approved revision")
            before=page.evaluate("localStorage.getItem(KEY)")
            # Malformed import through actual file input; valid DB remains intact.
            page.locator("#restoreFile").set_input_files({"name":"invalid.json","mimeType":"application/json","buffer":b"{bad"})
            expect(page.locator("#toast")).to_contain_text("Импорт отклонён")
            check(page.evaluate("localStorage.getItem(KEY)")==before,"bad import preserves committed database")
            # Deliberate external corruption in this isolated test browser.
            page.evaluate("localStorage.setItem(KEY,'{corrupt')")
            page.reload()
            wait_boot(page)
            check(page.evaluate("locked"),"corrupt boot locks writes")
            check(page.evaluate("!persist(db)"),"locked persistence rejected")
            check(page.evaluate("localStorage.getItem(KEY)==='{corrupt'"),"bad raw retained for recovery")
            page.locator("#restoreFile").set_input_files(backup)
            page.wait_for_function("!locked&&!!validateDB(db)")
            check(page.evaluate("(id)=>find(id).stage===5",oid),"backup restores completed order")
            check(page.evaluate("(id)=>JSON.stringify(deSnapshot(id))",oid)==approved,"approved snapshot exact after restore")
            check(page.evaluate("JSON.stringify(db)")==page.evaluate("localStorage.getItem(KEY)"),"restored DB committed")
        check(not errors,"no uncaught page errors "+str(errors))
        finish()
        browser.close()
finally:
    server.shutdown()
    (OUT/"report.json").write_text(json.dumps({"target":"Atelier 013","checks":passed,"scenarios":measurements,"page_errors":errors,"notes":"Scripted browser actions and automation wall time, not human usability or production metrics."},ensure_ascii=False,indent=2))
print("PERFECTION 014:",len(passed),"checks passed")
