"""Versions and release notes (REL-01–19): the version in More and on Sync, the What's new list, the Home card
(new phones start caught up, existing phones see it, one combined card after skipped versions, 7 days, ×),
its place in the one-notice order (HOME-21), the big-update page with Try it / Later / Let's go, sync files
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
NOTES_IDS=['home-news','home-sync','home-bk','home-chk','home-bday']
shown=lambda pg:pg.evaluate("ids=>ids.filter(i=>!document.getElementById(i).hidden)",NOTES_IDS)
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
    check('new phone: caught up, no card',pg.is_hidden('#home-news') and news(pg)['seen']==TOP,news(pg))
    # REL-03: version at the bottom of More, the list, the Sync screen
    pg.goto(URL+'#more');pg.wait_for_timeout(500)
    want=f"Version {TOP} · "
    check('More shows the version',pg.text_content('#m-ver').startswith(want),pg.text_content('#m-ver'))
    pg.locator('#m-news').scroll_into_view_if_needed();pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/news_more.png')
    pg.click('#m-news');pg.wait_for_timeout(400)
    check('What\'s new list',pg.evaluate('location.hash')=='#news' and pg.locator('#news-list .nw-ver').count()==sum(e['level']!='silent' for e in REAL))
    check('More tab stays selected on the list',pg.get_attribute('.tabbar a[data-v=more]','aria-current')=='page')
    pg.goto(URL+'#sync');pg.wait_for_timeout(400)
    check('Sync shows this phone\'s version',pg.text_content('#d-ver')==f'This phone: Version {TOP}.',pg.text_content('#d-ver'))

    # REL-16: a phone that already had a swimmer before What's new existed sees the current notes
    if REAL[0]['level']=='big':   # the real top entry is a big update: its page opens instead of the card (REL-11)
        existing(pg,URL)
        check('existing phone: big page for the real top entry',pg.is_visible('#nbig') and pg.text_content('#nb-h')==REAL[0]['title'],pg.text_content('#nb-h'))
        pg.click('#nb-later' if pg.is_visible('#nb-later') else '#nb-go');pg.wait_for_timeout(300)
    # the card itself, with the real version number but a normal entry (the real top entry may be big or silent)
    NORM=[{'v':TOP,'date':REAL[0]['date'],'level':'normal','go':'','title':'','pic':'','app':['Card line 1.','Card line 2.']}]
    existing(pg,fake(NORM,'news_fake_top'))
    check('existing phone: card shows',pg.is_visible('#home-news') and pg.text_content('#nw-h')==f'New in Version {TOP}',pg.text_content('#nw-h'))
    check('card lines from the changelog',pg.locator('#nw-l li').count()==len(NORM[0]['app']))
    check('one notice at a time',len(shown(pg))==1,shown(pg))
    pg.screenshot(path=OUT+'/news_card.png')
    pg.click('#nw-x');pg.wait_for_timeout(300)
    check('× hides it',pg.is_hidden('#home-news') and news(pg)['seen']==TOP)
    pg.reload();pg.wait_for_timeout(600)
    check('stays hidden after reload',pg.is_hidden('#home-news'))

    # REL-10: skipped versions → one combined card (silent left out, at most 4 lines)
    u=fake(FAKE[1:],'news_fake_normal')
    existing(pg,u,{'seen':36})
    check('combined card',pg.is_visible('#home-news') and pg.text_content('#nw-h')=="What's new since you last looked",pg.text_content('#nw-h'))
    li=pg.locator('#nw-l li').all_inner_texts()
    check('combined lines: newest first, 4 at most',li==['Line from 39.','Line A from 37.','Line B from 37.','Line C from 37.'],li)
    check('first shown recorded',news(pg).get('firstFor')==39,news(pg))
    pg.screenshot(path=OUT+'/news_card_combined.png')
    # REL-09: gone 7 days after it was first shown
    pg.evaluate(f"()=>{{const n=JSON.parse(localStorage.getItem('{NK}'));n.first=Date.now()-8*864e5;localStorage.setItem('{NK}',JSON.stringify(n))}}")
    pg.reload();pg.wait_for_timeout(600)
    check('gone after 7 days',pg.is_hidden('#home-news') and news(pg)['seen']==39,news(pg))
    # See all marks it read
    existing(pg,u,{'seen':37})
    pg.click('#home-news .nw-all');pg.wait_for_timeout(400)
    check('See all opens the list and marks it read',pg.evaluate('location.hash')=='#news' and news(pg)['seen']==39)

    # HOME-21 / REL-20: a new GOAT is a hero slide (HOME-16), so the What's new card no longer waits for it
    pg.goto(u);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(seed));pg.evaluate(f"localStorage.setItem('{NK}',JSON.stringify({{seen:36}}))")
    pg.evaluate("localStorage.removeItem('sharkchase.goats')");pg.goto(u+'#home');pg.reload();pg.wait_for_timeout(700)
    if 'GOAT' in (pg.text_content('#hero-stk') or ''):
        check('GOAT in the hero, What\'s new card shows too',shown(pg)==['home-news'],shown(pg))
    else:print('(no new GOAT in this data: check skipped)')

    # REL-11/12: big update page, once, Try it opens the named screen
    u=fake(FAKE,'news_fake_big')
    existing(pg,u,{'seen':39})
    check('big page opens',pg.is_visible('#nbig') and pg.text_content('#nb-h')=='New moves!',pg.text_content('#nb-h'))
    check('Try it and Later',pg.text_content('#nb-go')=='Try it' and pg.is_visible('#nb-later'))
    check('no Home card under it',pg.is_hidden('#home-news'))
    pg.wait_for_timeout(700);pg.screenshot(path=OUT+'/news_big.png')
    pg.click('#nb-go');pg.wait_for_timeout(500)
    check('Try it opens Goals',pg.evaluate('location.hash')=='#goals' and pg.is_hidden('#nbig') and news(pg)['seen']==40,news(pg))
    pg.goto(u+'#home');pg.reload();pg.wait_for_timeout(600)
    check('big page only once',pg.is_hidden('#nbig') and pg.is_hidden('#home-news'))
    existing(pg,u,{'seen':39});pg.click('#nb-later');pg.wait_for_timeout(300)
    check('Later closes to Home',pg.is_hidden('#nbig') and pg.evaluate('location.hash')=='#home' and news(pg)['seen']==40)
    # no screen named → Let's go; a screen a view-only phone can't use → Let's go
    nogo=[dict(FAKE[0],go='')]+FAKE[1:];u2=fake(nogo,'news_fake_nogo')
    existing(pg,u2,{'seen':39})
    check('Let\'s go without a screen',pg.text_content('#nb-go')=="Let's go" and pg.is_hidden('#nb-later'))
    pg.click('#nb-go');pg.wait_for_timeout(300);check('Let\'s go closes',pg.is_hidden('#nbig') and pg.evaluate('location.hash')=='#home')
    addgo=[dict(FAKE[0],go='add')]+FAKE[1:];u3=fake(addgo,'news_fake_add')
    pg.goto(u3);pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));d.access='view';localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    existing(pg,u3,{'seen':39})
    check('view-only phone: no Try it into Add',pg.text_content('#nb-go')=="Let's go",pg.text_content('#nb-go'))
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));d.access='full';localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    # REL-17: not during the launch screen or setup
    existing(pg,u,{'seen':39});pg.click('#nb-later')
    c=b.new_page(viewport={'width':1280,'height':860});c.on('pageerror',lambda e:errs.append(str(e)))
    existing(c,u,{'seen':39});c.wait_for_timeout(700);c.screenshot(path=OUT+'/news_big_desktop.png')
    check('computer: big page fits',c.evaluate("()=>{const r=document.querySelector('.nb-body').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.width<=600}"))
    c.click('#nb-later');c.wait_for_timeout(300)
    existing(c,fake(FAKE[1:],'news_fake_normal'),{'seen':36});c.screenshot(path=OUT+'/news_card_desktop.png');c.close()
    pg.goto(u);pg.evaluate("localStorage.clear()");pg.goto(u);pg.wait_for_timeout(500)
    check('launch screen: no big page',pg.is_visible('#launch') and pg.is_hidden('#nbig'))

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
    check('Sync screen shows both versions',f"This phone: Version {TOP}." in dv and "Mom's phone: Version 999 (newer" in dv,dv)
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
