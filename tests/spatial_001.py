"""Reference Lab 001 only: no business core or actual navigation implementation."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from hashlib import sha256
import json, io
from PIL import Image
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts"/"spatial-001"
OUT.mkdir(parents=True,exist_ok=True)
TARGET=ROOT/"spatial/reference-lab-001.html"
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/spatial/reference-lab-001.html"
checks=[]
errors=[]
def check(value,name):
    assert value,name
    checks.append(name)
    print("PASS",name,flush=True)
try:
    with sync_playwright() as pw:
        for engine in ("chromium","webkit"):
            browser=getattr(pw,engine).launch()
            for width,height in ((1440,900),(768,1024),(390,844),(360,800)):
                ctx=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce")
                p=ctx.new_page()
                p.on("pageerror",lambda e:errors.append(str(e)))
                requests=[]
                p.on("request",lambda r:requests.append(r.url))
                p.goto(url)
                prefix=f"{engine} {width}"
                expect(p.locator("[data-study-button=continuum]")).to_have_attribute("aria-pressed","true")
                check(p.locator(".wall").count()==3,prefix+" three physical sample planes")
                check(p.locator("#roomScene").get_attribute("data-projection")=="pinhole" and p.locator(".wall.left").evaluate("(e)=>!new DOMMatrix(getComputedStyle(e).transform).is2D"),prefix+" real projected plane geometry")
                check(p.locator(".wall.left").evaluate("(e)=>getComputedStyle(e).transform!=='none'"),prefix+" wall geometry")
                for mode in ("continuum","glass","room"):
                    p.locator(f"[data-study-button={mode}]").click()
                    expect(p.locator("html")).to_have_attribute("data-study",mode)
                    check(p.locator("html").evaluate("(e)=>e.scrollWidth<=innerWidth+1"),prefix+" "+mode+" no overflow")
                    check(p.locator(".studies button[aria-pressed=true]").count()==1,prefix+" "+mode+" single selected study")
                    if mode=="glass":
                        expect(p.locator("#angleControl")).to_be_hidden()
                        expect(p.locator("#expand")).to_have_attribute("aria-expanded","true")
                        w=p.locator("#glass").bounding_box()["width"]
                        p.locator("#expand").click()
                        expect(p.locator("#expand")).to_have_attribute("aria-expanded","false")
                        check(p.locator("#glass").bounding_box()["width"]<w-80,prefix+" collapsed optical panel")
                        p.locator("#expand").click()
                        p.locator("[data-sample=orders]").click()
                        check(p.locator("[data-sample][aria-pressed=true]").count()==1 and p.locator("[data-sample=orders]").get_attribute("aria-pressed")=="true",prefix+" sample highlight only")
                    else:
                        expect(p.locator("#angleControl")).to_be_visible()
                        p.locator("#angle").fill("15")
                        expect(p.locator("#angleValue")).to_have_text("15°")
                        moved=p.locator(".back").evaluate("(e)=>e.style.transform")
                        check(moved.startswith("matrix3d("),prefix+" projected angle matrix")
                        check(p.locator("html").evaluate("(e)=>e.style.getPropertyValue('--angle')==='15deg'"),prefix+" sample viewing angle")
                        p.locator("#reset").click()
                        expect(p.locator("#angleValue")).to_have_text("0°")
                        check(p.locator(".back").evaluate("(e)=>e.style.transform")!=moved,prefix+" projection changes on reset")
                    if mode=="room":
                        expect(p.locator("#glass")).to_be_hidden()
                    else:
                        check(p.locator("#expand").bounding_box()["height"]>=44,prefix+" touch target")
                    if mode=="room":
                        # Check visible rasterized faces, not just computed transform values.
                        # Temporary opaque probe colors let us measure each plane even on pale walls.
                        faces={".wall.left":(235,31,104),".wall.right":(21,167,235),".floor":(34,184,78),".ceiling":(224,150,22)}
                        for selector,rgb in faces.items():
                            p.locator(selector).evaluate("(e,c)=>{e.dataset.originalStyle=e.getAttribute('style')||'';e.style.background='rgb('+c.join(',')+')';e.style.boxShadow='none';}",list(rgb))
                        try:
                            png=p.locator(".stage").screenshot(animations="disabled")
                            colors=Image.open(io.BytesIO(png)).convert("RGB").getcolors(maxcolors=10000000)
                            counts={rgb:n for n,rgb in colors}
                            for selector,rgb in faces.items():
                                check(counts.get(rgb,0)>100,prefix+" visibly rasterized "+selector+" pixels="+str(counts.get(rgb,0)))
                        finally:
                            for selector in faces:
                                p.locator(selector).evaluate("(e)=>{const s=e.dataset.originalStyle;if(s)e.setAttribute('style',s);else e.removeAttribute('style');delete e.dataset.originalStyle}")
                    if width in (1440,390):
                        p.evaluate("window.scrollTo(0,0)")
                        p.screenshot(path=str(OUT/f"{engine}-{width}-{mode}.png"),animations="disabled")
                check(p.evaluate("localStorage.length===0"),prefix+" no writes to business storage")
                check(all(x.startswith("http://127.0.0.1:") for x in requests),prefix+" no external runtime requests")
                ctx.close()
            browser.close()
        check(not errors,"no uncaught page errors "+str(errors))
finally:
    server.shutdown()
    (OUT/"report.json").write_text(json.dumps({"sha256":sha256(TARGET.read_bytes()).hexdigest(),"checks":checks,"errors":errors,"scope":"Visual research, three sample walls. No business integration or actual device performance measurement."},ensure_ascii=False,indent=2))
print("SPATIAL 001:",len(checks),"checks passed")
