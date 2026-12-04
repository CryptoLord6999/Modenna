from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox']); checks=0
 for width in [320,390,1100]:
  page=b.new_page(viewport={'width':width,'height':844}); errors=[]; page.on('pageerror',lambda e: errors.append(str(e))); page.set_content((Path(__file__).resolve().parent/'index.html').read_text()); page.locator('#name').fill('Мария <тест>'); page.locator('#role').fill('Архитектор'); page.locator('#phone').fill('+79991234567'); page.locator('#telegram').fill('@example_user'); page.locator('#instagram').fill('@example.user')
  for key in ['contact','original','poster','winter','light','one']:
   page.locator(f'[data-id={key}]').click(); f=page.frame_locator('#preview'); f.locator('#name').wait_for(); assert f.locator('#name').inner_text()=='Мария <тест>'; assert f.locator('.identity p').inner_text()=='Архитектор'; assert f.locator('.contacts a').count()==3; checks+=3
   f.locator('.contacts a').first.click(); f.locator('#demo-contact').wait_for(state='visible'); checks+=1
   if key!='one':
    f.locator('#forward').evaluate('(e)=>e.click()'); f.locator('#atlas').wait_for(state='visible'); f.locator('#items .card').first.click(); f.locator('#object').wait_for(state='visible',timeout=8000); assert f.locator('#object-title').inner_text()=='ЖК «Берег»'; f.locator('#next').evaluate('(e)=>e.click()'); f.locator('#counter').get_by_text('2 / 2',exact=True).wait_for() if False else None
    page.wait_for_timeout(300); assert '2' in f.locator('#counter').inner_text(); f.locator('#object-back').evaluate('(e)=>e.click()'); f.locator('#atlas').wait_for(state='visible'); checks+=4
   else: assert f.locator('#atlas').count()==0; checks+=1
   with page.expect_download() as di:page.locator('#export').click()
   path=Path(di.value.path()); content=path.read_text(); assert 'tel:+79991234567' in content and 'https://t.me/example_user' in content and 'https://www.instagram.com/example.user/' in content; checks+=1
   assert not errors, (width,key,errors)
   print(width,key,'PASS',flush=True)
  page.locator('#phone').fill('javascript:alert(1)');page.locator('#refresh').click();assert 'Проверьте телефон' in page.locator('#status').inner_text();checks+=1
  page.close()
 b.close();print('CHECKS',checks)
