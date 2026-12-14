"""Large text (LOOK-28): the text follows the phone's text size, at most 2×; pixel-font labels, the title and arcade numbers
grow at most 1.4×, other big numbers 1.25×. Chromium can't report an iPhone text size, so the test forces a scale with
setTextScale(). It checks the scales, walks the main screens of both views at 2× on a phone and a computer for overlap and
sideways overflow (the layout audit's check), and saves screenshots lt_*.png to look at. The whole layout audit also runs at 2×."""
import os,sys,re,json,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
AUDIT=re.search(r'JS=r"""(.*?)"""',open(TESTS/'layout_audit.py').read(),re.S).group(1)
ROOT="()=>{const r=document.documentElement,c=getComputedStyle(r);return [parseFloat(c.fontSize),+c.getPropertyValue('--art'),+c.getPropertyValue('--big')]}"
SEEDJS="""localStorage.setItem('sharkchase.v1',JSON.stringify({v:1,profile:{name:'Sam',birth:'2012-04',sex:'boys',state:'ny',customCuts:null,course:'SCY',target:'B',beastPct:3},rows:[],goals:[],schedule:[]}))"""
def walk(pg,view,tag):
    pg.goto(URL);pg.evaluate(SEEDJS);pg.goto(URL+'#more');pg.wait_for_timeout(300);pg.set_input_files('#m-import',ROWS);pg.wait_for_timeout(300)
    pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(500)
    if pg.evaluate('document.body.dataset.view')!=view:pg.click('#ab-view');pg.wait_for_timeout(300)
    check(f'{tag}: {view} view is on',pg.evaluate('document.body.dataset.view')==view)
    # LOOK-29: the chip shows just the initial, and the letter still fits inside its circle
    tav=pg.evaluate("(()=>{const t=document.querySelector('#ab-team .tav'),c=getComputedStyle(t);return [t.getBoundingClientRect().width,parseFloat(c.fontSize),getComputedStyle(document.querySelector('#ab-team span')).display]})()")
    # with one swimmer the chip is hidden (TEAM-22); when it shows, it's the initial in a circle
    check(f'{tag} {view}: name chip is hidden, or the initial in a circle that fits it',tav[2]=='none' and (tav[0]==0 and pg.is_hidden('#ab-team') or tav[0]>=tav[1]*1.5),tav)
    for name,hash in [('home','#home'),('event','#event/200%20IM'),('add','#add'),('meets','#meets'),('races','#races'),('more','#more')]:
        pg.goto(URL+hash);pg.reload();pg.wait_for_timeout(500);pg.evaluate("document.getElementById('toast').hidden=true")
        r=pg.evaluate(AUDIT);check(f'{tag} {view} {name}: no overlap or overflow at 2x',not r,json.dumps(r))
        pg.screenshot(path=f'{OUT}/lt_{tag}_{view}_{name}.png')
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME)
    pg=b.new_page(viewport={'width':390,'height':844});pg.goto(URL);pg.wait_for_timeout(300)
    check('normal size: 16px, art and numbers 1×',pg.evaluate(ROOT)==[16,1,1],pg.evaluate(ROOT))
    check('normal size: the base is pinned to 16px',pg.evaluate("document.documentElement.style.fontSize")=='16px')
    for s,want in [(1.12,[17.92,1.12,1.12]),(1.35,[21.6,1.35,1.25]),(2,[32,1.4,1.25]),(3.1,[32,1.4,1.25]),(0.82,[16,1,1])]:
        pg.evaluate(f'setTextScale({s})');got=[round(x,2) for x in pg.evaluate(ROOT)]
        check(f'scale {s} → {want}',got==want,got)
    pg.evaluate('setTextScale(0)');check('back to the phone setting: 16px in Chromium',pg.evaluate(ROOT)==[16,1,1],pg.evaluate(ROOT))
    pg.close()
    for w,h,tag in [(390,844,'phone'),(1280,900,'computer')]:
        for view in ['swimmer','parent']:
            ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
            ctx.add_init_script("addEventListener('DOMContentLoaded',()=>setTextScale(2))")
            pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            walk(pg,view,tag);check(f'{tag} {view}: no page errors',not errs,errs);ctx.close()
env=dict(os.environ,TEXT_SCALE='2')
out=subprocess.run([sys.executable,str(TESTS/'layout_audit.py'),'390','360'],env=env,capture_output=True,text=True).stdout.strip().splitlines()
lines=[l for l in out if l.startswith('==')]
check('layout audit at 2× (390, 360px)',len(lines)==2 and all('clean' in l for l in lines),'\n'.join(out[-4:]))
print(bad)
