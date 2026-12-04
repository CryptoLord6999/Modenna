from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os,json,zipfile
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/spatial/client-004/'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
  for width in [320,390,1100]:
   c=b.new_context(viewport={'width':width,'height':844},accept_downloads=True)
   page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url);page.locator('#fitting summary').click()
   page.locator('#name').fill('Анна <тест>');page.locator('#role').fill('Архитектор')
   for k in ['contact','original','poster','winter','light','one']:
    page.locator(f'[data-id={k}]').click();f=page.frame_locator('#preview')
    expect(f.locator('#name')).to_have_text('Анна <тест>');expect(f.locator('.identity p')).to_have_text('Архитектор')
    assert f.locator('.contacts a').count()==3
    f.locator('.contacts a').first.click();expect(f.locator('#demo-contact')).to_be_visible()
    if k=='one':assert f.locator('#atlas').count()==0
    else:
     f.locator('#forward').evaluate('(e)=>e.click()');expect(f.locator('#atlas')).to_be_visible()
   if width<=760:
    page.locator('#mobile-format').select_option('original');expect(page.frame_locator('#preview').locator('#atlas')).to_have_count(1)
    page.locator('#mobile-format').select_option('one');expect(page.frame_locator('#preview').locator('#atlas')).to_have_count(0)
   with zipfile.ZipFile(ROOT/'unity/templates/source-kit.zip') as archive:
    image=archive.read(next(n for n in archive.namelist() if n.endswith('demo-media/house.webp')))
   page.locator('#portrait').set_input_files({'name':'test.webp','mimeType':'image/webp','buffer':image})
   expect(page.locator('#fit-status')).to_have_text('Портрет обновлён')
   assert page.frame_locator('#preview').locator('.portrait').get_attribute('src').startswith('data:image/jpeg;base64,')
   page.locator('#phone').fill('javascript:alert(1)');page.locator('#submit-order').click();expect(page.locator('#order-status')).to_have_text('Проверьте телефон')
   page.locator('#phone').fill('+79991234567');page.locator('#telegram').fill('@example_user');page.locator('#instagram').fill('@example.user');page.locator('#about').fill('Демо')
   page.locator('#submit-order').click();expect(page.locator('#receipt')).to_be_visible()
   rid=page.locator('#receipt-id').inner_text().split(' · ')[0]
   raw=page.evaluate("(id)=>JSON.parse(sessionStorage.getItem('modenna.unity004.brief:'+id))",rid)
   assert raw['brief']['template']=='one' and raw['brief']['contacts']['telegram']=='example_user' and raw['brief']['photo'].startswith('data:image/jpeg;base64,')
   old=page.evaluate("(id)=>JSON.parse(sessionStorage.getItem('modenna.night.order.v1:'+id))",rid)
   assert old['format']=='profile' and old['name']=='Анна <тест>'
   page.locator('#submit-order').click();expect(page.locator('#receipt-id')).to_have_text(rid+' · Три контакта')
   with page.expect_download() as di:page.locator('#receipt-download').click()
   assert json.loads(Path(di.value.path()).read_text())['id']==rid
   page.reload();expect(page.locator('#receipt-id')).to_have_text(rid+' · Три контакта');expect(page.locator('#name')).to_have_value('Анна <тест>')
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
   assert not errors,errors
   if os.environ.get('U4_SCREENSHOTS'):
    out=Path(os.environ['U4_SCREENSHOTS']);out.mkdir(parents=True,exist_ok=True);page.goto(url);page.evaluate("sessionStorage.clear()");page.reload();page.frame_locator('#preview').locator('#name').wait_for();page.screenshot(path=str(out/f'client-{width}.png'),full_page=True,animations='disabled')
   print('PASS client experience',width,flush=True);c.close()
  b.close()
finally:server.shutdown()
