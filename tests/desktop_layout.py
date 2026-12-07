"""Computer layout (1024px and wider): the app bar becomes a left sidebar holding the tabs, the next meet and the
sample bar; Home cards go 3+ across; the event page puts the goal and swims in a right column and shows the lane and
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
    check('sidebar down the left',ab['x']==0 and ab['width']==248 and ab['height']==900,ab)
    check('tabs stacked in the sidebar',tb['x']<248 and tb['x']+tb['width']<=248 and tb['height']>200 and tb['y']<200,tb)
    check('Add is the first item',box(pg,'.tabbar a[href="#add"]')['y']<box(pg,'.tabbar a[href="#home"]')['y'])
    check('sample bar at the foot of the sidebar',sb['x']+sb['width']<=248 and sb['y']+sb['height']>=860,sb)
    check('next meet in the sidebar',pg.is_visible('#side-next') and 'v. Hillcrest' in pg.inner_text('#side-next'),pg.inner_text('#side-next'))
    nm,nav=box(pg,'#side-next'),box(pg,'.tabbar')
    check('next meet clear of tabs and sample bar',nm['y']>=nav['y']+nav['height'] and nm['y']+nm['height']<=sb['y'],(nm,nav,sb))
    # VIEW-37: the view switch and the device's name sit between the swimmer and the tabs
    vs,dv,ch=box(pg,'.ab-vseg'),box(pg,'#ab-dev'),box(pg,'#ab-team')
    check('view switch under the swimmer, device name under it, tabs below',vs and dv and ch['y']+ch['height']<=vs['y'] and vs['y']+vs['height']<=dv['y'] and dv['y']+dv['height']<=tb['y'],(ch,vs,dv,tb))
    check('Home opens on the shark chase',pg.is_visible('#home-pool .plane'))
    pg.screenshot(path=OUT+'/desk_home_chase.png')
    pg.click('#h-vcards');pg.wait_for_timeout(300)
    xs=sorted({round(pg.locator('#cards .card').nth(i).bounding_box()['x']) for i in range(6)})
    check('cards 3 across',len(xs)>=3,xs)
    check('content beside the sidebar',box(pg,'#v-home')['x']>=248+30)
    pg.click('.tabbar a[href="#meets"]');pg.wait_for_timeout(400);pg.click('#v-meets .mr-seg a[href="#races"]');pg.wait_for_timeout(400)
    check('sidebar tabs navigate; Results sits under Meets (NAV-07)',pg.evaluate('location.hash')=='#races' and pg.locator('.tabbar a[aria-current=page]').get_attribute('href')=='#meets')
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
    check('tablet: no next-meet card',pg.is_hidden('#side-next'))
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(400)
    ab=box(pg,'.appbar');check('phone: app bar across the top',ab['y']==0 and ab['width']==390 and ab['height']<120,ab)
    pg.set_viewport_size({'width':1280,'height':800});pg.goto(URL+'#home');pg.wait_for_timeout(800)
    pg.screenshot(path=OUT+'/desktop_home.png')
    pg.click('#hero-act');pg.wait_for_timeout(500);cel=box(pg,'.gc-art')
    cards=[box(pg,f'.gcard:nth-child({i})') for i in(1,2)]
    check('two GOATs: full screen, art on the left',cel['x']==0 and cel['height']==800 and cel['width']<640,cel)
    check('two GOATs: every card side by side, no swiping',cards[0]['y']==cards[1]['y'] and cards[1]['x']>cards[0]['x']+cards[0]['width'] and cards[1]['x']+cards[1]['width']<=1280 and pg.is_hidden('#gc-dots'),cards)
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
