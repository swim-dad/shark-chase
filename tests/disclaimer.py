"""Disclaimer (LOOK-10): setup card with Read more (SETUP-07), About panel in More (MORE-04), cut-sheet line under
Shark times (MORE-05). The focus chips and Dream bigger are parked (GOAL-L04).
Screenshots at phone 390 and computer 1280."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    for w,h in((390,844),(1280,900)):
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
        # SETUP-07
        card=pg.locator('#su-about')
        check(f'{w}: setup card visible',card.is_visible())
        txt=card.inner_text()
        check(f'{w}: setup line',"Built by a swim dad with the help of AI. It's for setting goals and tracking progress, not coaching or medical advice." in txt,txt)
        check(f'{w}: full note closed at first',not pg.is_visible('#su-about .about-list'))
        check(f'{w}: card sits after the privacy note',pg.evaluate("document.querySelector('.privacy').nextElementSibling.id")=='su-about')
        pg.click('#su-about summary');pg.wait_for_timeout(150)
        full=pg.inner_text('#su-about .about-note')
        check(f'{w}: Read more opens the full note',pg.is_visible('#su-about .about-list') and 'Claude, an AI' in full,full)
        for lead in('Not coaching.','Not medical advice.','Check official cuts.','Not official.'):check(f'{w}: bullet {lead}',lead in full,full)
        check(f'{w}: full note never names CJ (LOOK-10)','CJ' not in full)
        card.scroll_into_view_if_needed();pg.screenshot(path=f'{OUT}/disclaimer_setup_{w}.png',full_page=True)
        # sample swimmer → More
        pg.click('#f-sample');pg.wait_for_timeout(800)
        pg.goto(URL+'#more');pg.wait_for_timeout(500)
        ab=pg.locator('#m-about')
        check(f'{w}: About panel in Settings',ab.is_visible() and 'About Shark Chase' in ab.text_content())
        check(f'{w}: About uses the same text as setup',pg.inner_html('#m-about .about-note')==pg.inner_html('#su-about .about-note'))
        check(f'{w}: About sits just before What\'s new',pg.evaluate("document.getElementById('m-about').nextElementSibling.id")=='m-news')
        ab.scroll_into_view_if_needed();pg.wait_for_timeout(150);ab.screenshot(path=f'{OUT}/disclaimer_about_{w}.png')
        # MORE-05: the Shark times table is on Swimmers now (NAV-09)
        pg.goto(URL+'#team');pg.wait_for_timeout(400)
        check(f'{w}: cut-sheet line under Shark times',pg.is_visible('#m-std-check') and 'official sheet' in pg.inner_text('#m-std-check'))
        # the focus chips and Dream bigger, with their notes, are parked (GOAL-23, GOAL-L04)
        pg.close()
    print('bad',bad);print(errs+bad)
