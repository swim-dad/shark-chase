"""Versions and release notes (REL-01–22): the version in Settings and on Sync, the What's new list, the Home notice
(new phones start caught up, existing phones see it, one combined notice after skipped versions, 7 days, ×, See all),
its place in the one-notice order (HOME-28), no big-update page (REL-22: a big entry is a notice too), sync files
carrying the version and refusing a newer format, and the "New version ready" bar."""
import os,sys,json,re,threading,functools,http.server;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(ROOT/'tools'));from csp_hash import rehash   # the changed notes change the script's hash (SEC-08)
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
DIST=ROOT/'dist';page=(DIST/'index.html').read_text(encoding='utf-8')
REAL=json.loads(re.search(r'const NOTES=(\[.*?\]),VER=',page).group(1));TOP=REAL[0]['v']
# a copy of the app with made-up notes: 40 big (opens Goals), 39 normal, 38 silent, 37 normal, 36 normal
FAKE=[{'v':40,'date':'2027-01-10','level':'big','go':'goals','title':'New moves!','pic':'','app':['Set a goal for every event on one screen.','See how many days are left for each goal.']},
      {'v':39,'date':'2027-01-05','level':'normal','go':'','title':'','pic':'','app':['Line from 39.']},
      {'v':38,'date':'2027-01-04','level':'silent','go':'','title':'','pic':'','app':[]},
      {'v':37,'date':'2027-01-02','level':'normal','go':'','title':'','pic':'','app':['Line A from 37.','Line B from 37.','Line C from 37.']},
      {'v':36,'date':'2027-01-01','level':'normal','go':'','title':'','pic':'','app':['Line from 36.']}]
def fake(notes,name):
    f=OUT+f'/{name}.html';open(f,'w',encoding='utf-8').write(rehash(re.sub(r'const NOTES=\[.*?\],VER=',lambda m:'const NOTES='+json.dumps(notes)+',VER=',page,count=1)));return 'file://'+f
seed=json.loads(open(SEED).read());seed['schedule']=[]   # no "How did the meet go?" in front of the card
NK="sharkchase.news"
news=lambda pg:pg.evaluate(f"JSON.parse(localStorage.getItem('{NK}'))")
NT='#par-home .pl-note[data-k=news]'   # the one Home notice, both modes (HOME-28, REL-22)
notes=lambda pg:pg.locator('#par-home .pl-note').count()
ntext=lambda pg:pg.text_content(NT) if pg.locator(NT).count() else ''
def existing(pg,url,newsval=None):  # a phone that already has a swimmer
    pg.goto(url);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(seed))
    pg.evaluate(f"v=>v===null?localStorage.removeItem('{NK}'):localStorage.setItem('{NK}',JSON.stringify(v))",newsval)
    pg.evaluate("localStorage.setItem('sharkchase.goats',JSON.stringify({}))")
    pg.goto(url+'#home');pg.reload();pg.wait_for_timeout(700)

