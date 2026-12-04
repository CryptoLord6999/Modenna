"""Signature 009: one-time recovery across independent browsers and session revocation."""
import os,subprocess,time,urllib.request,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8778"
SCREENS=ROOT/"signature-commercial-evidence";SCREENS.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8778",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","signature/commercial/start.mjs"],cwd=ROOT,env=env)
def post(ctx,path,data,origin=ORIGIN):
    return ctx.request.post(ORIGIN+path,data=data,headers={"Origin":origin})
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
                original=browser.new_context(viewport=view)
                recovered=browser.new_context(viewport=view)
                outsider=browser.new_context(viewport=view)
                g=original.new_page();r=recovered.new_page();errors=[]
                for tab in (g,r):tab.on("pageerror",lambda e:errors.append(str(e)))
                name=f"Recovery {engine} {width}"
                g.goto(ORIGIN);g.locator("#fitting summary").click()
                g.locator("#name").fill(name);g.locator("#role").fill("Дизайнер")
                g.locator("[data-id=one]").click();g.locator("#phone").fill("+79991234567")
                g.locator("#submit-order").click();expect(g.locator("#receipt")).to_be_visible(timeout=20000)
                rid=g.locator("#receipt-id").inner_text().split(" · ")[0]
                uid=original.request.get(ORIGIN+"/api/me").json()["id"]
                g.goto(ORIGIN+"/desk");g.get_by_role("link",name="Восстановление доступа").click()
                expect(g.locator("#issue")).to_be_visible()
                assert g.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
                g.screenshot(path=str(SCREENS/f"{engine}-{width}-access.png"),full_page=True)
                assert post(outsider,"/api/access/issue",{}).status==401
                assert post(original,"/api/access/issue",{},"https://other.invalid").status==403
                g.once("dialog",lambda d:d.accept());g.locator("#issue").click()
                expect(g.locator("#secret")).to_be_visible()
                first=g.locator("#code").input_value();assert re.fullmatch(r"[A-Za-z0-9_-]{43}",first)
                g.once("dialog",lambda d:d.accept());g.locator("#issue").click()
                expect(g.locator("#secret")).to_be_visible()
                second=g.locator("#code").input_value();assert second!=first
                assert post(outsider,"/api/access/recover",{"code":first}).status==400
                assert post(original,"/api/access/recover",{"code":second}).status==409
                assert post(outsider,"/api/access/recover",{"code":second},"https://other.invalid").status==403
                r.goto(ORIGIN+"/access");r.locator("#recovery").fill(second)
                r.get_by_role("button",name="Восстановить доступ").click()
                expect(r.locator("#workspace")).to_be_visible(timeout=15000)
                expect(r.locator(f'#queue button[data-id="{rid}"]')).to_be_visible()
                assert recovered.request.get(ORIGIN+"/api/me").json()["id"]==uid
                assert recovered.request.get(ORIGIN+"/api/orders/"+rid).status==200
                assert original.request.get(ORIGIN+"/api/orders/"+rid).status==401
                assert post(outsider,"/api/access/recover",{"code":second}).status==400
                assert outsider.request.get(ORIGIN+"/api/orders/"+rid).status==401
                assert recovered.request.get(ORIGIN+"/director").status==403
                assert recovered.request.get(ORIGIN+"/api/client/service/"+rid).status==200
                # Leave a newly issued digest in the restored test database, never print the secret.
                assert post(recovered,"/api/access/issue",{}).status==200
                r.screenshot(path=str(SCREENS/f"{engine}-{width}-restored.png"),full_page=True)
                assert not errors,errors
                print("PASS Commercial recovery",engine,width,flush=True)
                original.close();recovered.close();outsider.close()
            browser.close()
finally:
    server.terminate();server.wait(timeout=10)
