"""Union 002: real session context, navigation and legacy route continuity."""
import os,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ORIGIN="http://127.0.0.1:8796"
OUT=ROOT/"union-002-evidence";OUT.mkdir(exist_ok=True)
env=dict(os.environ,MODENNA_PILOT="1",MODENNA_UNION="1",MODENNA_UNION_SHELL="1",LOCAL_INSECURE="1",PUBLIC_ORIGIN=ORIGIN,PORT="8796",
 PILOT_CLIENT_PASSWORD="ci-only-client-password-001",PILOT_OPERATOR_PASSWORD="ci-only-operator-password-001",PILOT_DIRECTOR_PASSWORD="ci-only-director-password-001")
server=subprocess.Popen(["node","union/shell/start.mjs"],cwd=ROOT,env=env)
def post(ctx,path,data):
    return ctx.request.post(ORIGIN+path,data=data,headers={"Origin":ORIGIN})
def capture(page,name):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),name
    page.screenshot(path=str(OUT/(name+".png")),full_page=True,animations="disabled")
try:
    for _ in range(120):
        if server.poll() is not None:raise RuntimeError("Pilot exited")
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
                prefix=f"{engine}-{width}"
                ctx=browser.new_context(viewport=view,reduced_motion="reduce");page=ctx.new_page()
                errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(ORIGIN+"/union");expect(page.locator("#guest")).to_be_visible()
                expect(page.locator("#workspace")).to_be_hidden()
                capture(page,prefix+"-guest")
                page.get_by_role("link",name="Начать примерку").click();expect(page).to_have_url(ORIGIN+"/client")
                assert post(ctx,"/api/guest-session",{}).status==201
                b={"template":"one","name":"Учебная заявка","role":"Дизайнер","photo":"","contacts":{"phone":"+79991234567","telegram":"example","instagram":""},"about":""}
                result=post(ctx,"/api/orders",{"brief":b,"requestKey":"union002-"+prefix})
                assert result.status==201,result.text()
                page.goto(ORIGIN+"/union");expect(page.locator("#count")).to_have_text("1")
                expect(page.locator("#role-label")).to_have_text("Клиент")
                expect(page.locator("#spaces a")).to_have_count(3)
                assert page.locator("#spaces a[href='/director']").count()==0
                capture(page,prefix+"-client")
                page.locator("#primary").click();expect(page).to_have_url(ORIGIN+"/desk")
                page.goto(ORIGIN+"/union");expect(page.locator("#count")).to_have_text("1")
                page.route("**/api/union/context",lambda route:route.fulfill(status=503,content_type="application/json",body="{}"))
                page.locator("#refresh").click();expect(page.locator("#error")).to_be_visible()
                expect(page.locator("#workspace")).to_be_hidden();expect(page.locator("#count")).to_have_text("")
                page.unroute("**/api/union/context");page.locator("#refresh").click();expect(page.locator("#count")).to_have_text("1")
                page.locator("#logout").click();expect(page.locator("#guest")).to_be_visible()
                assert ctx.request.get(ORIGIN+"/api/union/context").status==401
                assert not errors,errors;ctx.close()
                for login,role,target,password in (("operator","Оператор","/desk",env["PILOT_OPERATOR_PASSWORD"]),("director","Директор","/director",env["PILOT_DIRECTOR_PASSWORD"])):
                    staff=browser.new_context(viewport=view,reduced_motion="reduce")
                    assert post(staff,"/api/login",{"login":"demo-"+login,"password":password}).status==200
                    tab=staff.new_page();errs=[];tab.on("pageerror",lambda e:errs.append(str(e)))
                    tab.goto(ORIGIN+"/union");expect(tab.locator("#role-label")).to_have_text(role)
                    expected=staff.request.get(ORIGIN+"/api/union/context").json()["queue"]["visibleCount"]
                    expect(tab.locator("#count")).to_have_text(str(expected))
                    expect(tab.locator("#primary")).to_have_attribute("href",target)
                    assert tab.locator("#spaces a[href='/director']").count()==(1 if login=="director" else 0)
                    capture(tab,prefix+"-"+login)
                    tab.locator("#primary").click();expect(tab).to_have_url(ORIGIN+target)
                    tab.goto(ORIGIN+"/union");expect(tab.locator("#workspace")).to_be_visible()
                    assert post(staff,"/api/logout",{}).status==200
                    tab.locator("#refresh").click();expect(tab.locator("#guest")).to_be_visible()
                    expect(tab.locator("#count")).to_have_text("")
                    assert not errs,errs;staff.close()
                print("PASS Union Shell",engine,width,flush=True)
            browser.close()
    assert len(list(OUT.glob("*.png")))==32
finally:
    server.terminate();server.wait(timeout=10)
