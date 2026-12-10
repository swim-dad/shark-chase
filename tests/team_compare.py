"""Grown-up Team compares swimmers (TEAM-07, TEAM-08, TEAM-09): swimmer view shows only the switcher; grown-up view
adds All events (one row per swimmer, closest to their own goal first) and one event (best, goal, to go, by), with a
Fastest toggle; plain words only; a row opens that swimmer; side by side on a computer. Made-up swimmers only."""
import os,sys,json,datetime;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
seed=json.loads(open(SEED).read());seed['profile']['name']='Sam';seed['sid']='sA';seed['goals']=[]
seed['schedule']=[]
MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
def day(n):d=datetime.date.today()-datetime.timedelta(days=n);return f'{MN[d.month-1]} {d.day}, {d.year}'
def row(i,ev,t,n,meet):return{'id':f'x{i}','date':day(n),'event':ev,'meet':meet,'type':'Club','time':t,'note':''}
def doc(sid,name,birth,sex,rows,goals):
    return{'v':1,'sid':sid,'profile':{'name':name,'birth':birth,'sex':sex,'state':'ny','customCuts':None,'course':'SCY','target':'B','sharks':[],'beastPct':3,'u':1},
           'rows':rows,'goals':goals,'dismissed':[],'tomb':{},'lastBackup':None,'dirty':0}
alex=doc('sB','Alex','2014-03','girls',[row(1,'50 Free','29.10',60,'Fall Classic'),row(2,'50 Free','28.50',20,'Turkey Meet'),row(3,'100 Free','1:04.20',20,'Turkey Meet')],
         [{'id':'g1','event':'50 Free','shark':'time','sharkLabel':'Your own time','target':'28.40','by':'2027-02-14','start':'','focus':'','beast':'bear','beastPct':3,'created':1}])
max_=doc('sC','Max','2009-06','boys',[row(4,'50 Free','23.90',30,'Fall Classic'),row(5,'100 Back','1:05.00',30,'Fall Classic')],
         [{'id':'g2','event':'100 Back','shark':'time','sharkLabel':'Your own time','target':'1:00.00','by':'','start':'','focus':'','beast':'bear','beastPct':3,'created':1}])
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
def secs(t):
    if ':' in t:m,s=t.split(':');return int(m)*60+float(s)
    return float(t)
