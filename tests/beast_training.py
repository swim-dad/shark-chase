"""New-best stages on the results screen and Home: a new best while still short of beast mode (powering up, CHASE-07: the beast
locked in inside a charge ring, a meter shows how far to beast mode), crossing into beast mode, and the hunt (already in beast mode, the shark glances
back, sweats, then panics with the beast's shadow behind it). A caught shark still gets the GOAT screen, not a hero."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
def paste(pg,line):
    pg.goto(URL+'#add');pg.wait_for_timeout(300);pg.click('#t-paste');pg.fill('#b-text',f'Test Meet\nNov 30, 2026\n{line}')
    pg.click('#b-read');pg.wait_for_timeout(200);pg.click('#b-add');pg.wait_for_timeout(1300)
art=lambda pg:pg.get_attribute('#res-art','src') or ''
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
    pg.click('#f-sample');pg.wait_for_timeout(1200)
    paste(pg,'100 Breast 1:23.90')
    check('powering up: heading',pg.text_content('#res-h')=='Your Grizzly is powering up!',pg.text_content('#res-h'))
    check('powering up: hero art',pg.is_visible('#res-hero') and art(pg).startswith('data:image/svg+xml') and 'rh-power' in pg.get_attribute('#res-hero','class'))
    check('powering up: meter says how far to beast mode',pg.is_visible('#res-meter') and 'goes beast mode' in pg.text_content('#rm-m'),pg.text_content('#rm-m'))
    check('powering up: tag',pg.locator('.rs .tg-power').count()==1 and 'Grizzly powering up' in pg.text_content('.rs .tg-power'))
    pg.screenshot(path=OUT+'/beast_training.png');pg.click('#res-ok')
    paste(pg,'200 Free 2:14.50')
    check('unlocked: heading',pg.text_content('#res-h')=='Orca mode unlocked!',pg.text_content('#res-h'))
    check('unlocked: Orca art',art(pg).startswith('data:image/svg+xml') and 'rh-unlocked' in pg.get_attribute('#res-hero','class'))
    pg.click('#res-ok')
    paste(pg,'100 Back 1:11.00')
    check('hunt step 2: the shark sweats',pg.text_content('#res-h')=='The shark is sweating!',pg.text_content('#res-h'))
    check('hunt tag',pg.locator('.rs .tg-hunt').count()==1)
    pg.click('#res-ok')
    paste(pg,'100 Back 1:10.30')
    check('hunt step 3: you\'re on its tail',pg.text_content('#res-h')=="You're on its tail!",pg.text_content('#res-h'))
    check('hunt step 3: shadow art',' rh-hunt3' in pg.get_attribute('#res-hero','class') and art(pg).startswith('data:image/svg+xml'))
    check('hunt step 3: meter shows the gap',pg.text_content('#rm-m').startswith('0.30s from catching'),pg.text_content('#rm-m'))
    pg.screenshot(path=OUT+'/beast_hunt.png');pg.click('#res-ok')
    pg.goto(URL+'#home');pg.wait_for_timeout(600)
    check('Home opens on the shark chase',pg.is_visible('#home-pool') and pg.is_hidden('#cards') and pg.get_attribute('#h-vchase','aria-pressed')=='true')
    check('Shark chase is the first view button',pg.locator('#home-seg button').first.get_attribute('id')=='h-vchase')
    pg.click('#h-vcards');pg.wait_for_timeout(300)
    check('Home: powering up badges',pg.locator('.c-badge.st-power').count()>=1 and pg.locator('.c-badge.st-power').first.text_content()=='Powering up' and 'more for' in ' '.join(pg.locator('.ctrain').all_text_contents()))
    check('Home: nervous shark lines',pg.locator('.nerv').count()>=1)
    paste(pg,'100 Back 1:05.00')
    check('caught shark: GOAT, no hero',pg.is_visible('#res-goat') and pg.is_hidden('#res-hero') and pg.is_hidden('#res-meter'),pg.text_content('#res-h'))
    print(errs);b.close()
print(bad if not errs else bad+['page errors'])
