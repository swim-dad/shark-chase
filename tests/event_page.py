import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
url=URL
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME)
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and errs.append(m.text))
    pg.goto(url);pg.evaluate("""localStorage.setItem('sharkchase.v1',JSON.stringify({v:1,profile:{name:'Sam',birth:'2012-04',sex:'boys',state:'ny',customCuts:null,course:'SCY',target:'B',beastPct:3},rows:[],goals:[],schedule:[]}))""")
    pg.goto(url+'#more');pg.wait_for_timeout(300);pg.set_input_files('#m-import',ROWS);pg.wait_for_timeout(300)
    pg.goto(url+'#home');pg.reload();pg.wait_for_timeout(500)
    print('chk notice',pg.is_visible('#home-chk'),pg.inner_text('#home-chk') if pg.is_visible('#home-chk') else '')
    # arcade Home (VIEW-45): a lane per event, each a link to its event page
    pg.evaluate("document.getElementById('toast').hidden=true");pg.screenshot(path=OUT+'/e_homechase.png',full_page=True)
    n=pg.locator('#par-home .al').count();assert n>3,n
    pg.locator('#par-home a.al',has_text='200 IM').click();pg.wait_for_timeout(800)
    print('hash',pg.evaluate('location.hash'),pg.inner_text('#h-event'))
    assert pg.evaluate('location.hash')=='#event/200%20IM'
    # arcade event page: the big lane and HIGH SCORES (VIEW-49), no chart, no dream mapper (GOAL-L04)
    assert pg.is_visible('#e-plm .al-big') and pg.text_content('#e-swh')=='High scores' and pg.locator('#e-list .hs-n').count()>0
    assert pg.is_hidden('#e-chart') and pg.locator('#e-dlink').count()==0
    assert pg.text_content('#e-gh')=='Pick your shark'
    pg.screenshot(path=OUT+'/e_event1.png',full_page=True)
    pg.click('#e-ladd');pg.click('.rung-add [data-pick=time]');pg.wait_for_timeout(200)
    assert pg.text_content('#l-av')=='Pick your beast' and pg.text_content('#e-gsave')=='Start ►'
    assert pg.locator('#gs .avcard .avpx').first.is_visible() and pg.locator('#gs .avcard .avthumb').first.is_hidden()
    pg.locator('#e-dates .chip',has_text='8 weeks').click();pg.locator('.pick').nth(1).click();pg.wait_for_timeout(100)
    pg.click('#e-gsave');pg.wait_for_timeout(300);print('goal',pg.inner_text('#e-gmeta')[:80])
    pg.screenshot(path=OUT+'/e_event2.png',full_page=True)
    pg.goto(url+'#meets');pg.wait_for_timeout(300)
    pg.click('#mt-open');pg.fill('#mt-date','2026-12-19');pg.fill('#mt-name','Winter Invitational');pg.click('#mt-add');pg.wait_for_timeout(200)
    pg.click('#mt-open');pg.click('#mt-t2');pg.set_input_files('#mt-ics',ICS);pg.wait_for_timeout(300);print('meets',pg.locator('.mt').count(),pg.inner_text('#t-msg'))
    pg.evaluate("document.getElementById('toast').hidden=true");pg.screenshot(path=OUT+'/e_meets.png',full_page=True)
    pg.evaluate("buildSheet&&0")
    pg.goto(url+'#races');pg.wait_for_timeout(300);print('chk',pg.is_visible('#r-chk'),pg.inner_text('#r-chk') if pg.is_visible('#r-chk') else '')
    if pg.is_visible('#r-chk'):
        pg.click('#r-chk');pg.wait_for_timeout(200);print([t[:100] for t in pg.locator('.why').all_inner_texts()][:5]);pg.screenshot(path=OUT+'/e_checks.png',full_page=True)
    # print sheet
    pg.goto(url+'#meets');pg.wait_for_timeout(200)
    pg.evaluate("window.print=()=>{}");pg.click('#mt-print');pg.emulate_media(media='print');pg.set_viewport_size({'width':1100,'height':800});pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/e_print.png',full_page=True);pg.emulate_media(media='screen')
    print('errors',errs)
