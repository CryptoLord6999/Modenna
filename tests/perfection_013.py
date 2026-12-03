"""Atelier 013 — visual shell, accessible controls, migration and unchanged renderer."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts"/"atelier-013"
OUT.mkdir(parents=True,exist_ok=True)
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
        ctx=browser.new_context(viewport={"width":1440,"height":1000},reduced_motion="reduce")
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.on("dialog",lambda d:d.accept())
        page.goto(base+"modenna-perfection-012.html")
        page.wait_for_function("typeof l12State==='function' && !!db")
        page.evaluate("localStorage.setItem(KEY,JSON.stringify(db))")
        page.reload()
        page.wait_for_function("!!db && !locked")
        old=page.evaluate("localStorage.getItem(KEY)")
        original=page.evaluate("(()=>{const o=find('MDN-0751');return deHTML({card:qgCard(o,dsExtract(dsData(o)))})})()")
        page.evaluate("go('studio');openOrder('MDN-0751')")
        page.locator("[data-l7-toggle]").click()
        page.locator("[data-l7-field=theme]").select_option("noir")
        page.locator("[data-l7-apply]").click()
        raw=page.evaluate("localStorage.getItem(l11Key(selected))")
        check(bool(raw),"012 real journal fixture")
        page.goto(base+"modenna-perfection-013.html")
        page.wait_for_function("typeof l12State==='function' && !!db")
        check(page.evaluate("KEY==='modenna-os-perfection-013'&&!locked"),"isolated key")
        check(page.evaluate("JSON.stringify(db)===localStorage.getItem(P012_KEY)&&localStorage.getItem(KEY)===null"),"012 read-only migration")
        check(page.evaluate("(()=>{const o=find('MDN-0751');return deHTML({card:qgCard(o,dsExtract(dsData(o)))})})()")==original,"client HTML byte identical")
        check(page.locator("style#atelier-013").count()==1,"isolated visual layer")
        page.evaluate("go('studio');openOrder('MDN-0751')")
        check(page.evaluate("l11Get(find(selected)).inherited&&l11Get(find(selected)).pending"),"012 recovery detected")
        check(page.locator("[data-l11=recover]").is_enabled(),"recover enabled")
        check(page.evaluate("!qgEvaluate(db,find(selected)).ready"),"pending journal blocks release")
        page.locator("[data-l11=recover]").click()
        check(page.evaluate("dsDrafts.get(selected).theme==='noir'"),"recovery uses prior draft")
        check(page.evaluate("localStorage.getItem(l12PreviousKey(selected))")==raw,"012 source journal unchanged")
        page.locator('[data-ds-form] button[name="mode"][value="save"]').click()
        page.wait_for_function("db.designMemory.orders['MDN-0751']?.current.rev===1")
        check(page.evaluate("localStorage.getItem(l11Key(selected))===null"),"saved journal resolved")
        check(page.evaluate("localStorage.getItem(P012_KEY)")==old,"012 source DB unchanged")
        page.locator("[data-l7-toggle]").click()
        frame=page.frame_locator(".lpFrame")
        expect(frame.locator(".vp")).to_be_visible()
        check(page.locator(".lpFrame").get_attribute("sandbox")=="allow-scripts","preview sandbox unchanged")
        check(frame.locator("style#atelier-013").count()==0,"OS visual CSS does not enter card")
        page.screenshot(path=str(OUT/"studio-dark-desktop.png"),animations="disabled")
        page.evaluate("close();go('dash')")
        # Numeric color contrast of core text tokens on the primary surfaces.
        contrast="""() => {
          const s=getComputedStyle(document.body),rgb=n=>{const x=s.getPropertyValue(n).trim();return [1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255)}, lum=c=>c.map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const x=lum(rgb(a)),y=lum(rgb(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
          return ['--bg','--panel','--field'].every(bg=>['--ink','--muted','--good','--bad'].every(fg=>ratio(fg,bg)>=4.5))&&ratio('--action-ink','--action')>=4.5;
        }"""
        workspaces=["dash","intake","orders","studio","touch","stock","delivery","clients","subs","finance","quality","analytics"]
        for theme in ["dark","light"]:
            if page.evaluate("db.theme")!=theme:
                page.locator("#awSettings summary").click() if not page.locator("#awSettings").evaluate("(el)=>el.open") else None
                page.locator("#theme").click()
            check(page.evaluate(contrast),"core contrast "+theme)
            for width,height in [(1440,1000),(768,1024),(390,844),(360,800)]:
                page.set_viewport_size({"width":width,"height":height})
                for nav in workspaces:
                    page.evaluate("(v)=>go(v)",nav)
                    check(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('#view').getBoundingClientRect().width>0"),f"layout {theme} {width} {nav}")
                page.evaluate("go('dash')")
                check(page.locator("#spDock").is_visible()==(width<=660),f"adaptive dock {theme} {width}")
                selector="#spDock button[data-sp=nav][data-id=dash]" if width<=660 else "#nav button[data-id=dash]"
                check(page.locator(selector).evaluate("(el)=>el.classList.contains('on')&&el.getBoundingClientRect().height>=44"),f"active target {theme} {width}")
                if width in [1440,390]:
                    page.screenshot(path=str(OUT/f"dashboard-{theme}-{width}.png"),animations="disabled")
                if width==390:
                    page.locator("#spDock [data-sp=more]").click()
                    expect(page.locator("#spPalette")).to_be_visible()
                    check(page.locator("#spQuery").evaluate("(el)=>document.activeElement===el"),f"mobile search focus {theme}")
                    page.keyboard.press("Escape")
                    check(not page.locator("#spPalette").is_visible(),f"mobile search escape {theme}")
        page.set_viewport_size({"width":1440,"height":1000})
        page.evaluate("go('dash')")
        check(page.evaluate("getComputedStyle(document.querySelector('.hero h1')).fontFamily.includes('Georgia')"),"editorial heading")
        page.locator("#spSearch").focus()
        check(page.locator("#spSearch").evaluate("(el)=>el.matches(':focus-visible')&&parseFloat(getComputedStyle(el).outlineWidth)>=2"),"visible keyboard focus")
        check(page.locator("#spSearch").evaluate("(el)=>getComputedStyle(el).transitionDuration.split(',').every(t=>parseFloat(t)===0)"),"reduced motion")
        check(page.evaluate("localStorage.getItem(P012_KEY)")==old,"prior DB unchanged after theme switch")
        check(page.evaluate("!!validateDB(db)"),"database invariants")
        check(not errors,"no uncaught page errors "+str(errors))
        browser.close()
finally:
    server.shutdown()
print("PERFECTION 013:",len(passed),"checks passed")
