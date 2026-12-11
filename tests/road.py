"""The road to a goal (GOAL-27, GOAL-28): one step per meet from the PR to the shark, the event page's link to it,
the event switch, the meet the cut is for, and the benchmark times switch (starts off)."""
import os,sys,datetime as dt;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
seed=open(SEED).read();bad=[]
def check(label,ok,got=''):
    print(('ok   ' if ok else 'FAIL ')+label+('' if ok else f'  -> {got!r}'));ok or bad.append(label)
D=lambda n:dt.date.today()+dt.timedelta(days=n)
txt=lambda d:d.strftime('%b ')+str(d.day)+d.strftime(', %Y')
iso=lambda d:d.isoformat()
MEETS=[('Holiday Invite',5),('Winter Classic',20),('County Dual',35),('League Champs',50),('Sectionals',70)]
def edit(pg,js):pg.evaluate("js=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));(new Function('s',js))(s);localStorage.setItem('sharkchase.v1',JSON.stringify(s))}",js)
secs=lambda t:(int(t.split(':')[0])*60+float(t.split(':')[1])) if ':' in t else float(t)
def setup(pg,view,by=50,extra=''):
    pg.goto(URL);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",seed)
    pg.evaluate(f"localStorage.setItem('sharkchase.device',JSON.stringify({{id:'d1',name:'Test',access:'full',view:'{view}'}}))")
    sched=','.join(f"{{id:'m{i}',date:'{txt(D(n))}',start:'',meet:'{m}',type:'',where:'',home:false,url:''}}" for i,(m,n) in enumerate(MEETS))
    edit(pg,f"s.schedule=[{sched},{{id:'old',date:'{txt(D(-10))}',meet:'Old Meet'}}];s.goals=[{{id:'g1',event:'100 Free',shark:'sect',sharkLabel:'NY Sectionals',target:'',by:'{iso(D(by))}',start:'',created:new Date().toISOString()}}];"+extra)
    pg.goto(URL+'#event/100%20Free');pg.reload();pg.wait_for_timeout(900);pg.evaluate("newsDone()")
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    setup(pg,'parent')
    # the event page links to the road (GOAL-27)
    check('event page: See the road link',pg.is_visible('#e-road') and pg.text_content('#e-road')=='See the road ›',pg.locator('#e-road').count())
    pg.click('#e-road');pg.wait_for_timeout(500)
    check('road route',pg.evaluate('location.hash')=='#road/100%20Free' and pg.is_visible('#v-road'),pg.evaluate('location.hash'))
    check('title names the cut',pg.text_content('#h-road')=='Road to NY Sectionals',pg.text_content('#h-road'))
    check('the Goals tab stays lit',pg.locator('.tabbar a[aria-current=page]').first.get_attribute('data-v')=='home')
    steps=pg.locator('#rd-list .rd-step');n=steps.count()
    check('one step per meet up to the goal date, past meets left out',n==4,n)
    names=[steps.nth(i).locator('.rl').text_content() for i in range(n)]
    check('latest meet on top, goal meet tagged Last chance',names[0].startswith(D(50).strftime('%b ')) and 'League Champs' in names[0] and 'Last chance' in names[0] and 'Holiday Invite' in names[-1] and 'Next up' in names[-1],names)
    best=secs(pg.locator('#rd-list .rung.you .rt').text_content());aims=[secs(steps.nth(i).locator('.rt').text_content()) for i in range(n)]
    shark=pg.evaluate("sharkNow('100 Free').s")
    check('the goal meet aims at the shark',abs(aims[0]-shark)<.006,(aims,shark))
    check('even steps from the PR',all(abs(aims[n-1-k]-(best-(best-shark)*(k+1)/4))<.006 for k in range(4)),(aims,best,shark))
    check('the meet the cut is for, locked',pg.is_visible('#rd-boss') and 'Sectionals' in pg.inner_text('#rd-boss') and 'Make the cut by League Champs' in pg.inner_text('#rd-boss'),pg.inner_text('#rd-boss'))
    # benchmarks: off to start (GOAL-28)
    check('benchmark switch starts off',not pg.is_checked('#rd-b') and pg.locator('#rd-list .rd-bench').count()==0)
    pg.screenshot(path=OUT+'/road_plain.png',full_page=True)
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    nb=pg.locator('#rd-list .rd-bench').count()
    ts=[secs(t) for t in pg.locator('#rd-list .rt').all_text_contents()]
    check('switch on: other cuts show',pg.is_checked('#rd-b') and nb>0,nb)
    check('every row in time order, fastest on top',ts==sorted(ts),ts)
    check('cuts already made fold into one line',pg.locator('.rd-made').count()<=1)
    pg.screenshot(path=OUT+'/road_plain_bench.png',full_page=True)
    pg.click('#rd-bsw');pg.wait_for_timeout(200);check('switch off again',pg.locator('#rd-list .rd-bench').count()==0)
    check('one road: no event switch',pg.is_hidden('#rd-sw'))
    # a second event with a road: the switch moves between them
    setup(pg,'parent',extra=f"s.goals.push({{id:'g2',event:'50 Free',shark:'sect',sharkLabel:'NY Sectionals',target:'',by:'{iso(D(35))}',start:'',created:new Date().toISOString()}})")
    pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(500)
    check('two roads: event switch shows',pg.is_visible('#rd-sw') and pg.text_content('#rd-ev')=='100 Free')
    pg.click('#rd-prev');pg.wait_for_timeout(400)
    check('switch to the 50 Free',pg.text_content('#rd-ev')=='50 Free' and pg.evaluate('location.hash')=='#road/50%20Free',pg.text_content('#rd-ev'))
    check('50 Free: goal date on County Dual, 3 steps',pg.locator('#rd-list .rd-step').count()==3,pg.locator('#rd-list .rd-step').count())
    # goal date that isn't a meet: one more step after the last meet
    setup(pg,'parent',by=60);pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(500)
    top=pg.locator('#rd-list .rd-step').first
    check('goal date between meets: a Goal date row on top',pg.locator('#rd-list .rd-step').count()==5 and 'Goal date' in top.inner_text(),pg.inner_text('#rd-list'))
    # no road: no date
    setup(pg,'parent',extra="s.goals[0].by=''")
    check('no goal date: no link',pg.locator('#e-road').count()==0)
    pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(400)
    check('no road: says how to get one, nothing else shows',pg.is_visible('#v-road') and 'date on one of your meets' in pg.text_content('#rd-sub') and all(pg.is_hidden(x) for x in ['#rd-list','#rd-sw','#rd-bsw','#rd-boss']),pg.text_content('#rd-sub'))
    setup(pg,'parent',extra=f"s.goals[0].by='{iso(D(-3))}'");pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(400)
    check('date passed: says so',pg.text_content('#rd-sub').startswith('The goal date passed.'),pg.text_content('#rd-sub'))
    setup(pg,'parent',extra="s.goals[0].event='200 Fly';s.rows=s.rows.filter(r=>r.event!=='200 Fly')");pg.goto(URL+'#road/200%20Fly');pg.wait_for_timeout(400)
    check('no time in the event: says to add one',pg.text_content('#rd-sub')=='Add a time in the 200 Fly, and the road starts from it.',pg.text_content('#rd-sub'))
    # no Sectionals meet on the list: no locked box, the goal meet says Goal date
    setup(pg,'parent',extra="s.schedule=s.schedule.filter(m=>m.meet!=='Sectionals')");pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(400)
    check('no cut meet: no locked box, Goal date tag',pg.is_hidden('#rd-boss') and 'Goal date' in pg.locator('#rd-list .rd-step').first.inner_text(),pg.inner_text('#rd-list'))
    # arcade: the same screen in the arcade look
    setup(pg,'swimmer')
    check('arcade link reads Road map',pg.text_content('#e-road')=='Road map ▶',pg.locator('#e-road').count())
    pg.click('#e-road');pg.wait_for_timeout(500);pg.click('#rd-bsw');pg.wait_for_timeout(200)
    pg.screenshot(path=OUT+'/road_arcade.png',full_page=True)
    # computer width
    pg.set_viewport_size({'width':1280,'height':900});pg.wait_for_timeout(400);pg.screenshot(path=OUT+'/road_arcade_computer.png')
    setup(pg,'parent');pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(500);pg.screenshot(path=OUT+'/road_plain_computer.png')
    check('no page errors',not errs,errs)
    b.close()
print(bad)
