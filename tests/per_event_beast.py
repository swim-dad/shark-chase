import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
import json
seed=open(SEED).read()
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",seed)
    pg.goto(URL+'#event/100%20Free');pg.reload();pg.wait_for_timeout(700)
    print('setup has picker:',pg.locator('#setup .avcard').count(),'| sheet cards:',pg.locator('#gs .avcard').count())
    print('100 Free default:',pg.input_value('#f-avatar'),'| hint:',pg.inner_text('#av-hint'))
    pg.goto(URL+'#event/200%20IM');pg.wait_for_timeout(600);print('200 IM default:',pg.input_value('#f-avatar'),'| hint:',pg.inner_text('#av-hint'))
    pg.goto(URL+'#event/100%20Free');pg.wait_for_timeout(600)
    pg.click('.gm-pick');pg.wait_for_timeout(300)
    pg.click('#e-more summary');pg.wait_for_timeout(100)  # beast settings live under the sheet's More options (GOAL-10)
    pg.screenshot(path=OUT+'/pb_planner.png')
    pg.click('#gs .avcard[data-av=orca]');pg.wait_for_timeout(300);print('page:',pg.inner_text('#av-h'),'|',pg.inner_text('#av-choose'),'| back:',pg.inner_text('#av-back'))
    pg.click('#av-choose');pg.wait_for_timeout(700);print('picked:',pg.input_value('#f-avatar'))
    pg.wait_for_timeout(100)
    pg.click('#e-gsave');pg.wait_for_timeout(500)
    g=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).goals");print('goal:',[(x['event'],x['target'],x['by'],x.get('dev'),x.get('beast')) for x in g])
    print('goal panel:',pg.inner_text('#e-gmeta').replace(chr(10),' | '))
    pg.evaluate("document.getElementById('e-goalbox').scrollIntoView()");pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/pb_goal.png')
    # Home chase lanes: which beast per lane (events in beast mode)
    pg.goto(URL+'#home');pg.wait_for_timeout(400);pg.click('#h-vchase');pg.wait_for_timeout(800)
    lanes=pg.evaluate("[...document.querySelectorAll('#home-pool .plane')].map(l=>[l.dataset.ev,!!l.querySelector('.bswap'),l.querySelector('.gtv svg')?.innerHTML.includes('oeyeglow')?'orca':(l.querySelector('.bswap')?'bear':'')])")
    print('lanes:',[x for x in lanes if x[1]])
    pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));s.goals.push({id:'gx',event:'50 Free',target:'28.00',by:'abc123xyz',start:'28.82',created:'2026-12-01'});localStorage.setItem('sharkchase.v1',JSON.stringify(s))}")
    pg.reload();pg.wait_for_timeout(500);print('repaired:',[(x['event'],x['by']) for x in pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).goals")])
    # reduced motion: still lanes, every beast shown the whole time (nothing inside a still lane animates;
    # the swap animation used to hide the beast 4 seconds in every 7)
    rm=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    rm.goto(URL);rm.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",seed);rm.goto(URL+'#home');rm.reload();rm.wait_for_timeout(600);rm.click('#h-vchase');rm.wait_for_timeout(600)
    st=rm.evaluate("""[...document.querySelectorAll('#home-pool .ppack.still .gtv')].map(g=>[getComputedStyle(g).opacity,[g,...g.querySelectorAll('*')].filter(e=>getComputedStyle(e).animationName!=='none').length])""")
    print('reduced motion lanes:',st)
    if not st or any(o!='1' or n for o,n in st):errs.append('reduced motion: a beast lane animates or is hidden')
    # LOOK-16: the beast-mode aura is a glow plus drawn lines; the slow wisp filter (noise, displacement, dilation) must not come back
    html=(ROOT/'dist'/'index.html').read_text()
    for slow in('feTurbulence','feDisplacementMap','feMorphology'):
        if slow in html:errs.append(f'slow SVG filter step in the page: {slow} (LOOK-16)')
    print(errs)
