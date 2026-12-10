"""Sample swimmer: load Nitro from setup, check he shows the range of states (GOAT, beast, shark), the yellow
bar, then erase (with a second tap when you've added races) and set up a real swimmer."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
ST="JSON.parse(localStorage.getItem('sharkchase.v1')||'null')"
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
    check('setup shows the sample box',pg.is_visible('#sample-box'))
    pg.locator('#setup').screenshot(path=OUT+'/sample_setup.png')

    pg.click('#f-sample');pg.wait_for_timeout(800)
    s=pg.evaluate(ST)
    check('sample saved',s and s.get('sample') is True and len(s['rows'])>=50 and len(s['goals'])==7 and len(s['schedule'])==8,s and (s.get('sample'),len(s['rows'])))
    check('main app open on Home',pg.is_visible('#v-home') and pg.evaluate('location.hash')=='#home',pg.evaluate('location.hash'))
    check('yellow bar shown',pg.is_visible('#samplebar'))
    pg.click('#ab-team');pg.wait_for_timeout(150)
    check('Nitro is 13 (age group in the chip menu, TEAM-20)','Nitro' in pg.text_content('#ab-team') and '13-14 boys' in pg.inner_text('#ab-menu [aria-current]'),pg.inner_text('#ab-menu'))
    pg.keyboard.press('Escape')
    check('all race ids are sample ids',all(r['id'].startswith('smp-') for r in s['rows']))
    pg.wait_for_timeout(3500);pg.screenshot(path=OUT+'/sample_home.png')

    # the states the sample is built to show
    def status(ev):
        pg.goto(URL+'#event/'+ev.replace(' ','%20'));pg.wait_for_timeout(500);t=pg.inner_text('#e-status')
        return 'goat' if 'GOAT' in t else 'beast' if t.startswith('Beast mode') else 'shark' if ' behind the ' in t else t
    want={'50 Free':'goat','50 Back':'goat','100 Free':'beast','500 Free':'beast','100 Fly':'beast','200 Free':'shark','100 Breast':'shark','200 IM':'shark','100 Back':'beast'}
    st={e:status(e) for e in want}
    check('GOAT / beast / shark spread',st==want,st)
    labels={e:(pg.goto(URL+'#event/'+e.replace(' ','%20')),pg.wait_for_timeout(400),pg.inner_text('#e-status'))[2] for e in ['100 Fly','200 Free','100 Back','100 Breast']}
    check('sharks: custom cut, Sectionals, own time, default USA B',
      'Club champs cuts' in labels['100 Fly'] and 'NY Sectionals' in labels['200 Free'] and 'Your own time' in labels['100 Back'] and 'USA B' in labels['100 Breast'],labels)
    pg.goto(URL+'#event/100%20Free');pg.wait_for_timeout(900);pg.screenshot(path=OUT+'/sample_event.png')
    pg.goto(URL+'#meets');pg.wait_for_timeout(400)
    check('upcoming meets listed',pg.locator('#mt-list .mt').count()>=6,pg.locator('#mt-list .mt').count())
    pg.goto(URL+'#races');pg.wait_for_timeout(400)
    check('races list filled',pg.locator('.race').count()>=50,pg.locator('.race').count())
    for v in ['home','add','more']:pg.goto(URL+'#'+v);pg.wait_for_timeout(300)

    # reload keeps the sample and the bar
    pg.reload();pg.wait_for_timeout(800);check('bar after reload',pg.is_visible('#samplebar'))

    # add a race of your own, then erase: needs a second tap
    pg.goto(URL+'#add');pg.wait_for_timeout(300)
    pg.fill('#a-date','2026-11-29');pg.select_option('#a-ev','50 Free');pg.fill('#a-time','28.50');pg.fill('#a-meet','Turkey Trot');pg.click('#a-add');pg.wait_for_timeout(300)
    check('bar invites trying things',"Try adding a race" in pg.inner_text('#samplebar'),pg.inner_text('#samplebar'))
    n0=len(pg.evaluate(ST)['rows'])
    pg.click('#sb-reset');pg.wait_for_timeout(200)
    check('reset: first tap warns about your race','removing 1 race you added' in pg.inner_text('#sb-reset') and len(pg.evaluate(ST)['rows'])==n0,pg.inner_text('#sb-reset'))
    pg.click('#sb-reset');pg.wait_for_timeout(600)
    s=pg.evaluate(ST)
    check('reset puts Nitro back',s['sample'] and len(s['rows'])==n0-1 and all(r['id'].startswith('smp-') for r in s['rows']) and len(s['goals'])==7 and len(s['schedule'])==8,(len(s['rows']),len(s['goals']),len(s['schedule'])))
    check('after reset: bar shown, button reset',pg.is_visible('#samplebar') and pg.inner_text('#sb-reset').strip()=='Reset sample',pg.inner_text('#sb-reset'))
    # change a goal-free thing (delete a meet), then reset needs only one tap
    pg.goto(URL+'#meets');pg.wait_for_timeout(300);pg.click('.mt-e[data-id=smp-m3]');pg.click('#mted-del');pg.wait_for_timeout(300)
    pg.click('#sb-reset');pg.wait_for_timeout(600)
    check('one tap resets when no races were added',len(pg.evaluate(ST)['schedule'])==8,len(pg.evaluate(ST)['schedule']))
    pg.goto(URL+'#add');pg.wait_for_timeout(300)
    pg.fill('#a-date','2026-11-29');pg.select_option('#a-ev','50 Free');pg.fill('#a-time','28.50');pg.fill('#a-meet','Turkey Trot');pg.click('#a-add');pg.wait_for_timeout(300)
    pg.click('#sb-erase');pg.wait_for_timeout(200)
    check('first tap warns about your race',pg.evaluate(ST) is not None and 'including 1 race you added' in pg.inner_text('#sb-erase'),pg.inner_text('#sb-erase'))
    pg.click('#sb-erase');pg.wait_for_timeout(400)
    check('erased',pg.evaluate(ST) is None)
    check('back on setup with the note',pg.is_visible('#setup') and pg.is_visible('#s-erased') and pg.is_hidden('#main'))
    check('form is blank',pg.input_value('#f-name')=='' and pg.input_value('#f-birth')=='',(pg.input_value('#f-name'),pg.input_value('#f-birth')))
    check('sample box offered again',pg.is_visible('#sample-box'))
    pg.screenshot(path=OUT+'/sample_erased.png')

    # set up a real swimmer: no bar, no sample box behind Edit setup
    pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]');pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');pg.wait_for_timeout(400)
    s=pg.evaluate(ST);check('real swimmer saved without the sample flag',s and s['profile']['name']=='Sam' and not s.get('sample'),s and s.get('sample'))
    pg.click('#r-add');pg.wait_for_timeout(300);check('no yellow bar for a real swimmer',pg.is_hidden('#samplebar'))
    pg.goto(URL+'#team');pg.wait_for_timeout(300);pg.click('#m-edit');pg.wait_for_timeout(300)
    check('no sample box when a swimmer exists',pg.is_hidden('#sample-box'))
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
