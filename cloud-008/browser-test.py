from pathlib import Path
import subprocess,os,time,urllib.request
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
origin='http://127.0.0.1:8770'
env={**os.environ,'PUBLIC_ORIGIN':origin,'LOCAL_INSECURE':'1','PORT':'8770'}
subprocess.run(['node','cloud-006/cli.mjs','create-user','director-browser','owner'],input='director-browser-ci-only\n',text=True,check=True,cwd=ROOT,env=env)
server=subprocess.Popen(['node','cloud-008/server.mjs'],cwd=ROOT,env=env)
try:
 for _ in range(60):
  try:urllib.request.urlopen(origin+'/health',timeout=.5).close();break
  except Exception:time.sleep(.25)
 else:raise RuntimeError('Server unavailable')
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox'])
  for width in [390,1100]:
   c=b.new_context(viewport={'width':width,'height':844});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(origin+'/desk');page.locator('#login-name').fill('director-browser');page.locator('#password').fill('director-browser-ci-only');page.get_by_role('button',name='Войти').click();expect(page.locator('#workspace')).to_be_visible()
   page.get_by_role('link',name='Управление').click();expect(page.locator('#status')).to_have_text('Данные актуальны');expect(page.locator('#total')).not_to_have_text('—')
   page.get_by_text('Добавить операцию',exact=True).click();page.locator('#amount').fill('100,25');page.locator('#note').fill('Browser '+str(width));page.locator('#cash button').click();expect(page.locator('#status')).to_have_text('Запись сохранена');expect(page.locator('#ledger')).to_contain_text('Browser '+str(width));expect(page.locator('#amount')).to_have_value('')
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert not errors,errors;print('PASS Director UI',width,flush=True);c.close()
  b.close()
finally:server.terminate();server.wait(timeout=10)
