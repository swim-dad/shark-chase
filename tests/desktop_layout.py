"""Computer layout (1024px and wider, DESK-04, DESK-06) in arcade: one black top bar with SHARK CHASE, the Goals and Meets
tabs, then + Time, Sync, the chip, the gamepad and ⚙ on the right; the screens sit in a phone-width cabinet in the middle,
one column (the event page too). Narrower windows (tablets, phones) keep the bottom tabs, and resizing switches live."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
box=lambda pg,s:pg.locator(s).bounding_box()
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':1440,'height':900});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300);pg.click('#f-sample');pg.wait_for_timeout(1200)
    ab,tb,sb=box(pg,'.appbar'),box(pg,'.tabbar'),box(pg,'#samplebar')
    check('top bar across the top',ab['x']==0 and ab['y']==0 and ab['width']==1440 and ab['height']==64,ab)
    tabs=[box(pg,f'.tabbar a[href="#{h}"]') for h in ('home','meets')]
    check('Goals and Meets tabs in one row inside the bar',all(t_['y']>=0 and t_['y']+t_['height']<=64 for t_ in tabs) and tabs[0]['x']+tabs[0]['width']<=tabs[1]['x']+1,tabs)
    check('no Goals list or Swimmers tab (NAV-09)',pg.is_hidden('.tabbar a[href="#goals"]') and pg.is_hidden('.tabbar a[href="#team"]'))
    nm_=box(pg,'.ab-name')
    check('SHARK CHASE first, on one line (NAV-10)',nm_['x']<tabs[0]['x'] and nm_['height']<20,nm_)
    right=[box(pg,s) for s in ('.tabbar a[href="#add"]','#ab-sync','#ab-team','#ab-view','#ab-set')]
    check('then + Time, Sync, chip, gamepad, Settings, left to right',all(right[i]['x']+right[i]['width']<=right[i+1]['x']+1 for i in range(4)) and tabs[1]['x']+tabs[1]['width']<right[0]['x'] and right[4]['x']+right[4]['width']<=1440,right)
    check('all centered in the bar',all(abs(r['y']+r['height']/2-32)<=2 for r in right),right)
    check('Settings is the gear (no Settings tab)',pg.is_visible('#ab-set') and pg.locator('.tabbar a[href="#more"]').count()==0)
    check('sample bar right under the bar, full width',sb['x']==0 and sb['width']==1440 and abs(sb['y']-64)<1,sb)
    vw=box(pg,'.views');check('the cabinet: phone-width, centered (DESK-06)',vw['width']<=560 and abs(vw['x']+vw['width']/2-720)<4,vw)
    check('Home is the arcade lanes',pg.locator('#par-home .al').count()>3)
    pg.screenshot(path=OUT+'/desk_home_chase.png')
    pg.click('.tabbar a[href="#meets"]');pg.wait_for_timeout(400);pg.click('#v-meets .mr-seg a[href="#races"]');pg.wait_for_timeout(400)
    check('top bar tabs navigate; Results sits under Meets (NAV-09)',pg.evaluate('location.hash')=='#races' and pg.locator('.tabbar a[aria-current=page]').get_attribute('href')=='#meets')
    pg.goto(URL+'#event/100%20Free');pg.wait_for_timeout(1200)
    g,lane,ls=box(pg,'#e-goalbox'),box(pg,'#e-plm'),box(pg,'#e-list')
    check('event page: one column in the cabinet, lane full width',abs(g['x']-lane['x'])<2 and abs(ls['x']-lane['x'])<2 and lane['width']>400,(g,lane,ls))
    check('event page: no chart in arcade',pg.is_hidden('#e-chart'))
    pg.screenshot(path=OUT+'/desktop_event.png')
    # narrower: back to the phone/tablet layout without a reload
    pg.set_viewport_size({'width':1000,'height':800});pg.wait_for_timeout(600)
    tb=box(pg,'.tabbar')
    check('tablet: tabs back at the bottom',tb['y']+tb['height']>=799 and tb['height']<90,tb)
    check('tablet: Sync still in the bar (SYNC-33)',pg.is_visible('#ab-sync'))
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(400)
    ab=box(pg,'.appbar');check('phone: app bar across the top',ab['y']==0 and ab['width']==390 and ab['height']<120,ab)
    sh=pg.evaluate("getComputedStyle(document.querySelector('.ab-name')).textShadow")
    check('phone: the title keeps its red shadow (NAV-10)',sh not in ('none',''),sh)
    pg.set_viewport_size({'width':1280,'height':800});pg.goto(URL+'#home');pg.wait_for_timeout(800)
    pg.screenshot(path=OUT+'/desktop_home.png')
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
