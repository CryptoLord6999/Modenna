"""Genesis 009.8 browser acceptance. Run: python tests/genesis_009_8.py."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from tempfile import TemporaryDirectory
import zipfile
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/prototypes/modenna-os-009-8.html"
passed=[]
def check(value,name):
    assert value,name
    passed.append(name)
    print("PASS",name,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context(viewport={"width":1440,"height":1000},accept_downloads=True)
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("dialog",lambda d:d.accept())
    page.goto(url)
    page.wait_for_function("typeof db !== 'undefined' && !!db")
    check(page.evaluate("!locked"),"initial boot")
    for nav in ["dash","intake","orders","studio","touch","stock","delivery","clients","subs","finance","quality","analytics"]:
        page.evaluate("(v)=>{close();go(v)}",nav)
        check(page.locator("#view").is_visible() and len(page.locator("#view").inner_html())>100,"workspace "+nav)
    page.evaluate("go('studio');openOrder('MDN-0751')")
    page.locator('[data-ow-tab="studio"]').click()
    frame=page.frame_locator(".lpFrame")
    expect(frame.locator(".vp")).to_be_visible()
    check(frame.locator(".vp").get_attribute("data-draft")=="1","sandbox draft visible")
    check(page.locator(".lpFrame").get_attribute("sandbox")=="allow-scripts","sandbox attributes")
    # Actual browser forms and local storage, not a synthetic DOM.
    page.evaluate("""() => {
      const o=find('MDN-0751');o.contact='@architect';o.checks=checks.map(()=>false);act('Acceptance fixture',o.id);
      action('advance',o.id);action('advance',o.id);
    }""")
    page.locator('[data-ow-tab="studio"]').click()
    form=page.locator('[data-ds-form="preview"]')
    form.locator('select[name="theme"]').select_option("noir")
    form.locator('select[name="mod1"]').select_option("about")
    form.locator('select[name="mod2"]').select_option("services")
    form.locator('select[name="mod3"]').select_option("contacts")
    form.locator('select[name="mod4"]').select_option("qr")
    form.locator("details").nth(2).locator("summary").click()
    form.locator('[name="about"]').fill("Проектирую жилые пространства и сопровождаю заказчика от обмеров до рабочих чертежей.")
    form.locator('[name="s1"]').fill("Проектирование")
    form.locator('[name="url"]').fill("https://example.com/card")
    form.locator('[name="ch2"]').fill("+79991234567")
    form.locator('button[name="mode"][value="save"]').click()
    page.wait_for_function("db.designMemory.orders['MDN-0751']?.current.rev===1")
    check(page.evaluate("db.designMemory.orders['MDN-0751'].current.design.theme==='noir'"),"real form save")
    page.reload()
    page.wait_for_function("!!db?.designMemory?.orders['MDN-0751']")
    check(page.evaluate("dsData(find('MDN-0751')).theme==='noir'"),"real localStorage reload")
    page.evaluate("go('studio');openOrder('MDN-0751')")
    page.locator('[data-ow-tab="studio"]').click()
    expect(page.frame_locator(".lpFrame").locator(".mpTheme-noir")).to_be_visible()
    check(page.frame_locator(".lpFrame").locator(".mpTheme-noir").count()>0,"original renderer visible")
    page.locator('[data-ow-tab="quality"]').click()
    for i in range(5):
        page.locator(f'[data-check="{i}"][data-id="MDN-0751"]').check()
    check(page.evaluate("qgEvaluate(db,find('MDN-0751')).ready"),"real manual quality gate")
    page.get_by_role("button",name="Утвердить локальный выпуск",exact=True).click()
    page.wait_for_function("find('MDN-0751').stage===4")
    check(page.evaluate("db.qualityGateway.releases['MDN-0751'].rev===1"),"approved snapshot")
    with TemporaryDirectory() as tmp:
        with page.expect_download() as di:
            page.locator('[data-de="zip"]').click()
        dl=di.value
        archive=Path(tmp)/"client.zip"
        dl.save_as(archive)
        with zipfile.ZipFile(archive) as z:
            check(z.testzip() is None,"independent ZIP CRC verification")
            check(set(z.namelist())=={"card.html","contact.vcf","qr.svg","README.txt"},"ZIP file set")
            check(b'data-draft="0"' in z.read("card.html"),"approved HTML")
            check("BEGIN:VCARD" in z.read("contact.vcf").decode("utf-8"),"vCard")
            check(b"<svg" in z.read("qr.svg"),"QR SVG")
            card=ctx.new_page()
            card.goto("about:blank")
            card.set_content(z.read("card.html").decode("utf-8"))
            expect(card.locator(".vp")).to_be_visible()
            check(card.locator(".vp").get_attribute("data-draft")=="0","standalone browser render")
            card.close()
    page.evaluate("action('reserve','MDN-0751');action('nfcCheck','MDN-0751');flAction('pack','MDN-0751')")
    check(page.evaluate("find('MDN-0751').stockUsed && db.factory.delivery['MDN-0751'].state==='packed'"),"factory reserve and packing")
    page.set_viewport_size({"width":390,"height":844})
    page.evaluate("close();go('dash')")
    check(page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),"mobile dashboard no horizontal overflow")
    page.evaluate("go('studio');openOrder('MDN-0751')")
    page.locator('[data-ow-tab="studio"]').click()
    check(page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),"mobile Studio no horizontal overflow")
    check(not errors,"no uncaught page errors: "+str(errors))
    browser.close()
server.shutdown()
print("BROWSER ACCEPTANCE:",len(passed),"checks passed")
