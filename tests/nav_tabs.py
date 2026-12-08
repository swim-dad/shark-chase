"""New tabs (NAV-07, NAV-06, TEAM-17, TEAM-20): Home · Goals · Add times · Meets · Swimmers on every phone, one swimmer or
three; Results sits inside Meets (Coming up | Results); ⚙ opens Settings (a sidebar link on a computer); the name chip
opens a short switch menu; Swimmers holds the list, Compare (grown-up view), the open swimmer's details and the Shark
times table. Made-up swimmers only (the sample team and Sam)."""
import os,sys,json,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
NOW=int(time.time()*1000)
SAM={'v':1,'sid':'sA','profile':{'name':'Sam','birth':'2012-04','sex':'boys','state':'ny','customCuts':None,'course':'SCY','target':'B','sharks':[],'beastPct':3,'u':NOW},
     'rows':[{'id':'r1','date':'Nov 1, 2026','event':'100 Free','meet':'Fall Classic','type':'Club','time':'59.20','note':''}],'goals':[],'dismissed':[],'tomb':{},'lastBackup':NOW,'dirty':0,'schedule':[]}
TABS="[...document.querySelectorAll('.tabbar a')].filter(a=>a.offsetParent).map(a=>a.textContent.trim())"
CUR="[...document.querySelectorAll('.tabbar a[aria-current=page]')].find(a=>a.offsetParent)?.getAttribute('href')||null"
def sample(pg):
    pg.goto(URL);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(300)
    pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300);pg.click('#f-sample');pg.wait_for_timeout(1300)
    if pg.is_visible('#nb-later'):pg.click('#nb-later')
    pg.evaluate("document.getElementById('toast').hidden=true")
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    # one swimmer: the same five tabs, Swimmers shows them and invites a second
    pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.evaluate("""s=>{localStorage.clear();localStorage.setItem('sharkchase.v1',s);localStorage.setItem('sharkchase.device',JSON.stringify({id:'d1',name:'',access:'full',view:'swimmer'}))}""",json.dumps(SAM))
    pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(600);pg.evaluate('newsDone()');pg.reload();pg.wait_for_timeout(600)
    one=pg.evaluate(TABS)
    check('one swimmer: Home · Goals · Add times · Meets · Swimmers',one==['Home','Goals','Add times','Meets','Swimmers'],one)
    check('one swimmer: the chip (TEAM-20) and ⚙ in the bar',pg.is_visible('#ab-team') and 'Sam' in pg.inner_text('#ab-team') and pg.is_visible('#ab-set'))
    pg.click('.tabbar a[href="#team"]');pg.wait_for_timeout(300)
    check('Swimmers: Sam, details, cuts, add',pg.locator('.tm-row').count()==1 and 'Sam' in pg.inner_text('#m-facts') and pg.is_visible('#m-std') and pg.is_visible('#tm-open') and pg.inner_text('#h-team')=='Swimmers')
    check('Edit button names the swimmer',pg.inner_text('#m-edit')=="Edit Sam's details")
    pg.close()
    for w,h in ((390,844),(1280,860)):
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w==390 else 1);pg.on('pageerror',lambda e:errs.append(str(e)));sample(pg)
        tabs=pg.evaluate(TABS)
        if w==390:check('three swimmers: the same tabs',tabs==['Home','Goals','Add times','Meets','Swimmers'],tabs)
        else:check('computer: sidebar adds Settings',tabs==['Add times','Home','Goals','Meets','Swimmers','Settings'] or tabs==['Home','Goals','Add times','Meets','Swimmers','Settings'],tabs)
        # Goals tab
        pg.click('.tabbar a[href="#goals"]');pg.wait_for_timeout(400)
        check(f'{w}: Goals tab opens Your goals',pg.evaluate("location.hash")=='#goals' and pg.evaluate(CUR)=='#goals' and pg.is_visible('#v-goals'))
        # Meets: Coming up | Results
        pg.click('.tabbar a[href="#meets"]');pg.wait_for_timeout(400)
        check(f'{w}: Meets opens on Coming up',pg.locator('#v-meets .mr-seg a[aria-selected=true]').inner_text()=='Coming up')
        pg.click('#v-meets .mr-seg a[href="#races"]');pg.wait_for_timeout(400)
        check(f'{w}: Results inside Meets, Meets tab still lit',pg.evaluate("location.hash")=='#races' and pg.evaluate(CUR)=='#meets' and pg.locator('#v-races .mr-seg a[aria-selected=true]').inner_text()=='Results' and pg.locator('#r-list .race').count()>10)
        if w==390:pg.screenshot(path=OUT+'/nav_results_390.png')
        pg.click('#v-races .mr-seg a[href="#meets"]');pg.wait_for_timeout(300)
        check(f'{w}: back to Coming up',pg.evaluate("location.hash")=='#meets')
        # Settings
        if w==390:pg.click('#ab-set')
        else:check('computer: ⚙ hidden, Settings link instead',pg.is_hidden('#ab-set'));pg.click('.tabbar a[href="#more"]')
        pg.wait_for_timeout(400)
        check(f'{w}: Settings: view, sync, backup, about; no swimmer panel',pg.evaluate("location.hash")=='#more' and pg.inner_text('#h-more')=='Settings' and pg.is_visible('#m-view') and pg.is_visible('#m-export') and pg.is_visible('#m-about') and pg.locator('#v-more #m-facts').count()==0)
        if w==390:check('⚙ lit on Settings, no tab lit',pg.get_attribute('#ab-set','aria-current') is not None and pg.evaluate(CUR) is None)
        else:check('computer: Settings link lit',pg.evaluate(CUR)=='#more')
        # chip menu
        pg.goto(URL+'#home');pg.wait_for_timeout(400);pg.evaluate("document.getElementById('toast').hidden=true")
        pg.click('#ab-team');pg.wait_for_timeout(300)
        names=pg.locator('#ab-menu [data-sid]').all_inner_texts()
        check(f'{w}: chip menu lists the team, Nitro ticked',[n.split('\n')[0].strip()[1:].strip() if False else n for n in names] and len(names)==3 and '✓' in pg.locator('#ab-menu [aria-current]').inner_text())
        mb=pg.locator('#ab-menu').bounding_box()
        check(f'{w}: menu on screen',mb['x']>=0 and mb['x']+mb['width']<=w and mb['y']>0,mb)
        pg.screenshot(path=OUT+f'/nav_menu_{w}.png')
        pg.keyboard.press('Escape');pg.wait_for_timeout(200)
        check(f'{w}: Escape closes the menu',pg.is_hidden('#ab-menu') and pg.get_attribute('#ab-team','aria-expanded')=='false')
        pg.click('#ab-team');pg.mouse.click(w//2,h-200);pg.wait_for_timeout(200)
        check(f'{w}: tapping outside closes it',pg.is_hidden('#ab-menu'))
        # Swimmers in grown-up view: list, Compare, details, cuts
        pg.click('#sb-view');pg.wait_for_timeout(500);pg.goto(URL+'#team');pg.wait_for_timeout(500);pg.evaluate("document.getElementById('toast').hidden=true")
        check(f'{w}: Swimmers (grown-up): list, Compare, details, cuts',pg.locator('.tm-row').count()==3 and pg.is_visible('#tm-cmp') and pg.is_visible('#m-facts') and pg.is_visible('#m-std'))
        check(f'{w}: Compare above the details',pg.locator('#tm-cmp').bounding_box()['y']<pg.locator('#m-swpanel').bounding_box()['y'])
        pg.screenshot(path=OUT+f'/nav_swimmers_{w}.png',full_page=(w==390))
        pg.goto(URL+'#home');pg.wait_for_timeout(400);pg.screenshot(path=OUT+f'/nav_home_{w}.png')
        pg.close()
    # NAV-07: "Add times" stays on one line inside its tab, even on a 320px phone; the screen's heading matches;
    # the sidebar's Settings gear draws its spokes (they were hidden by a leftover fill rule, so it showed as a dot)
    FIT="""()=>{const a=[...document.querySelectorAll('.tabbar a[href="#add"]')].find(x=>x.offsetParent);const r=document.createRange();r.selectNodeContents(a.lastChild);
      const b=a.getBoundingClientRect(),t=r.getBoundingClientRect();return {lines:r.getClientRects().length,fits:t.left>=b.left-.5&&t.right<=b.right+.5}}"""
    for w,h in ((320,640),(390,844),(1280,860)):
        pg=b.new_page(viewport={'width':w,'height':h});pg.on('pageerror',lambda e:errs.append(str(e)));sample(pg)
        pg.goto(URL+'#add');pg.wait_for_timeout(400);f=pg.evaluate(FIT)
        check(f'{w}: "Add times" fits on one line',f['lines']==1 and f['fits'],f)
        check(f'{w}: Add screen titled "Add times"',pg.inner_text('#h-add')=='Add times')
        if w==1280:
            st=pg.evaluate("""getComputedStyle(document.querySelector('.tabbar a[href="#more"] svg path')).stroke""")
            check('computer: Settings gear spokes are drawn',st not in ('none',''),st)
            pg.screenshot(path=OUT+'/nav_add_times_1280.png')
        elif w==390:pg.screenshot(path=OUT+'/nav_add_times_390.png')
        pg.close()
    b.close()
check('no page errors',not errs,errs)
print(bad)
