"""Run from the repo root with Playwright for Python and Chromium installed."""
import calendar
import datetime
import json
import os
import threading
import xml.etree.ElementTree as ET
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
root = 'http://127.0.0.1:' + str(server.server_port)
errors = []
requests = []


def visit(browser, downlink, width=1280, js=True):
    page = browser.new_page(service_workers='block', java_script_enabled=js,
                            viewport={'width': width, 'height': 900})
    page.set_default_timeout(5000)
    page.on('pageerror', lambda e: errors.append((page.url, str(e))))
    page.on('response', lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    page.on('request', lambda r: requests.append(r.url))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith((root,'blob:')) else r.abort())
    page.add_init_script('Object.defineProperty(navigator,"connection",{value:' +
                         json.dumps({'downlink': downlink} if downlink is not None else {}) + '})')
    return page


def fits(p):
    delta = p.evaluate('document.documentElement.scrollWidth - innerWidth')
    assert delta <= 1, (p.url, p.viewport_size, delta)


def crawl(browser):
    p = visit(browser, 3)
    sitemap = ET.parse('sitemap.xml').getroot()
    for entry in sitemap:
        route = urlsplit(entry[0].text).path
        p.goto(root+route)
        assert p.locator('h1').count() == 1, route
        assert p.locator('link[rel=canonical]').get_attribute('href') == entry[0].text
        assert p.locator('meta[name=description]').get_attribute('content')
        for block in p.locator('[type="application/ld+json"]').all_text_contents():
            json.loads(block)
        for attr in ['href','src']:
            urls = p.locator('['+attr+']').evaluate_all('(els,key)=>els.map(e=>e[key])',attr)
            for link in urls:
                if not isinstance(link,str) or not link.startswith(root):
                    continue
                url = urlsplit(link)
                assert Path('.'+url.path).exists(), (route,link)
                if url.fragment and url.path == route and not url.fragment.startswith('month-'):
                    assert p.evaluate('id=>!!document.getElementById(id)', url.fragment), link
        for width in (320,390,768,1010,1366):
            p.set_viewport_size(dict(width=width,height=850))
            fits(p)
    p.close()
    print('Checked metadata, internal links and widths on', len(sitemap), 'pages')


def calendars(browser):
    requests.clear()
    p = visit(browser, 0.075, 320)
    p.clock.set_fixed_time('2027-01-14T19:00:00Z')
    p.goto(root+'/')
    p.wait_for_selector('.sheet')
    assert p.locator('.sheet [aria-current=date]').inner_text() == '15'
    assert '2027' in p.locator('.rc-primary').get_attribute('href')
    for year in (2026,2027):
        p.goto(f'{root}/calendar/{year}/')
        p.wait_for_selector('#poster table')
        for index in range(12):
            p.select_option('#month',str(index))
            p.wait_for_selector('.print-panel')
            days = calendar.monthrange(year,index+1)[1]
            values = p.locator('#poster td:not(.filler) time').evaluate_all(
                'els=>els.map(e=>[e.dateTime,Number(e.textContent),e.closest("tr").rowIndex])')
            expected = [datetime.date(year,index+1,d) for d in range(1,days+1)]
            assert sorted(values) == [[d.isoformat(),d.day,d.isoweekday()%7] for d in expected]
            assert p.locator('#poster td').count()==35
            if (year,index) == (2026,11):
                assert p.locator('[datetime="2026-12-23"] + sub').text_content() == '14–पूर्णिमा'
                assert p.locator('[datetime="2026-12-25"] + sub').text_content() == '2'
            if (year,index) == (2027,8):
                assert 'भाद्रपद शुक्ल' in p.locator('[datetime="2027-09-01"] + sub').text_content()
            fits(p)
            assert p.evaluate('document.querySelector(".rc-toolbar").scrollWidth <= document.querySelector(".rc-toolbar").clientWidth'), index
    assert not any(url.endswith(('.jpg','.pdf','-small.webp')) or 'Rajasthan_Calendar_' in url for url in requests)
    p.click('#next')
    p.wait_for_selector('.sheet')
    assert p.locator('#poster tr').first.locator('time').all_inner_texts()==['31','3','10','17','24']
    p.focus('#poster')
    p.keyboard.press('ArrowRight')
    assert p.locator('#month').input_value()=='1'
    p.click('#expand')
    p.wait_for_selector('#zoom table')
    p.keyboard.press('Escape')
    assert not p.locator('#zoom').is_visible()
    p.select_option('#filter','optional')
    assert p.locator('.rc-directory [data-kind=public]:visible').count()==0
    assert p.locator('.rc-directory [data-kind=optional]:visible').count()>0
    p.locator('.rc-directory h3 a').first.click()
    assert p.locator('#month').input_value()=='0'
    p.select_option('#mode','image')
    p.wait_for_selector('#poster>img')
    p.reload()
    p.wait_for_selector('#poster>img')
    p.close()
    print('Checked 24 HTML calendars, IST today, filters, keyboard, zoom and manual override')
    for downlink in (0.1, 4, None):
        requests.clear()
        p = visit(browser,downlink)
        p.goto(root+'/calendar/2027/#month-2')
        p.wait_for_selector('#poster>img')
        assert p.locator('#poster>img').get_attribute('alt').startswith('March 2027')
        assert len([u for u in requests if u.endswith('.webp')])==1
        p.route('**/assets/previews/*Apr.webp', lambda r:r.abort())
        p.click('#next')
        p.wait_for_selector('#poster table')
        p.close()
    p=visit(browser,3,390,js=False)
    p.goto(root+'/calendar/2027/')
    assert p.locator('.rc-directory li').count()==53
    assert p.locator('noscript a').count()>=12
    p.close()
    print('Checked image selection, error fallback and no-script access')


def navigation(browser):
    p = visit(browser,1,375)
    p.goto(root+'/')
    p.click('#rc-menu')
    p.locator('summary',has_text='Calendars').first.click()
    p.locator('#site-nav a[href="/calendar/2027/"]').click()
    p.wait_for_url(root+'/calendar/2027/')
    p.click('#rc-menu')
    p.keyboard.press('Escape')
    assert not p.locator('#site-nav').is_visible()
    p.goto(root+'/articles/')
    p.fill('#article-search','Festival Calendar Tips')
    assert p.locator('.article-card').count()==1
    p.goto(root+'/pages/age-calculator.html')
    p.fill('#dob','2000-01-01')
    p.click('#calculate-btn')
    assert 'Exact age' in p.locator('#result-content').inner_text()
    fits(p)
    p.goto(root+'/pages/emi-calculator.html')
    assert p.locator('#amortization-body tr').count()>0
    assert p.locator('#emi-output').inner_text()!='₹0'
    fits(p)
    p.close()
    print('Checked mobile navigation, article search and calculator results')


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    calendars(b)
    navigation(b)
    crawl(b)
    assert not errors, errors
    b.close()
server.shutdown()
