"""First run (VIEW-L02 build 3): the arcade launch (LAUNCH-05), the title screen on later arcade opens (LAUNCH-06),
one-screen setup with Pick a view, Arcade picked to start (SETUP-11), HOW TO PLAY after an arcade setup and from
Settings (ONB-23), plain's Get going (HOME-33) and plain's Goal made screen (GOAT-09)."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
def setup(pg,view=None,name='Sam'):
    pg.fill('#f-name',name);pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[name=sex][value=boys]')
    if view:pg.check(f'input[name=who][value={view}]')
    pg.click('#su-go');pg.wait_for_timeout(700)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    # LAUNCH-05
    pg.goto(URL);pg.wait_for_timeout(500)
    check('launch: arcade title, 1UP NEW PLAYER, PRESS START',pg.is_visible('#launch') and pg.text_content('#l-h').split()==['SHARK','CHASE'] and pg.text_content('#l-who')=='NEW PLAYER' and pg.text_content('#l-go')=='PRESS START')
    check('launch: the shark and the Grizzly in the lane',pg.locator('#l-lane .px-shark').count()==1 and pg.locator('#l-lane .px-bear').count()==1)
    check('launch: free line, join and plain lines',pg.is_visible('.ll-foot') and pg.is_visible('#l-join') and 'Prefer it plain' in pg.text_content('.ll-links'))
    check('no walkthrough in the page (ONB-23)',pg.locator('#onb').count()==0)
    pg.screenshot(path=OUT+'/first_launch.png')
    pg.click('#l-join');pg.wait_for_timeout(400)
    check('Already use it? opens setup with the join box open',pg.is_hidden('#launch') and pg.evaluate("document.getElementById('join-box').open"))
    check('join box: Pick a view, Arcade picked',pg.is_checked('input[name=jwho][value=swimmer]'))
    pg.reload();pg.wait_for_timeout(400);pg.click('#l-go');pg.wait_for_timeout(500)
    # SETUP-11
    check('PRESS START opens setup',pg.is_hidden('#launch') and pg.is_visible('#f-name'))
    check('Pick a view: Arcade picked to start',pg.is_checked('input[name=who][value=swimmer]') and 'way more fun' in pg.text_content('.vp-arc'))
    check('setup order: swimmer, then device and view',pg.evaluate("document.getElementById('f-name').compareDocumentPosition(document.getElementById('f-dev'))&4")>0)
    check('default goal tucked under More options',not pg.evaluate("document.querySelector('.su-opts').open") and pg.locator('.su-opts #f-target').count()==1)
    check('button says Start',pg.text_content('#su-go')=='Start',pg.text_content('#su-go'))
    pg.click('#su-addsw');pg.wait_for_timeout(200)
    check('add another swimmer in arcade too: Start with 2 swimmers',pg.text_content('#su-go')=='Start with 2 swimmers',pg.text_content('#su-go'))
    pg.click('.su-rm');pg.wait_for_timeout(200)
    pg.locator('.su-main .vpick').screenshot(path=OUT+'/first_pickview.png')
    setup(pg)
    # ONB-23: HOW TO PLAY
    check('arcade setup → HOW TO PLAY on Home',pg.evaluate("document.getElementById('htp').open") and pg.evaluate('location.hash')=='#home')
    check('four rules, four beasts, Grizzly picked to start',pg.locator('.htp-rules li').count()==4 and pg.locator('#htp-beasts [data-hb]').count()==4 and pg.get_attribute('#htp [data-hb=bear]','aria-checked')=='true')
    check('beast % from the profile',pg.text_content('#htp-pct')=='Within 3% you go beast mode.')
    pg.wait_for_timeout(300);pg.screenshot(path=OUT+'/first_htp.png')
    pg.click('#htp [data-hb=orca]');pg.wait_for_timeout(200)
    check('PICK YOUR BEAST saves Orca',pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).profile.beast")=='orca' and 'Orca' in pg.text_content('#htp-bline'))
    check('button says Press start',pg.text_content('#htp-go')=='Press start');pg.click('#htp-go');pg.wait_for_timeout(400)
    check('PRESS START → arcade Home',not pg.evaluate("document.getElementById('htp').open") and pg.evaluate('document.body.dataset.view')=='swimmer' and pg.evaluate('location.hash')=='#home')
    pg.screenshot(path=OUT+'/first_arcade_home.png')
    # Settings › How it works opens the same screen, ends with Done
    pg.goto(URL+'#more');pg.wait_for_timeout(400);pg.click('#m-how');pg.wait_for_timeout(300)
    check('Settings opens HOW TO PLAY, Done',pg.evaluate("document.getElementById('htp').open") and pg.text_content('#htp-go')=='Done' and pg.get_attribute('#htp [data-hb=orca]','aria-checked')=='true')
    pg.click('#htp-go');pg.wait_for_timeout(300)
    check('Done: back on Settings, focus on the button',pg.evaluate('location.hash')=='#more' and pg.evaluate('document.activeElement.id')=='m-how')
    # LAUNCH-06: the title screen on a later arcade open (automated browsers skip it unless ?title)
    pg.goto(URL);pg.reload();pg.wait_for_timeout(500)
    check('later opens in a test browser: no title',pg.is_hidden('#launch'))
    t=b.new_page(viewport={'width':390,'height':844});t.goto(URL+'?title');t.evaluate("([a,c])=>{localStorage.setItem('sharkchase.v1',a);localStorage.setItem('sharkchase.device',c)}",[pg.evaluate("localStorage.getItem('sharkchase.v1')"),pg.evaluate("localStorage.getItem('sharkchase.device')")])
    t.reload();t.wait_for_timeout(300)
    check('title screen: 1UP SAM, PRESS START, no setup lines',t.is_visible('#launch') and t.text_content('#l-who')=='SAM' and t.is_hidden('.ll-links'))
    t.screenshot(path=OUT+'/first_title.png');t.wait_for_timeout(2400)
    check('title screen goes after 2 seconds',t.is_hidden('#launch'))
    t.reload();t.wait_for_timeout(300);t.click('#l-go');t.wait_for_timeout(500)
    check('a tap closes it',t.is_hidden('#launch'))
    t.evaluate("setView('parent',true)");t.reload();t.wait_for_timeout(400)
    check('plain opens straight on Home',t.is_hidden('#launch') and t.evaluate('location.hash') in ('','#home'));t.close()
    # plain setup: no HOW TO PLAY, Get going on Home
    q=b.new_page(viewport={'width':390,'height':844});q.on('pageerror',lambda e:errs.append(str(e)))
    q.goto(URL);q.wait_for_timeout(300);q.click('#l-go');q.wait_for_timeout(500);setup(q,'parent','Alex')
    check('plain setup: no HOW TO PLAY, Get going on Home',not q.evaluate("document.getElementById('htp').open") and q.is_visible('#pl-gg') and q.evaluate('document.body.dataset.view')=='parent')
    check('plain: no beast picked',q.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).profile.beast") is None)
    q.close()
    # GOAT-09: plain's Goal made screen
    g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto(URL);g.wait_for_timeout(300);g.click('#l-go');g.wait_for_timeout(500);g.click('#f-sample');g.wait_for_timeout(900)
    g.evaluate("setView('parent',true)");g.goto(URL+'#add');g.wait_for_timeout(300)
    g.fill('#a-date','2026-11-29');g.select_option('#a-ev','100 Free');g.fill('#a-time','59.00');g.fill('#a-meet','Turkey Trot');g.click('#a-add');g.wait_for_timeout(300);g.click('#a-done');g.wait_for_timeout(600)
    d=g.text_content('#res-drop')
    check('Goal made: heading, GOAT! chip, the goal it beat',g.text_content('#res-h')=='Goal made' and g.locator('#res-drop .pc-goat').count()==1 and '100 Free · 59.00 beat USA BB 1:00.29' in d,d)
    check('next goal button names the next shark',g.text_content('#res-goals').startswith('Next 100 Free goal: '),g.text_content('#res-goals'))
    g.screenshot(path=OUT+'/first_goal_made.png')
    g.click('#res-goals');g.wait_for_timeout(600)
    check('it opens the goal sheet on that shark',g.evaluate('location.hash')=='#event/100%20Free' and g.is_visible('#gs'))
    g.close();b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
