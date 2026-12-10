"""Setup with several swimmers (SETUP-12, TEAM-13): "+ Add another swimmer" in either view shows a card
per swimmer with Remove, "+ Add another swimmer", "For everyone" (state and default goal), the team note, and the button
counts swimmers. Everyone lands on the phone with the shared settings; the ready screen names them. Made-up swimmers only."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
def to_setup(pg):
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(500)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    for w,h,tag in ((390,844,'phone'),(1280,900,'desk')):
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if tag=='phone' else 1);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        to_setup(pg)
        check(f'{tag}: the swimmer comes first, Pick a view later (SETUP-11)',pg.evaluate("document.querySelector('.su-main').children[0].id")=='su-sec2' and pg.evaluate("document.getElementById('f-name').compareDocumentPosition(document.querySelector('.su-main .vpick'))&4")>0)
        check(f'{tag}: one swimmer: Start, add-another offered in either view',pg.is_visible('#su-addsw') and pg.text_content('#su-go').strip()=='Start' and 'THE SWIMMER' in pg.inner_text('#su-sec2').upper() and pg.is_hidden('#su-note'))
        pg.click('#su-addsw');pg.wait_for_timeout(100)
        check(f'{tag}: a second card: Who is swimming?, team note, plain hint',"WHO'S SWIMMING" in pg.inner_text('#su-sec2').upper() and pg.is_visible('#su-whohint') and pg.is_visible('#su-note') and 'change it per swimmer' in pg.text_content('#h-target'))
        pg.click('.su-rm');pg.wait_for_timeout(100)
        pg.check('input[name=who][value=parent]');pg.wait_for_timeout(100)
        if tag=='desk':
            pg.click('#su-addsw');pg.wait_for_timeout(100);pg.evaluate("document.querySelector('.su-opts').open=true");pg.screenshot(path=f'{OUT}/setup_team_desk.png',full_page=True);ctx.close();continue
        pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[name=sex][value=boys]')
        pg.click('#su-addsw');pg.click('#su-addsw');pg.click('#su-addsw');pg.wait_for_timeout(100)
        check('three more cards, button counts 4',len(pg.query_selector_all('.su-swx'))==3 and pg.text_content('#su-go').strip()=='Start with 4 swimmers',pg.text_content('#su-go').strip())
        pg.click('.su-swx:nth-child(3) .su-rm');pg.wait_for_timeout(100)
        check('Remove takes a card off',len(pg.query_selector_all('.su-swx'))==2 and pg.text_content('#su-go').strip()=='Start with 3 swimmers')
        pg.select_option('#f-state','ny')
        pg.click('#su-go');pg.wait_for_timeout(200)
        check('checks each card',"Add a name" in pg.inner_text('.su-swx:nth-child(1) .sx-err'),pg.inner_text('.su-swx:nth-child(1) .sx-err'))
        c1,c2='.su-swx:nth-child(1)','.su-swx:nth-child(2)'
        pg.fill(f'{c1} .sx-name','sam');pg.select_option(f'{c1} .sx-mon','03');pg.select_option(f'{c1} .sx-year','2014');pg.click(f'{c1} label:has(input[value=girls])')
        pg.fill(f'{c2} .sx-name','Max');pg.select_option(f'{c2} .sx-mon','06');pg.select_option(f'{c2} .sx-year','2009');pg.click(f'{c2} label:has(input[value=boys])')
        pg.click('#su-go');pg.wait_for_timeout(200)
        check('same name twice is caught',"twice" in pg.inner_text(f'{c1} .sx-err'),pg.inner_text(f'{c1} .sx-err'))
        pg.fill(f'{c1} .sx-name','Alex')
        pg.screenshot(path=f'{OUT}/setup_team_phone.png',full_page=True)
        pg.click('#su-go');pg.wait_for_timeout(500)
        v1=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1'))");o=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.others')||'{}')");t=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.team')||'{}')")
        check('Sam is open',v1['profile']['name']=='Sam' and bool(v1.get('sid')))
        ps=sorted((d['profile']['name'],d['profile']['birth'],d['profile']['sex'],d['profile']['state']) for d in o.values())
        check('Alex and Max wait with the shared state',ps==[('Alex','2014-03','girls','ny'),('Max','2009-06','boys','ny')],ps)
        check('team order: setup order',[ (v1 if i==v1['sid'] else o[i])['profile']['name'] for i in t.get('order',[])]==['Sam','Alex','Max'],t)
        check('grown-up view on',pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.device')).view")=='parent')
        check('setup opens Home with Get going (SETUP-11, HOME-33)',pg.evaluate('location.hash')=='#home' and pg.is_visible('#pl-gg'))
        pg.screenshot(path=f'{OUT}/setup_team_ready.png',full_page=True)
        check('app opens with the swimmer chip',pg.is_visible('#ab-team') and 'Sam' in pg.text_content('#ab-team'))
        pg.goto(URL+'#team');pg.wait_for_timeout(500)
        check('Team lists all three',len(pg.query_selector_all('#tm-list .tm-row'))==3)
        ctx.close()
    b.close()
print('errors',errs+bad)
