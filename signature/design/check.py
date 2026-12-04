"""Signature 002 gate: only explicitly approved additions; test isolated lab."""
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]
BASE="19acfa51b34a3f062f802e02133b8a6b605eaba7"
ALLOW={"signature/design/tokens.css","signature/design/lab.html","signature/design/check.py","docs/signature-002-dinar.md",".github/workflows/signature-002.yml"}
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def verify_scope():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert all(new.get(p)==v for p,v in old.items()),"Inherited content or mode changed"
    assert {p.decode() for p in new.keys()-old.keys()}==ALLOW,"Unexpected or missing additions"
    print(f"PASS: {len(old)} previous entries unchanged; {len(ALLOW)} additions")
def luminance(color):
    rgb=[int(color[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x,w in zip(rgb,(.2126,.7152,.0722)))
def contrast(a,b):
    x,y=sorted((luminance(a),luminance(b)))
    return (y+.05)/(x+.05)
def browser_checks():
    out=ROOT/"signature-design-evidence";out.mkdir(exist_ok=True)
    with sync_playwright() as p:
        for engine in ("chromium","webkit"):
            browser=getattr(p,engine).launch(**({"args":["--no-sandbox"]} if engine=="chromium" else {}))
            for width in (320,390,768,1440):
                page=browser.new_page(viewport={"width":width,"height":844},reduced_motion="reduce")
                errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto((ROOT/"signature/design/lab.html").as_uri())
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(engine,width,"overflow")
                for surface in ("gallery","atelier","command","executive"):
                    section=page.locator(f'[data-mdn-surface="{surface}"]')
                    colors=section.evaluate("""e=>Object.fromEntries(['bg','panel','ink','muted','accent','on-accent','focus','success','warning','danger'].map(k=>[k,getComputedStyle(e).getPropertyValue('--mdn-'+k).trim()]))""")
                    for bg in ("bg","panel"):
                        for fg in ("ink","muted","success","warning","danger"):
                            assert contrast(colors[bg],colors[fg])>=4.5,(surface,bg,fg)
                        assert contrast(colors[bg],colors["focus"])>=3,(surface,bg,"focus")
                    assert contrast(colors["accent"],colors["on-accent"])>=4.5,surface
                expect(page.locator("#sample-input")).to_be_visible()
                page.locator("#sample-input").fill("Тест <имя>")
                expect(page.locator("#sample-name")).to_have_text("Тест <имя>")
                page.locator("#reset").click()
                expect(page.locator("#sample-name")).to_have_text("Анна Орлова")
                assert page.locator("#reset").evaluate("e=>e.getBoundingClientRect().height>=44")
                assert page.locator("#reset").evaluate("e=>getComputedStyle(e).transitionDuration")== "0s"
                page.locator("#sample-input").focus()
                assert page.locator("#sample-input").evaluate("e=>getComputedStyle(e).outlineStyle")!="none"
                assert not errors,errors
                page.screenshot(path=str(out/f"{engine}-{width}.png"),full_page=True)
                page.close()
                print("PASS",engine,width,flush=True)
            browser.close()
if __name__=="__main__":
    verify_scope()
    browser_checks()
