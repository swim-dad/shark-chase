"""Strengths' scouting report (STR-01–06): the profile, its headline and tagline, five stat bars, the report lines,
the numbers folded under "All the numbers", the Rookie, and grown-up view's plain "At a glance" with no shark words."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
FIX=str(TESTS/'fixtures'/'sample_rows.json')   # the made-up rows, always (the exact words below are theirs)
SAM="""localStorage.setItem('sharkchase.v1',JSON.stringify({v:1,profile:{name:'Sam',birth:'2012-04',sex:'boys',state:'ny',customCuts:null,course:'SCY',target:'B',beastPct:3},rows:ROWS,goals:[],schedule:[]}))"""
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME)
    for w,h,tag in [(390,844,'phone'),(1280,900,'desk')]:
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1);pg=ctx.new_page();pg.clock.set_fixed_time('2026-12-08T12:00:00');   # the fixture's swims end Nov 2026; the words below depend on 'the last 12 months'
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(URL);pg.evaluate(SAM.replace('ROWS','[]'))
        pg.goto(URL+'#more');pg.wait_for_timeout(300);pg.set_input_files('#m-import',FIX);pg.wait_for_timeout(300)
        pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(400);pg.evaluate("typeof newsDone==='function'&&newsDone()")
        pg.click('#h-vstr');pg.wait_for_timeout(300)
        sc=pg.locator('#home-str .scout')
        check(f'{tag}: report on top of Strengths',sc.count()==1 and pg.evaluate("document.querySelector('#home-str').firstElementChild.classList.contains('scout')"))
        check(f'{tag}: Apex with two GOATs (STR-02)',pg.locator('.sc-kind').text_content()=='Scouting report · Apex',pg.locator('.sc-kind').text_content())
        hd=pg.locator('.sc-h').text_content()
        check(f'{tag}: headline',hd=="You're an apex freestyle sprinter on a big climb.",hd)
        check(f'{tag}: tagline',pg.locator('.sc-tag').text_content()=='Two sharks beaten. Top of the food chain now.')
        labels=[t.strip() for t in pg.locator('.sc-stat > span:first-child').all_text_contents()]
        check(f'{tag}: five stat bars (STR-03)',labels==['Sprint speed','Endurance','Momentum','Range','Hot streak'],labels)
        check(f'{tag}: sprint speed full',pg.locator('.sc-stat').first.locator('i.on').count()==5)
        ks=pg.locator('.sc-k').all_text_contents()
        check(f'{tag}: report lines (STR-04)',ks==['Superpower','Secret weapon','Biggest climb','Next frontier','Shark to hunt'],ks)
        check(f'{tag}: superpower',pg.locator('.sc-row').first.locator('b').text_content()=='50 and 100 Free')
        check(f'{tag}: shark to hunt links its event',pg.locator('a.sc-row').last.get_attribute('href')=='#event/200%20Free')
        check(f'{tag}: swims like a Grizzly (STR-05)','Swims like a Grizzly' in pg.locator('.sc-foot').text_content())
        check(f'{tag}: numbers folded (STR-01)',not pg.is_visible('#home-str .str-more .panel'))
        pg.locator('.scout').screenshot(path=OUT+f'/scout_{tag}.png')
        pg.click('.str-more summary');pg.wait_for_timeout(200)
        check(f'{tag}: All the numbers opens',pg.is_visible('#home-str .str-more .panel'))
        pg.click('#h-vcards');pg.wait_for_timeout(100);pg.click('#h-vstr');pg.wait_for_timeout(200)
        check(f'{tag}: stays open after a redraw',pg.is_visible('#home-str .str-more .panel'))
        if tag=='phone':
            pg.screenshot(path=OUT+'/scout_phone_full.png',full_page=True)
            # grown-up view: plain words only (VIEW-20, STR-06)
            pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device')||'{}');d.view='parent';localStorage.setItem('sharkchase.device',JSON.stringify(d))}");pg.reload();pg.wait_for_timeout(500)
            pg.click('#ph-str summary');pg.wait_for_timeout(300)
            check('parent: no report card',pg.locator('#ph-str .scout').count()==0)
            gl=pg.locator('#ph-str .sc-par').text_content()
            check('parent: At a glance',gl.startswith('At a glance') and 'Strongest: freestyle sprints (2 goals made)' in gl and 'Room to grow: butterfly' in gl,gl)
            check('parent: no shark, beast or GOAT words',not any(x in gl.lower() for x in ['shark','beast','goat','apex']),gl)
            check('parent: numbers open',pg.is_visible('#ph-str .panel:not(.sc-par)'))
            # a new swimmer with a few swims is the Rookie
            rows=json.load(open(FIX))['rows'][:4]
            pg.evaluate("localStorage.removeItem('sharkchase.device')");pg.evaluate(SAM.replace('ROWS',json.dumps(rows)));pg.reload();pg.wait_for_timeout(500)
            pg.evaluate("typeof newsDone==='function'&&newsDone()");pg.click('#h-vstr');pg.wait_for_timeout(300)
            if pg.locator('.sc-kind').count():
                check('rookie: profile',pg.locator('.sc-kind').text_content()=='Scouting report · The Rookie',pg.locator('.sc-kind').text_content())
                check('rookie: headline',pg.locator('.sc-h').text_content()=="You're a rookie just getting started.",pg.locator('.sc-h').text_content())
            else:check('rookie: report shows',False,pg.inner_text('#home-str'))
        check(f'{tag}: no page errors',not errs,errs)
        ctx.close()
    b.close()
print(bad)
