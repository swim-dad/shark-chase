"""The GOAT moments: the walkthrough's celebration art (until the first-run PR), arcade Home's GOAT lanes, whose K.O. and
confetti play once per beaten shark on this phone and come back when the sample is reset, and STAGE CLEAR! after a swim
(GOAT-09, VIEW-47/48)."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700)
    # walkthrough: Maya's last meet shows the GOAT celebration scene (ONB-19)
    pg.click('#onb-next');pg.wait_for_timeout(600)
    for _ in range(4):pg.click('#onb-tf-go');pg.wait_for_timeout(300)
    pg.wait_for_timeout(500);g=pg.locator('#onb-tf-goat')
    check('walkthrough GOAT step has the celebration art',g.is_visible() and g.locator('svg').count()==1 and pg.inner_text('.tf-stamp').upper().startswith('GOAT'),g.locator('svg').count())
    check('its ids are unique (otf prefix)',pg.evaluate("[...document.querySelectorAll('#onb-tf-goat [id]')].every(e=>e.id.startsWith('otf'))"))
    pg.screenshot(path=OUT+'/goat_walkthrough.png')
    pg.click('#onb-skip');pg.wait_for_timeout(300)

    pg.click('#f-sample');pg.wait_for_timeout(900)
    goat=pg.locator('#v-home .al-goat')
    evs=[pg.locator('#v-home a.al-goat').nth(i).get_attribute('data-ev') for i in range(pg.locator('#v-home a.al-goat').count())]
    check('GOAT lanes for the 50 Free and 50 Back',sorted(evs)==['50 Back','50 Free'],evs)
    check('each GOAT lane: GOAT over the K.O. shark, MADE IT',all(pg.locator(f'#v-home a.al-goat[data-ev="{e}"] .al-ko').count()==1 and 'MADE IT' in pg.text_content(f'#v-home a.al-goat[data-ev="{e}"] .al-gap') for e in evs))
    check('new GOATs play the K.O. and confetti once',pg.locator('#v-home .al-pool.al-new').count()==2 and pg.locator('#v-home .al-conf').count()==2)
    check('beast lanes have no K.O.',pg.locator('#v-home a.al-beast .al-ko').count()==0)
    pg.wait_for_timeout(1500);pg.screenshot(path=OUT+'/goat_lanes.png')
    pg.reload();pg.wait_for_timeout(800)
    check('after a reload the GOAT lanes rest (no replay)',pg.locator('#v-home .al-pool.al-new').count()==0 and pg.locator('#v-home a.al-goat').count()==2)
    pg.click('#sb-reset');pg.wait_for_timeout(800);pg.goto(URL+'#home');pg.wait_for_timeout(500)
    check('Reset sample brings the K.O. back',pg.locator('#v-home .al-pool.al-new').count()==2)
    # STAGE CLEAR: a 100 Free under its shark (USA BB 1:00.29) makes a new GOAT
    pg.goto(URL+'#add');pg.wait_for_timeout(300)
    pg.fill('#a-date','2026-11-29');pg.select_option('#a-ev','100 Free');pg.fill('#a-time','59.00');pg.fill('#a-meet','Turkey Trot');pg.click('#a-add');pg.wait_for_timeout(300)
    pg.select_option('#a-ev','100 Back');pg.fill('#a-time','55.00');pg.click('#a-add');pg.wait_for_timeout(300);pg.click('#a-done');pg.wait_for_timeout(600)
    check('STAGE CLEAR! for a new GOAT',pg.is_visible('#res') and pg.text_content('#res-h')=='STAGE CLEAR!' and pg.locator('#res .sc-ko').count()==1,pg.text_content('#res-h'))
    pg.wait_for_timeout(900);pg.screenshot(path=OUT+'/goat_stage_clear.png')
    pg.click('#res-ok');pg.wait_for_timeout(300);pg.goto(URL+'#home');pg.wait_for_timeout(500)
    check('Home doesn\'t replay the GOAT STAGE CLEAR showed; the second GOAT plays on Home',pg.locator('#v-home a.al-goat[data-ev="100 Free"] .al-new').count()==0 and pg.locator('#v-home a.al-goat[data-ev="100 Back"] .al-new').count()==1)
    pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));s.rows.push({id:'x1',date:'Nov 29, 2026',event:'1000 Free',meet:'Turkey Trot',type:'',time:'11:30.00',note:''});localStorage.setItem('sharkchase.v1',JSON.stringify(s))}")
    pg.reload();pg.wait_for_timeout(700)
    check('an event with no cut for the age group: NO SHARK YET at the wall',pg.text_content('#v-home a.al[data-ev="1000 Free"] .al-gap')=='NO SHARK YET' and pg.locator('#v-home a.al[data-ev="1000 Free"] .al-shark').count()==0,pg.text_content('#v-home a.al[data-ev="1000 Free"]'))
    pg.goto(URL+'#add');pg.wait_for_timeout(300)
    pg.fill('#a-date','2026-11-30');pg.select_option('#a-ev','100 Free');pg.fill('#a-time','59.50');pg.fill('#a-meet','Turkey Trot');pg.click('#a-add');pg.wait_for_timeout(300);pg.click('#a-done');pg.wait_for_timeout(600)
    check('the next swim: no STAGE CLEAR again',pg.text_content('#res-h')!='STAGE CLEAR!',pg.text_content('#res-h'))
    pg.click('#res-ok')
    # reduced motion: GOAT lanes still, nothing animates
    rm=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    rm.goto(URL);rm.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1'))")));rm.goto(URL+'#home');rm.reload();rm.wait_for_timeout(800)
    n=rm.evaluate("[...document.querySelectorAll('#v-home .al *')].filter(e=>getComputedStyle(e).animationName!=='none').length")
    check('reduced motion: nothing in the lanes animates',n==0 and rm.locator('#v-home a.al-goat').count()==4,n)
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
