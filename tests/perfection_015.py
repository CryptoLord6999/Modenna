"""015 final acceptance: static isolation, real browser smoke across engines, migration.
All 812 prior Chromium assertions run separately against this same candidate.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from hashlib import sha256
import json
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts"/"final-015"
OUT.mkdir(parents=True,exist_ok=True)
target=ROOT/"prototypes/modenna-perfection-015.html"
prior=ROOT/"prototypes/modenna-perfection-013.html"
genesis=ROOT/"prototypes/modenna-os-010.html"
passed=[]
errors=[]
def check(value,name):
    assert value,name
    passed.append(name)
    print("PASS",name,flush=True)
def embedded(p):
    raw=p.read_bytes()
    start=raw.index(b"const SB074=")
    end=raw.index(b"const SB_FORMAT",start)
    return raw[start:end]
check(embedded(target)==embedded(prior)==embedded(genesis),"embedded Masterpiece 074 byte identity")
check(len(embedded(target))>50000,"embedded source present")
check(target.read_bytes().count(b'id="atelier-015-final"')==1,"one isolated final CSS layer")
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/prototypes/"
def boot(page,name):
    page.goto(base+name)
    page.wait_for_function("typeof l12State==='function' && !!db")
def settings(p):
    if not p.locator("#awSettings").evaluate("(el)=>el.open"):
        p.locator("#awSettings summary").click()
def open_studio(page,oid="MDN-0751"):
    page.evaluate("(id)=>{go('studio');openOrder(id)}",oid)
    page.locator('.owNav [data-ow-tab="studio"]').click()
try:
    with sync_playwright() as pw:
        for engine in ["chromium","webkit"]:
            browser=getattr(pw,engine).launch()
            ctx=browser.new_context(viewport={"width":1440,"height":1000},reduced_motion="reduce",accept_downloads=True)
            page=ctx.new_page()
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("dialog",lambda d:d.accept())
            boot(page,"modenna-perfection-013.html")
            page.evaluate("localStorage.setItem(KEY,JSON.stringify(db))")
            page.reload()
            page.wait_for_function("!!db&&!locked")
            old=page.evaluate("localStorage.getItem(KEY)")
            original=page.evaluate("(()=>{const o=find('MDN-0751');return deHTML({card:qgCard(o,dsExtract(dsData(o)))})})()")
            open_studio(page)
            page.locator("[data-l7-toggle]").click()
            page.locator("[data-l7-field=theme]").select_option("noir")
            page.locator("[data-l7-apply]").click()
            journal=page.evaluate("localStorage.getItem(l11Key(selected))")
            check(bool(journal),engine+" prior recovery fixture")
            boot(page,"modenna-perfection-015.html")
            check(page.evaluate("KEY==='modenna-os-perfection-015'&&!locked"),engine+" isolated key")
            check(page.evaluate("JSON.stringify(db)===localStorage.getItem(P013_KEY)&&localStorage.getItem(KEY)===null"),engine+" previous DB read-only")
            check(page.evaluate("(()=>{const o=find('MDN-0751');return deHTML({card:qgCard(o,dsExtract(dsData(o)))})})()")==original,engine+" client HTML byte identical")
            open_studio(page)
            check(page.evaluate("l11Get(find(selected)).inherited&&l11Get(find(selected)).pending&&l11Get(find(selected)).inheritedKey.startsWith(P013_KEY)"),engine+" detect 013 journal")
            check(page.evaluate("!qgEvaluate(db,find(selected)).ready"),engine+" pending recovery gate")
            page.locator("[data-l11=recover]").click()
            check(page.evaluate("dsData(find(selected)).theme==='noir'"),engine+" recovered prior draft")
            check(page.evaluate("localStorage.getItem(l12PreviousKey(selected))")==journal,engine+" old journal unchanged")
            page.locator('[data-ds-form] button[name="mode"][value="save"]').click()
            page.wait_for_function("db.designMemory.orders['MDN-0751']?.current.rev===1")
            check(page.evaluate("localStorage.getItem(l11Key(selected))===null&&localStorage.getItem(l12ResolvedKey(selected))==='1'"),engine+" migration resolved")
            page.reload()
            page.wait_for_function("!!db&&!locked")
            open_studio(page)
            check(page.evaluate("!l11Get(find(selected)).pending"),engine+" no repeated recovery")
            check(page.locator(".lpFrame").get_attribute("sandbox")=="allow-scripts",engine+" sandbox")
            frame=page.frame_locator(".lpFrame")
            expect(frame.locator(".vp")).to_be_visible()
            check(frame.locator(".vp").get_attribute("data-draft")=="1",engine+" isolated draft")
            check(frame.locator("style#atelier-015-final").count()==0,engine+" no host CSS in card")
            page.locator("[data-l7-toggle]").click()
            page.locator("[data-l7-field=radius]").fill("28")
            page.locator("[data-l7-apply]").click()
            check(page.evaluate("dsData(find(selected)).radius===28"),engine+" live editor")
            page.locator("[data-l11=undo]").click()
            check(page.evaluate("dsData(find(selected)).radius===22"),engine+" undo")
            page.locator("[data-l11=redo]").click()
            check(page.evaluate("dsData(find(selected)).radius===28"),engine+" redo")
            page.locator("[data-l7-save]").click()
            page.wait_for_function("db.designMemory.orders['MDN-0751']?.current.rev===2")
            check(page.evaluate("db.designMemory.orders[selected].history[0].rev===1"),engine+" version history")
            check(page.evaluate("l12State(find(selected)).delivery.ok"),engine+" package preflight")
            check(page.evaluate("!deDownload(selected,'zip')"),engine+" no premature export")
            page.locator("#drawer [data-act=close]").click()
            page.evaluate("go('dash')")
            for theme in ["dark","light"]:
                if page.evaluate("db.theme")!=theme:
                    settings(page)
                    page.locator("#theme").click()
                if page.locator("#awSettings").evaluate("(el)=>el.open"):
                    page.locator("#awSettings summary").click()
                for width,height in [(1440,1000),(768,1024),(390,844),(360,800)]:
                    page.set_viewport_size({"width":width,"height":height})
                    page.evaluate("go('dash')")
                    check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"{engine} {theme} {width} bounds")
                    if width>660:
                        check(page.evaluate("""()=>[...document.querySelectorAll('#nav button')].every(b=>b.querySelectorAll('svg.spIcon').length===1&&getComputedStyle(b.querySelector('span'),'::after').content==='none')"""),f"{engine} {theme} {width} single sidebar icon")
                    else:
                        page.evaluate("toast('Проверка уведомления')")
                        check(page.evaluate("""()=>{const t=document.querySelector('#toast'),d=document.querySelector('#spDock');return !t.hidden&&t.getBoundingClientRect().bottom<=d.getBoundingClientRect().top-2&&getComputedStyle(t).pointerEvents==='none'}"""),f"{engine} {theme} {width} unobstructed dock")
                    if width in [1440,390]:
                        expect(page.locator("#toast")).to_be_hidden(timeout=6500)
                        page.screenshot(path=str(OUT/f"{engine}-{theme}-{width}.png"),animations="disabled")
                page.locator("#spSearch").click()
                expect(page.locator("#spQuery")).to_be_focused()
                page.keyboard.press("Escape")
                expect(page.locator("#spPalette")).to_be_hidden()
                check(page.locator("#spSearch").evaluate("(el)=>document.activeElement===el"),engine+" "+theme+" search focus returns")
            check(page.evaluate("localStorage.getItem(P013_KEY)")==old,engine+" previous DB preserved")
            check(page.evaluate("localStorage.getItem(P013_KEY+'-recovery:'+encodeURIComponent('MDN-0751'))")==journal,engine+" previous recovery preserved")
            check(page.evaluate("!!validateDB(db)"),engine+" DB valid")
            # Verify resolved 013 marker takes precedence over an older unresolved journal.
            check(page.evaluate("""()=>{const id='MDN-0752',k=P013_KEY+'-migration-resolved:'+encodeURIComponent(id),old=P012_KEY+'-recovery:'+encodeURIComponent(id);
             localStorage.setItem(k,'1');localStorage.setItem(old,'stale test fixture');
             const actual=l12PreviousKey(id);localStorage.removeItem(k);localStorage.removeItem(old);
             return actual===P013_KEY+'-recovery:'+encodeURIComponent(id)}"""),engine+" newer resolved marker suppresses old journal")
            ctx.close()
            browser.close()
        check(not errors,"no uncaught page errors "+str(errors))
finally:
    server.shutdown()
    (OUT/"report.json").write_text(json.dumps({"candidate_sha256":sha256(target.read_bytes()).hexdigest(),"embedded_masterpiece_sha256":sha256(embedded(target)).hexdigest(),"checks":passed,"page_errors":errors,"scope":"Local browser prototype. Chromium and Playwright WebKit, not physical iPhone or production security certification."},ensure_ascii=False,indent=2))
print("PERFECTION 015:",len(passed),"checks passed")
