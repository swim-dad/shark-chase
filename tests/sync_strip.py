"""Sync out of the phone's app bar (SYNC-33–26) on a phone with several swimmers (the sample team, made up):
Home's strip has an × that hides it until the next open (SYNC-34), sends straight away even before the Sync screen was ever opened, ticks only the devices it names,
and leaves alone a device silent for 60 days; the Settings card lists each device."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
DEVK="JSON.parse(localStorage.getItem('sharkchase.device'))"
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(500)
    pg.click('#f-sample');pg.wait_for_timeout(900);pg.evaluate("()=>{try{newsDone()}catch(e){}}")
    # two devices that have sent files here, both behind; a third last heard from 90 days ago
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));d.name="Nitro's phone";const t=Date.now();
      d.peers={m:{name:"Mom's phone",got:1,mergedAt:t-2*864e5,ack:t-5000},f:{name:"Dad's phone",got:1,mergedAt:t-3*864e5,ack:t-5000},o:{name:'Old iPad',got:1,mergedAt:t-90*864e5,ack:t-5000}};
      localStorage.setItem('sharkchase.device',JSON.stringify(d))}""")
    pg.goto(URL+'#add');pg.reload();pg.wait_for_timeout(800)
    pg.fill('#a-date','2026-12-06');pg.select_option('#a-ev','50 Free');pg.fill('#a-time','28.50');pg.fill('#a-meet','Turkey Trot');pg.click('#a-add');pg.wait_for_timeout(300)
    pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(900)   # fresh page: the Sync screen was never drawn
    t=pg.text_content('#home-sync')
    check('strip names the two devices, not the old iPad',"Mom's phone and Dad's phone are missing 1 swim" in t and 'Old iPad' not in t,t)
    check('several swimmers: Sync button in the bar with the dot (SYNC-33)',pg.is_visible('#ab-sync') and pg.is_visible('#ab-dot') and pg.evaluate("document.body.classList.contains('multi')"))
    pg.screenshot(path=OUT+'/sync_strip_home.png')
    # SYNC-34: × hides it for now; Home redrawn keeps it hidden, the next open shows it again
    pg.click('#home-sync-x');pg.wait_for_timeout(200)
    check('× hides the strip',pg.is_hidden('#home-sync'))
    pg.goto(URL+'#more');pg.wait_for_timeout(300);pg.goto(URL+'#home');pg.wait_for_timeout(400)
    check('still hidden after moving between tabs',pg.is_hidden('#home-sync'))
    pg.reload();pg.wait_for_timeout(900)
    check('back on the next open',pg.is_visible('#home-sync'))
    pg.set_viewport_size({'width':1280,'height':860});pg.wait_for_timeout(300);pg.screenshot(path=OUT+'/sync_strip_home_computer.png')
    pg.set_viewport_size({'width':390,'height':844})
    # only Mom ends up behind → the strip names only her, and Send ticks only her
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));d.peers.f.ack=Date.now()+1e6;localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    pg.reload();pg.wait_for_timeout(900)
    pg.click('#home-sync-btn');pg.wait_for_timeout(200)
    check('the strip asks how to send (SYNC-31)',pg.is_visible('#sx-qr') and pg.is_visible('#sx-file') and "To Mom's phone." in pg.text_content('#sx-sub'),pg.text_content('#sx-sub'))
    pg.screenshot(path=OUT+'/sync_strip_sheet.png')
    with pg.expect_download() as d:pg.click('#sx-file')
    f=json.loads(open(d.value.path()).read())
    check('Send from the strip works before Sync was ever opened, with every swimmer',len(f.get('swimmers',[]))==3,[s['profile']['name'] for s in f.get('swimmers',[])])
    pg.wait_for_timeout(300);dv=pg.evaluate(DEVK);now=pg.evaluate('Date.now()')
    check('only Mom is marked as sent',dv['peers']['m'].get('sentAt',0)>now-60000 and not dv['peers']['o'].get('sentAt'),{k:v.get('sentAt') for k,v in dv['peers'].items()})
    check('strip and dot gone',pg.is_hidden('#home-sync') and pg.is_hidden('#ab-dot'))
    # Settings: each device and its state
    pg.goto(URL+'#more');pg.wait_for_timeout(400);ph=pg.inner_text('#m-sph')
    check('Settings card lists the devices',"Mom's phone" in ph and "Dad's phone" in ph and 'has your changes' in ph,ph)
    pg.screenshot(path=OUT+'/sync_strip_settings.png')
    # computer: Sync stays in the top bar, the strip is a rounded bar
    pg.set_viewport_size({'width':1280,'height':860});pg.goto(URL+'#home');pg.wait_for_timeout(500)
    check('computer: Sync in the top bar',pg.is_visible('#ab-sync'))
    print(errs);print(bad)
