"""The road to a goal (GOAL-28–30): one step per meet from the PR to the shark, shown in the goal panel by its Ladder | Road
switch (GOAL-29), the meet the cut is for, the benchmark times switch (starts off), and arcade's levels and bosses (GOAL-30)."""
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
    pg=b.new_page(viewport={'width':390,'height':2000},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    setup(pg,'parent')
    # GOAL-29: the goal panel's switch, on Road to start
    check('switch shows, Road on to start',pg.is_visible('#e-gsw') and pg.get_attribute('#e-gswr','aria-pressed')=='true' and pg.text_content('#e-gswr')=='Road · 4 meets',pg.text_content('#e-gswr'))
    check('road in the panel, ladder hidden',pg.is_visible('#e-rd') and pg.is_hidden('#e-ladder'))
    check('title names the cut',pg.text_content('#h-road')=='Road to NY Sectionals',pg.text_content('#h-road'))
    steps=pg.locator('#rd-list .rd-step');n=steps.count()
    check('one step per meet up to the goal date, past meets left out',n==4,n)
    names=[steps.nth(i).locator('.rl').text_content() for i in range(n)]
    check('latest meet on top, goal meet tagged Last chance',names[0].startswith(D(50).strftime('%b ')) and 'League Champs' in names[0] and 'Last chance' in names[0] and 'Holiday Invite' in names[-1] and 'Next up' in names[-1],names)
    best=secs(pg.locator('#rd-list .rung.you .rt').text_content());aims=[secs(steps.nth(i).locator('.rt').text_content()) for i in range(n)]
    shark=pg.evaluate("sharkNow('100 Free').s")
    check('the goal meet aims at the shark',abs(aims[0]-shark)<.006,(aims,shark))
    check('even steps from the PR',all(abs(aims[n-1-k]-(best-(best-shark)*(k+1)/4))<.006 for k in range(4)),(aims,best,shark))
    check('the meet the cut is for, locked',pg.is_visible('#rd-boss') and 'Sectionals' in pg.inner_text('#rd-boss') and 'Make the cut by League Champs' in pg.inner_text('#rd-boss'),pg.inner_text('#rd-boss'))
    check('benchmark switch starts off',not pg.is_checked('#rd-b') and pg.locator('#rd-list .rd-bench').count()==0)
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_plain.png')
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    nb=pg.locator('#rd-list .rd-bench').count()
    ts=[secs(t) for t in pg.locator('#rd-list .rt').all_text_contents()]
    check('switch on: other cuts show',pg.is_checked('#rd-b') and nb>0,nb)
    check('every row in time order, fastest on top',ts==sorted(ts),ts)
    check('cuts already made fold into one line',pg.locator('.rd-made').count()<=1)
    pg.click('#rd-bsw');pg.wait_for_timeout(200);check('switch off again',pg.locator('#rd-list .rd-bench').count()==0)
    # Ladder: the ladder and one Next up line; the device remembers the pick
    pg.click('#e-gswl');pg.wait_for_timeout(200)
    check('Ladder: ladder shows, road hidden',pg.is_visible('#e-ladder') and pg.is_hidden('#e-rd') and pg.get_attribute('#e-gswl','aria-pressed')=='true')
    nx=pg.text_content('#e-rnext')
    check('Ladder ends on the next meet and its time',nx.startswith('Next up Holiday Invite') and abs(secs(pg.text_content('#e-rnext .rt'))-aims[-1])<.006,nx)
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_plain_ladder.png')
    pg.reload();pg.wait_for_timeout(700)
    check('the device remembers Ladder',pg.is_visible('#e-ladder') and pg.is_hidden('#e-rd'))
    pg.click('#e-rnext');pg.wait_for_timeout(200);check('the Next up line opens the road',pg.is_visible('#e-rd'))
    # an old road link opens the event on Road
    pg.click('#e-gswl');pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(600)
    check('#road/ link: the event page on Road',pg.evaluate('location.hash')=='#event/100%20Free' and pg.is_visible('#e-rd'),pg.evaluate('location.hash'))
    # goal date that isn't a meet: one more step after the last meet
    setup(pg,'parent',by=60)
    top=pg.locator('#rd-list .rd-step').first
    check('goal date between meets: a Goal date row on top',pg.locator('#rd-list .rd-step').count()==5 and 'Goal date' in top.inner_text(),pg.inner_text('#rd-list'))
    # no road: no switch, the ladder only
    setup(pg,'parent',extra="s.goals[0].by=''")
    check('no goal date: no switch, ladder only',pg.is_hidden('#e-gsw') and pg.is_visible('#e-ladder') and pg.is_hidden('#e-rd') and pg.locator('#e-rnext').count()==0)
    check('no goal date: a line says how to get a road','Give this goal a date' in (pg.text_content('#e-rdwhy') or ''),pg.locator('#e-rdwhy').count())
    setup(pg,'parent',extra="s.schedule=s.schedule.filter(m=>m.meet==='Sectionals')")
    check('no meets before the date: says to add them',pg.is_hidden('#e-gsw') and 'Add your meets' in (pg.text_content('#e-rdwhy') or ''),pg.locator('#e-rdwhy').count())
    setup(pg,'parent',extra=f"s.goals[0].by='{iso(D(-3))}'")
    check('date passed: no switch',pg.is_hidden('#e-gsw') and pg.is_hidden('#e-rd'))
    # no Sectionals meet on the list: no locked box, the goal meet says Goal date
    setup(pg,'parent',extra="s.schedule=s.schedule.filter(m=>m.meet!=='Sectionals')")
    check('no cut meet: no locked box, Goal date tag',pg.is_hidden('#rd-boss') and 'Goal date' in pg.locator('#rd-list .rd-step').first.inner_text(),pg.inner_text('#rd-list'))
    # arcade (GOAL-30): LADDER | ROAD MAP, levels, the MINI BOSS at the goal meet and the BOSS FIGHT at Sectionals
    setup(pg,'swimmer')
    check('arcade switch reads ROAD MAP',pg.text_content('#e-gswr')=='ROAD MAP' and pg.is_visible('#e-rd'),pg.text_content('#e-gswr'))
    check('BOSS FIGHT: Sectionals, big shark, locked','BOSS FIGHT' in pg.text_content('#rd-boss') and 'Sectionals' in pg.text_content('#rd-boss') and 'LOCKED' in pg.text_content('#rd-boss') and pg.locator('#rd-boss .rd-shark.rd-big').count()==1,pg.text_content('#rd-boss'))
    st=pg.locator('#rd-list .rd-stage')
    check('MINI BOSS: the goal meet, small shark, BEAT the cut',st.count()==1 and 'MINI BOSS' in st.text_content() and 'League Champs' in st.text_content() and st.locator('.rd-shark.rd-small').count()==1 and abs(secs(st.locator('.rt').text_content())-shark)<.006,st.text_content() if st.count() else '')
    hp=pg.locator('.rd-hp i:not(.x)').count()
    check('SHARK HP: full when the goal has no start time',hp==10 and pg.locator('.rd-hp i').count()==10,hp)
    lv=[t for t in pg.locator('#rd-list .rd-lv .rd-bl').all_text_contents()]
    check('levels numbered from the next meet',lv==['LEVEL 3','LEVEL 2','LEVEL 1'],lv)
    check('LEVEL 1 is NEXT, START · YOU at the bottom','NEXT' in pg.text_content('#rd-list .rd-lv.nx') and 'START · YOU' in pg.text_content('#rd-list .rd-start'))
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    pg.screenshot(path=OUT+'/road_arcade.png',full_page=True)
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_arcade_panel.png')
    pg.click('#e-gswl');pg.wait_for_timeout(150);pg.click('#e-rnext');pg.wait_for_timeout(150)
    check('Next up line: focus moves to the Road button',pg.evaluate("document.activeElement.id")=='e-gswr',pg.evaluate("document.activeElement.id"))
    # half the gap cut since the goal was set: half the HP
    setup(pg,'swimmer',extra="const b=1e9;s.goals[0].start='1:10.00'")
    hp=pg.locator('.rd-hp i:not(.x)').count();check('SHARK HP drains with progress',1<=hp<10,hp)
    # the goal meet is the next meet: arcade's Ladder line calls it the MINI BOSS
    setup(pg,'swimmer',by=5);pg.click('#e-gswl');pg.wait_for_timeout(150)
    check('goal meet next: Ladder line says MINI BOSS','MINI BOSS' in pg.text_content('#e-rnext') and 'BEAT' in pg.text_content('#e-rnext'),pg.text_content('#e-rnext'));pg.click('#e-gswr')
    # no Sectionals meet: the goal meet is the BOSS FIGHT itself
    setup(pg,'swimmer',extra="s.schedule=s.schedule.filter(m=>m.meet!=='Sectionals')")
    st=pg.locator('#rd-list .rd-stage')
    check('no cut meet: the goal meet is the BOSS FIGHT, big shark',pg.is_hidden('#rd-boss') and 'BOSS FIGHT' in st.text_content() and st.locator('.rd-big').count()==1,st.text_content())
    pg.click('#e-gswl');pg.wait_for_timeout(200)
    check('arcade Ladder: LEVEL 1 line','LEVEL 1' in pg.text_content('#e-rnext') and 'TARGET' in pg.text_content('#e-rnext'),pg.text_content('#e-rnext'))
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_arcade_ladder.png');pg.click('#e-gswr')
    # computer width
    pg.set_viewport_size({'width':1280,'height':900});setup(pg,'swimmer');pg.screenshot(path=OUT+'/road_arcade_computer.png')
    check('computer: the switch shows',pg.is_visible('#e-gsw'))
    setup(pg,'parent');pg.screenshot(path=OUT+'/road_plain_computer.png');check('computer plain: the switch shows',pg.is_visible('#e-gsw'))
    check('no page errors',not errs,errs)
    b.close()
print(bad)
