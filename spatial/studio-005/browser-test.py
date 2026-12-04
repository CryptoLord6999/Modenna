from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os

ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/spatial/studio-005/'
checks=0
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
        for width in [320,390,1100]:
            context=browser.new_context(viewport={'width':width,'height':844},accept_downloads=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(url)
            editor=page.frame_locator('#template-frame')
            expect(editor.locator('#u-save')).to_have_text('Сохранено локально')
            preview=editor.frame_locator('#preview')
            editor.locator('#u-edit').click()
            for key in ['contact','original','poster','winter','light','one']:
                editor.locator(f'[data-id={key}]').click()
                expect(preview.locator('#name')).to_be_visible()
                name='Мария '+key
                preview.locator('#name').click()
                inp=preview.get_by_role('textbox',name='Имя на холсте')
                inp.fill(name)
                inp.press('Enter')
                expect(editor.locator('#name')).to_have_value(name)
                expect(preview.locator('#name')).to_have_text(name)
                preview.locator('.identity p').click()
                inp=preview.get_by_role('textbox',name='Профессия на холсте')
                inp.fill('Архитектор '+key)
                inp.press('Enter')
                expect(editor.locator('#role')).to_have_value('Архитектор '+key)
                expect(preview.locator('.identity p')).to_have_text('Архитектор '+key)
                expect(editor.locator('#u-save')).to_have_text('Сохранено локально')
                checks+=4
            editor.locator('#u-undo').click()
            expect(editor.locator('#role')).to_have_value('Архитектор light')
            editor.locator('#u-redo').click()
            expect(editor.locator('#role')).to_have_value('Архитектор one')
            editor.locator('#u-history').click()
            expect(editor.locator('#u-panel')).to_be_visible()
            assert editor.locator('#u-panel button').count()<=16
            editor.locator('#u-history').click()
            editor.locator('#phone').fill('+79991234567')
            editor.locator('#telegram').fill('@example_user')
            editor.locator('#instagram').fill('@example.user')
            expect(editor.locator('#u-save')).to_have_text('Сохранено локально')
            page.wait_for_timeout(600)
            expect(editor.locator('#u-save')).to_have_text('Сохранено локально')
            page.reload()
            expect(editor.locator('#name')).to_have_value('Мария one')
            expect(editor.locator('#role')).to_have_value('Архитектор one')
            expect(editor.locator('#phone')).to_have_value('+79991234567')
            expect(editor.locator('#telegram')).to_have_value('@example_user')
            expect(editor.locator('#instagram')).to_have_value('@example.user')
            expect(editor.locator('[data-id=one]')).to_have_attribute('aria-pressed','true')
            expect(editor.locator('#u-save')).to_have_text('Черновик восстановлен')
            with page.expect_download() as di: editor.locator('#export').click()
            html=Path(di.value.path()).read_text()
            assert 'tel:+79991234567' in html and 'https://t.me/example_user' in html and 'https://www.instagram.com/example.user/' in html
            assert 'canvasBridge' not in html and 'unity003' not in html
            page.locator('#masterpiece').click()
            legacy=page.frame_locator('#legacy-frame')
            expect(legacy.locator('#working')).to_be_visible()
            page.locator('#templates').click()
            expect(editor.locator('#name')).to_have_value('Мария one')
            assert not errors,errors
            checks+=13
            context.close()
            print('PASS',width,flush=True)
        browser.close()
    print('Unity 003 checks:',checks)
finally:
    server.shutdown()
