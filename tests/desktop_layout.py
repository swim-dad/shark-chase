"""Computer layout (1024px and wider, DESK-04): one blue top bar with the fin logo and title, the tabs, + Add times, the
view switch, Sync, the swimmer chip and Settings; the sample bar runs under it; Home cards go 3+ across; the event page puts the goal and swims in a right column and shows the lane and
the times chart together. Narrower windows (tablets, phones) keep the bottom tabs, and resizing switches live."""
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
    tabs=[box(pg,f'.tabbar a[href="#{h}"]') for h in ('home','goals','meets','team')]
    check('tabs in one row inside the bar',all(t_['y']>=0 and t_['y']+t_['height']<=64 for t_ in tabs) and all(tabs[i]['x']+tabs[i]['width']<=tabs[i+1]['x']+1 for i in range(3)),tabs)
    lg,nm_=box(pg,'.ab-logo'),box(pg,'.ab-name')
    check('fin logo before the title (LOOK-23)',pg.is_visible('.ab-logo') and lg['x']<tabs[0]['x'] and lg['width']==34 and nm_['x']<=lg['x'] and lg['x']+lg['width']<nm_['x']+nm_['width'],(lg,nm_))
    right=[box(pg,s) for s in ('.tabbar a[href="#add"]','.ab-vseg','#ab-sync','#ab-team','#ab-set')]
    check('then + Add times, view, Sync, chip, Settings, left to right',all(right[i]['x']+right[i]['width']<=right[i+1]['x']+1 for i in range(4)) and tabs[3]['x']+tabs[3]['width']<right[0]['x'] and right[4]['x']+right[4]['width']<=1440,right)
    check('all centered in the bar',all(abs(r['y']+r['height']/2-32)<=2 for r in right),right)
    check('Settings is the gear (no Settings tab)',pg.is_visible('#ab-set') and pg.locator('.tabbar a[href="#more"]').count()==0)
    check('sample bar right under the bar, full width',sb['x']==0 and sb['width']==1440 and abs(sb['y']-64)<1,sb)
    check('view switch shows icons only, words kept for screen readers',pg.is_visible('#ab-vs-sw svg') and pg.get_attribute('#ab-vs-sw','title')=='Swimmer view' and 'Swimmer' in pg.text_content('#ab-vs-sw'))
    check('Home opens on the shark chase',pg.is_visible('#home-pool .plane'))
    pg.screenshot(path=OUT+'/desk_home_chase.png')
    pg.click('#h-vcards');pg.wait_for_timeout(300)
    xs=sorted({round(pg.locator('#cards .card').nth(i).bounding_box()['x']) for i in range(6)})
    check('cards 3 across',len(xs)>=3,xs)
    vh=box(pg,'#v-home');check('content under the bar, centered',vh['y']>=64 and abs(vh['x']+vh['width']/2-720)<20,vh)
    pg.click('.tabbar a[href="#meets"]');pg.wait_for_timeout(400);pg.click('#v-meets .mr-seg a[href="#races"]');pg.wait_for_timeout(400)
    check('top bar tabs navigate; Results sits under Meets (NAV-07)',pg.evaluate('location.hash')=='#races' and pg.locator('.tabbar a[aria-current=page]').get_attribute('href')=='#meets')
    pg.goto(URL+'#event/100%20Free');pg.wait_for_timeout(1200)
    g,pool,ls=box(pg,'#e-goalbox'),box(pg,'#e-pool'),box(pg,'#e-list')
    check('goal in the right column',g['x']>pool['x']+pool['width'] and g['y']<pool['y'],(g,pool))
    check('All swims in the left column under the lane',abs(ls['x']-pool['x'])<2 and ls['y']>pool['y'],(ls,pool))
    check('lane and chart together, no switch',pg.is_visible('#e-chase') and pg.is_visible('#e-chart') and pg.is_hidden('#e-vchase'))
    check('chart drawn',pg.locator('#e-svg circle, #e-svg path').count()>3)
    pg.screenshot(path=OUT+'/desktop_event.png')
    # narrower: back to the phone/tablet layout without a reload
    pg.set_viewport_size({'width':1000,'height':800});pg.wait_for_timeout(600)
    tb=box(pg,'.tabbar')
    check('tablet: tabs back at the bottom',tb['y']+tb['height']>=799 and tb['height']<90,tb)
    check('tablet: switch back, one view at a time',pg.is_visible('#e-vchase') and pg.is_visible('#e-chase') and pg.is_hidden('#e-chart'))
    check('tablet: no logo, no view icons, no Sync button',pg.is_hidden('.ab-logo') and pg.is_hidden('.ab-vseg') and pg.is_hidden('#ab-sync'))
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(400)
    ab=box(pg,'.appbar');check('phone: app bar across the top',ab['y']==0 and ab['width']==390 and ab['height']<120,ab)
    sh=pg.evaluate("getComputedStyle(document.querySelector('.ab-name')).textShadow")
    check('phone: no logo, the title keeps its shadow (LOOK-23)',pg.is_hidden('.ab-logo') and sh not in ('none',''),sh)
    pg.set_viewport_size({'width':1280,'height':800});pg.goto(URL+'#home');pg.wait_for_timeout(800)
    pg.screenshot(path=OUT+'/desktop_home.png')
    pg.click('#hero-act');pg.wait_for_timeout(500);cel=box(pg,'.gc-art')
    cards=[box(pg,f'.gcard:nth-child({i})') for i in(1,2)]
    check('two GOATs: full screen, art on the left',cel['x']==0 and cel['height']==800 and cel['width']<640,cel)
    check('two GOATs: every card side by side, no swiping',cards[0]['y']==cards[1]['y'] and cards[1]['x']>cards[0]['x']+cards[0]['width'] and cards[1]['x']+cards[1]['width']<=1280 and pg.is_hidden('#gc-dots'),cards)
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
