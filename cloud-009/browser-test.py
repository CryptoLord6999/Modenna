from pathlib import Path
import os,subprocess,time,base64
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
env=dict(os.environ,PUBLIC_ORIGIN='http://127.0.0.1:8771',LOCAL_INSECURE='1',PORT='8771')
pw='cloud-test-only-password'
suffix=os.environ.get('AUDIT_BROWSER','chromium')
for login,role in [('auditclient'+suffix,'client'),('auditoperator'+suffix,'operator')]:
 subprocess.run(['node','cloud-006/cli.mjs','create-user',login,role],input=pw+'\n',text=True,check=True,cwd=ROOT,env=env)
server=subprocess.Popen(['node','cloud-008/server.mjs'],cwd=ROOT,env=env)
try:
 import urllib.request
 for _ in range(60):
  try:
   urllib.request.urlopen('http://127.0.0.1:8771/health',timeout=.5).close();break
  except Exception:time.sleep(.25)
 else:raise RuntimeError('server unavailable')
 screens=ROOT/'audit-screenshots';screens.mkdir(exist_ok=True)
 picture=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=')
 with sync_playwright() as p:
  engine=os.environ.get('AUDIT_BROWSER','chromium');b=getattr(p,engine).launch(**({'args':['--no-sandbox']} if engine=='chromium' else {}))
  for width in [320,390,1100]:
   c=b.new_context(viewport={'width':width,'height':844});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   url='http://127.0.0.1:8771';page.goto(url+'/desk')
   def login(name):
    page.locator('#login-name').fill(name);page.locator('#password').fill(pw);page.get_by_role('button',name='Войти').click();expect(page.locator('#workspace')).to_be_visible()
   def logout():
    page.locator('#logout').click();expect(page.locator('#login')).to_be_visible()
   login('auditclient'+suffix);page.locator('#new-order').click();page.screenshot(path=str(screens/f'{engine}-{width}-showroom.png'),full_page=True);page.locator('#fitting summary').click();page.locator('#name').fill('Анна '+str(width));page.locator('#role').fill('Дизайнер');page.locator('[data-id=one]').click();page.locator('#phone').fill('+79991234567');page.locator('#portrait').set_input_files({'name':'test.png','mimeType':'image/png','buffer':picture});expect(page.locator('#fit-status')).to_have_text('Портрет обновлён');page.locator('#submit-order').click();expect(page.locator('#receipt')).to_be_visible();rid=page.locator('#receipt-id').inner_text().split(' · ')[0]
   page.goto(url+'/desk');expect(page.locator('#workspace')).to_be_visible();logout();login('auditoperator'+suffix);page.locator(f'[data-id="{rid}"]').click();page.get_by_role('button',name='Взять в работу').click();f=page.frame_locator('#canvas');expect(f.locator('#name')).to_have_value('Анна '+str(width));expect(f.locator('[data-id=one]')).to_have_attribute('aria-pressed','true');page.screenshot(path=str(screens/f'{engine}-{width}-studio.png'),full_page=True);f.locator('#name').fill('Анна Studio '+str(width));page.get_by_role('button',name='На контроль качества').click();expect(page.locator('#stage')).to_contain_text('Контроль качества');expect(page.get_by_role('button',name='На согласование')).to_be_disabled()
   for k in ['profile','contacts','media','mobile']:
    page.locator(f'[data-check={k}]').check();expect(page.locator('#status')).to_have_text('Сохранено')
   page.get_by_role('button',name='На согласование').click();expect(page.locator('#stage')).to_contain_text('На согласовании');logout();login('auditclient'+suffix);page.locator(f'[data-id="{rid}"]').click();expect(page.frame_locator('#canvas').frame_locator('#preview').locator('#name')).to_have_text('Анна Studio '+str(width));page.once('dialog',lambda d:d.accept());page.get_by_role('button',name='Согласовать версию 1').click();expect(page.locator('#stage')).to_contain_text('Согласована');page.once('dialog',lambda d:d.accept());page.get_by_role('button',name='Опубликовать визитку').click();link=page.get_by_role('link',name='Открыть визитку');expect(link).to_be_visible();url_public=link.get_attribute('href');visitor=b.new_page(viewport={'width':width,'height':844});visitor.goto(url_public);expect(visitor.locator('#name')).to_have_text('Анна Studio '+str(width));visitor.screenshot(path=str(screens/f'{engine}-{width}-published.png'),full_page=True);visitor.close();page.get_by_role('button',name='Снять с публикации').click();expect(page.get_by_role('link',name='Открыть визитку')).to_have_count(0);assert page.request.get(url_public).status==404;assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors;print('PASS cloud UI',width,flush=True);c.close()
  b.close()
finally:server.terminate();server.wait(timeout=10)
