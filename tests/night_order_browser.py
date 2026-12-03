"""End-to-end integration against the staged night routes and synthetic fixture."""
import os
import re
import sys
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

engine=sys.argv[1]
base=os.environ.get('STUDIO_TEST_URL','http://127.0.0.1:8080/')
fitting=urljoin(base,'night-005/fitting/')
studio=urljoin(base,'night-005/spatial/studio-004/')
with sync_playwright() as pw:
    browser=getattr(pw,engine).launch()
    for width in [320,390,430]:
        context=browser.new_context(viewport={'width':width,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
        context.route('https://fonts.googleapis.com/**',lambda route:route.abort())
        errors=[]
        page=context.new_page()
        page.on('pageerror',lambda e: errors.append(str(e)))
        orders={}
        for fmt,label in [('swipe','Свайп'),('editorial','Одна страница'),('profile','Компактный профиль')]:
            page.goto(fitting)
            page.get_by_role('button',name=label,exact=True).tap()
            name='Мира '+fmt
            page.get_by_role('textbox',name='Имя',exact=True).fill(name)
            page.get_by_role('button',name='Создать тестовый заказ').tap()
            url=page.get_by_role('link',name='Открыть у оператора →')
            expect(url).to_have_attribute('href',re.compile(r'\?order=TEST-[0-9A-F]{24}$'))
            orders[fmt]=urljoin(fitting,url.get_attribute('href'))
            url.tap()
            expect(page.get_by_role('heading',name='Рабочий макет')).to_be_visible()
            expect(page.locator('#fixture-card')).to_have_attribute('data-format',fmt)
            expect(page.locator('#fixture-card img')).to_have_attribute('src',re.compile(r'^data:image/png;'))
            expect(page.get_by_role('textbox',name='Имя',exact=True)).to_have_value(name)
            if fmt!='swipe':
                expect(page.locator('#lab-swipe-studio')).to_be_hidden()
            page.get_by_role('textbox',name='Имя',exact=True).fill(name+' редакция')
            page.get_by_role('button',name='Сохранить правки оператора').tap()
            page.reload()
            expect(page.get_by_role('textbox',name='Имя',exact=True)).to_have_value(name+' редакция')
            page.get_by_role('button',name='Вернуть данные из заявки').tap()
            expect(page.get_by_role('textbox',name='Имя',exact=True)).to_have_value(name)
        assert len(set(orders.values()))==3
        page.goto(orders['swipe'])
        expect(page.get_by_role('textbox',name='Имя',exact=True)).to_have_value('Мира swipe')
        page.get_by_role('link',name='Открыть в Mobile Studio →').tap()
        work=page.frame_locator('#working')
        ref=page.frame_locator('#reference iframe')
        expect(work.locator('.cover h4')).to_have_text('Мира swipe')
        expect(work.locator('.cover img')).to_have_attribute('src',re.compile(r'^data:image/png;'))
        assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1')
        work.locator('.cover h4').tap()
        name=page.get_by_role('textbox',name='Имя',exact=True)
        expect(name).to_be_focused()
        name.fill('Александра Тестовая Длинное Имя')
        name.press('Enter')
        page.get_by_role('button',name='Готово').tap()
        expect(work.locator('.cover h4')).to_have_text('Александра Тестовая Длинное Имя')
        page.get_by_role('button',name='Следующий экран').tap()
        expect(page.locator('#mobile-page')).to_have_text(re.compile(r'^2 / '))
        page.get_by_role('button',name='Эталон').tap()
        expect(ref.locator(".dots [data-i='1']")).to_have_attribute('aria-current','true')
        page.get_by_role('button',name='К макету').tap()
        page.get_by_role('link',name='← К заказу').tap()
        expect(page.get_by_role('textbox',name='Имя',exact=True)).to_have_value('Александра Тестовая Длинное Имя')
        page.goto(studio+'?'+orders['profile'].split('?',1)[1])
        expect(page.get_by_role('heading',name='Свайп-заказ не найден')).to_be_visible()
        expect(page.locator('#working')).to_be_hidden()
        page.goto(fitting+'?order=TEST-000000000000000000000000')
        expect(page.get_by_role('heading',name='Тестовый заказ не найден')).to_be_visible()
        assert not errors,errors
        context.close()
        print(engine,width,'passed',flush=True)
    browser.close()