GAME=('shark','beast','GOAT','Grizzly','Orca')
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
    pg.goto(URL)
    pg.evaluate("""([s,o])=>{localStorage.setItem('sharkchase.v1',s);localStorage.setItem('sharkchase.others',o);
      localStorage.setItem('sharkchase.team',JSON.stringify({order:['sA','sB','sC'],col:{sA:0,sB:1,sC:2},next:3}));
      localStorage.setItem('sharkchase.device',JSON.stringify({id:'d1',name:'Coach',access:'full',view:'swimmer',parIntro:2,peers:{}}))}""",
      [json.dumps(seed),json.dumps({'sB':alex,'sC':max_})])
    pg.goto(URL+'#team');pg.reload();pg.wait_for_timeout(900)

    # TEAM-09: swimmer view shows the switcher only
    check('swimmer view: switcher, no compare',pg.is_visible('#tm-list') and pg.is_hidden('#tm-cmp'))

    # grown-up view: All events
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));d.view='parent';localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    pg.reload();pg.wait_for_timeout(900)
    check('grown-up view: compare shows',pg.is_visible('#tm-cmp'))
    check('starts on All events',pg.eval_on_selector('#tm-ev','e=>e.value')=='')
    names=pg.eval_on_selector_all('#tm-tab tbody tr','rs=>rs.map(r=>r.querySelector("th .tc-n>span").firstChild.textContent.trim())')
    check('one row per swimmer',sorted(names)==['Alex','Max','Sam'],names)
    check('closest to own goal first: Alex (0.10 to go) before Max (5.00)',names.index('Alex')<names.index('Max'),names)
    txt=pg.inner_text('#tm-cmp')
    check('Alex: 1 goal set, closest 50 Free 0.10 to go','50 Free\n0.10 to go' in pg.inner_text('#tm-tab tbody tr[data-sid=sB]'),pg.inner_text('#tm-tab tbody tr[data-sid=sB]'))
    check('last meet shown',"Turkey Meet" in pg.inner_text('#tm-tab tbody tr[data-sid=sB]'))
    check('Fastest toggle hidden on All events',pg.is_hidden('#tm-cmp .tm-sort'))
    check('plain words (VIEW-43)',not any(w.lower() in txt.lower() for w in GAME),txt)
    pg.screenshot(path=f'{OUT}/team_compare_all.png',full_page=True)

    # one event: 50 Free, then Fastest
    opts=pg.eval_on_selector_all('#tm-ev option','os=>os.map(o=>o.textContent)')
    check('events from every swimmer in the picker','100 Back' in opts and '50 Free' in opts,opts)
    pg.select_option('#tm-ev','50 Free');pg.wait_for_timeout(200)
    rows=pg.eval_on_selector_all('#tm-tab tbody tr','rs=>rs.map(r=>[r.dataset.sid,r.querySelectorAll("td")[0].innerText.split("\\n")[0]])')
    check('everyone who swam 50 Free',sorted(r[0] for r in rows)==['sA','sB','sC'],rows)
    check('Fastest toggle shows',pg.is_visible('#tm-cmp .tm-sort'))
    check('goal column says where it comes from','Own time' in pg.inner_text('#tm-tab tbody tr[data-sid=sB]'))
    check('to go in seconds and %','0.10' in pg.inner_text('#tm-tab tbody tr[data-sid=sB]') and '%' in pg.inner_text('#tm-tab tbody tr[data-sid=sB]'))
    pg.screenshot(path=f'{OUT}/team_compare_event.png',full_page=True)
    pg.click('#tm-cmp [data-sort=fast]');pg.wait_for_timeout(200)
    t=[secs(x) for x in pg.eval_on_selector_all('#tm-tab tbody tr','rs=>rs.map(r=>r.querySelectorAll("td")[0].innerText.split("\\n")[0])')]
    check('Fastest orders by best time',t==sorted(t) and len(t)==3,t)
    check('Fastest is pressed',pg.get_attribute('#tm-cmp [data-sort=fast]','aria-pressed')=='true')
    pg.select_option('#tm-ev','100 Back');pg.wait_for_timeout(200)
    n=pg.eval_on_selector_all('#tm-tab tbody tr','rs=>rs.length')
    sam_back=any(r['event']=='100 Back' for r in seed['rows'])
    check('only swimmers who swam it',n==(2 if sam_back else 1),n)
    if not sam_back:check('says who hasn’t swum it',"hasn’t swum it" in pg.inner_text('#tm-cmp'))

    # a row opens that swimmer's event page
    pg.click('#tm-tab tbody tr[data-sid=sC]');pg.wait_for_timeout(500)
    check('row opens Max on 100 Back',pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).sid")=='sC' and 'event/100%20Back' in pg.url,pg.url)

    # computer: list and table side by side
    pg.set_viewport_size({'width':1280,'height':900});pg.goto(URL+'#team');pg.wait_for_timeout(500)
    l=pg.eval_on_selector('.tm-l','e=>e.getBoundingClientRect().toJSON()');c=pg.eval_on_selector('#tm-cmp','e=>e.getBoundingClientRect().toJSON()')
    check('computer: side by side',c['left']>=l['right']-1 and abs(c['top']-l['top'])<60,(l,c))
    pg.screenshot(path=f'{OUT}/team_compare_desk.png')

    # one swimmer on the phone: no compare
    pg.evaluate("()=>localStorage.removeItem('sharkchase.others')");pg.reload();pg.wait_for_timeout(700)
    check('one swimmer: no compare',pg.is_hidden('#tm-cmp'))
    b.close()
print('errors',errs+bad)
