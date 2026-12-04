from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os,json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/spatial/'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
  for width in [390,1100]:
   c=b.new_context(viewport={'width':width,'height':844},accept_downloads=True);page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url+'client-004/');page.locator('#fitting summary').click();page.locator('#name').fill('Анна');page.locator('#role').fill('Архитектор');page.locator('[data-id=one]').click();page.locator('#phone').fill('+79991234567');page.locator('#submit-order').click();expect(page.locator('#receipt')).to_be_visible();rid=page.locator('#receipt-id').inner_text().split(' · ')[0]
   page.goto(url+'operator-005/');page.locator(f'[data-id="{rid}"]').click();expect(page.locator('#name')).to_have_text('Анна');page.get_by_role('button',name='Взять в работу').click()
   f=page.frame_locator('#editor');expect(f.locator('#name')).to_have_value('Анна');expect(f.locator('#phone')).to_have_value('+79991234567');expect(f.locator('[data-id=one]')).to_have_attribute('aria-pressed','true');expect(f.locator('#u-save')).to_have_text('Сохранено локально')
   f.locator('#name').fill('Анна Студия');page.get_by_role('button',name='На контроль качества').click();expect(page.locator('#state')).to_have_text('Контроль качества');expect(page.get_by_role('button',name='На согласование')).to_be_disabled()
   rev=page.frame_locator('#review-frame');expect(rev.frame_locator('#preview').locator('#name')).to_have_text('Анна Студия');expect(rev.locator('#name')).not_to_be_visible()
   for k in ['profile','contacts','media','mobile']:page.locator(f'[data-check={k}]').check()
   page.get_by_role('button',name='На согласование').click();expect(page.locator('#state')).to_have_text('На согласовании');page.once('dialog',lambda d:d.accept());page.get_by_role('button',name='Демо: согласовать').click();expect(page.locator('#state')).to_have_text('Согласована')
   with page.expect_download() as di:page.get_by_role('button',name='Скачать снимок версии').click()
   data=json.loads(Path(di.value.path()).read_text());assert data['design']['fields']['name']=='Анна Студия' and data['revision']==1
   original=page.evaluate("(id)=>JSON.parse(sessionStorage.getItem('modenna.unity004.brief:'+id))",rid);assert original['brief']['name']=='Анна'
   page.reload();page.locator(f'[data-id="{rid}"]').click();expect(page.locator('#state')).to_have_text('Согласована');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors
   print('PASS operator',width,flush=True);c.close()
  b.close()
finally:server.shutdown()