with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))

    # REL-16: a new phone starts caught up, so the sample swimmer shows no What's new
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
    pg.click('#f-sample');pg.wait_for_timeout(900)
    check('new phone: caught up, no notice',pg.locator(NT).count()==0 and news(pg)['seen']==TOP,news(pg))
    # REL-03: version at the bottom of More, the list, the Sync screen
    pg.goto(URL+'#more');pg.wait_for_timeout(500)
    want=f"Version {TOP} · "
    check('More shows the version',pg.text_content('#m-ver').startswith(want),pg.text_content('#m-ver'))
    pg.locator('#m-news').scroll_into_view_if_needed();pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/news_more.png')
    pg.click('#m-news');pg.wait_for_timeout(400)
    check('What\'s new list',pg.evaluate('location.hash')=='#news' and pg.locator('#news-list .nw-ver').count()==sum(e['level']!='silent' for e in REAL))
    check('⚙ stays lit on the list (NAV-08)',pg.get_attribute('#ab-set','aria-current') is not None)
    pg.goto(URL+'#sync');pg.wait_for_timeout(400)
    check('Sync shows this phone\'s version',pg.text_content('#d-ver')==f'This device: Version {TOP}.',pg.text_content('#d-ver'))

    # REL-16: a phone that already had a swimmer before What's new existed sees the current notes, as a notice
    NORM=[{'v':TOP,'date':REAL[0]['date'],'level':'normal','go':'','title':'','pic':'','app':['Card line 1.','Card line 2.']}]
    existing(pg,fake(NORM,'news_fake_top'))
    t=ntext(pg);check('existing phone: notice shows',f'New in Shark Chase (Version {TOP}):' in t and 'Card line 1. Card line 2.' in t,t)
    check('one notice at a time',notes(pg)==1,notes(pg))
    pg.screenshot(path=OUT+'/news_card.png')
    pg.click(NT+' .pl-x');pg.wait_for_timeout(300)
    check('× hides it',pg.locator(NT).count()==0 and news(pg)['seen']==TOP)
    pg.reload();pg.wait_for_timeout(600)
    check('stays hidden after reload',pg.locator(NT).count()==0)

    # REL-10: skipped versions → one combined notice (silent left out, 3 lines at most)
    u=fake(FAKE[1:],'news_fake_normal')
    existing(pg,u,{'seen':36})
    t=ntext(pg);check('combined notice, newest first',t.startswith('New in Shark Chase:') and 'Line from 39. Line A from 37. Line B from 37.' in t and 'Line C' not in t,t)
    check('first shown recorded',news(pg).get('firstFor')==39,news(pg))
    pg.screenshot(path=OUT+'/news_card_combined.png')
    # REL-09: gone 7 days after it was first shown
    pg.evaluate(f"()=>{{const n=JSON.parse(localStorage.getItem('{NK}'));n.first=Date.now()-8*864e5;localStorage.setItem('{NK}',JSON.stringify(n))}}")
    pg.reload();pg.wait_for_timeout(600)
    check('gone after 7 days',pg.locator(NT).count()==0 and news(pg)['seen']==39,news(pg))
    # See all marks it read
    existing(pg,u,{'seen':37})
    pg.click(NT+' .pl-go');pg.wait_for_timeout(400)
    check('See all opens the list and marks it read',pg.evaluate('location.hash')=='#news' and news(pg)['seen']==39)

    # REL-22: no big-update page; a big entry is the same notice, in both modes
    u=fake(FAKE,'news_fake_big')
    existing(pg,u,{'seen':39})
    t=ntext(pg);check('big entry: no page, a notice',pg.is_hidden('#nbig') and 'Set a goal for every event on one screen.' in t,t)
    pg.goto(u+'#more');pg.wait_for_timeout(300);pg.evaluate("setView('parent',true)");pg.goto(u+'#home');pg.wait_for_timeout(500)
    check('plain: the same notice',pg.is_hidden('#nbig') and 'Set a goal for every event' in ntext(pg),ntext(pg))
    pg.evaluate("setView('swimmer',true)")
    c=b.new_page(viewport={'width':1280,'height':860});c.on('pageerror',lambda e:errs.append(str(e)))
    existing(c,fake(FAKE[1:],'news_fake_normal'),{'seen':36});c.screenshot(path=OUT+'/news_card_desktop.png')
    check('computer: notice shows',c.locator(NT).count()==1);c.close()

    # REL-18: sync files carry the version; a newer format is refused; a newer version is reported
    existing(pg,URL,{'seen':TOP})
    pl=pg.evaluate("payload()")
    check('sync file carries format and version',pl['v']==3 and pl['ver']==TOP,(pl['v'],pl.get('ver')))
    pg.goto(URL+'#sync');pg.wait_for_timeout(300)
    r=pg.evaluate("()=>{try{handleIncoming({kind:'sharkchase',v:4,ver:999,from:{id:'dZ',name:'Mom\\'s phone'},rows:[]});return 'merged'}catch(x){return x.message}}")
    check('newer format refused',r=='newer',r)
    msg=pg.evaluate("()=>{handleIncoming({kind:'sharkchase',v:3,ver:999,from:{id:'dZ',name:'Mom\\'s phone'},sent:Date.now(),swimmers:[]});return document.getElementById('s-result').textContent}")
    check('newer version reported',"Mom's phone has a newer Shark Chase (Version 999). Open the app online to update." in msg,msg)
    pg.evaluate("applyAccess()")
    dv=pg.text_content('#d-ver')
    check('Sync screen shows both versions',f"This device: Version {TOP}." in dv and "Mom's phone: Version 999 (newer" in dv,dv)
    pg.locator('#d-ver').scroll_into_view_if_needed();pg.screenshot(path=OUT+'/news_sync.png')
    pg.close()

    # REL-19: "New version ready" when sw.js names a version this copy doesn't know (served over http)
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(DIST))
    class Q(H.func):
        def log_message(self,*a):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(DIST)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{srv.server_port}/'
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,service_workers='block');q=ctx.new_page();q.on('pageerror',lambda e:errs.append(str(e)))
    q.route('**/sw.js',lambda rt:rt.fulfill(body=f"const VERSION='x',APPVER={TOP};",content_type='text/javascript'))
    existing(q,base,{'seen':TOP})
    q.evaluate("checkUpdate(true)");q.wait_for_timeout(500)
    check('same version: no bar',q.is_hidden('#updbar'))
    q.unroute('**/sw.js');q.route('**/sw.js',lambda rt:rt.fulfill(body="const VERSION='x',APPVER=999;",content_type='text/javascript'))
    q.evaluate("document.dispatchEvent(new Event('visibilitychange'))");q.wait_for_timeout(500)
    check('newer version: bar shows when the app comes back',q.is_visible('#updbar') and 'New version ready' in q.text_content('#updbar'))
    q.screenshot(path=OUT+'/news_updbar.png')
    sw=(DIST/'sw.js').read_text()
    check('built sw.js carries the version',f'APPVER={TOP};' in sw or f'APPVER={TOP} ' in sw or f'APPVER={TOP},' in sw,sw[:120])
    ctx.close();srv.shutdown();b.close()
print(errs)
