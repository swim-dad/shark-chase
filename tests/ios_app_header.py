"""iPhone Home Screen app (navigator.standalone): iOS 26 blurs a strip just under the status bar, so the app bar and
the setup bar push their title lower there. In Safari and on a computer nothing moves."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
def top(pg,sel):return pg.evaluate('s=>document.querySelector(s).getBoundingClientRect().top',sel)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[];res={}
    for mode in ('safari','app'):
        ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        if mode=='app':ctx.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
        res[mode,'setup']=top(pg,'.setbar h1');pg.screenshot(path=f'{OUT}/ios_{mode}_setup.png',clip={'x':0,'y':0,'width':390,'height':260})
        pg.click('#f-sample');pg.wait_for_timeout(3500)
        res[mode,'home']=top(pg,'.ab-name')
        main=pg.evaluate("parseFloat(getComputedStyle(document.getElementById('main')).paddingTop)")
        bar=pg.evaluate("document.querySelector('.appbar').offsetHeight")
        check(f'{mode}: page starts under the app bar',abs(main-bar)<1,(main,bar))
        pg.screenshot(path=f'{OUT}/ios_{mode}_home.png',clip={'x':0,'y':0,'width':390,'height':260})
        ctx.close()
    print(res)
    # the pixel title (NAV-10) is small and centered in the bar, so its top sits about 24px down in Safari
    check('Safari: title near the top as before',res['safari','home']<28 and res['safari','setup']<24,res)
    check('Home Screen app: title about 20px lower than Safari',15<=res['app','home']-res['safari','home']<=25,res)
    check('Home Screen app: app bar title clear of the top strip',res['app','home']>=28,res)
    check('Home Screen app: setup title clear of the top strip',res['app','setup']>=32,res)
    b.close()
print(errs+bad)
