"""The one road (GOAL-31–36, GOAL-28): every event's goal panel shows the road, no Ladder | Road switch. Its meets are the
ones the swimmer swims the event at (MEETS-15); a goal meet that needs a cut (MEETS-16) puts the cut deadline below it as the
MINI BOSS, the goal meet on top as the BOSS FIGHT (locked until the cut is made); no cut, no MINI BOSS. No goal date yet:
the meets with no times under one card. The goal sheet holds the ladder and needs a goal meet or date (GOAL-32)."""
import os,sys,datetime as dt;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
seed=open(SEED).read();bad=[]
def check(label,ok,got=''):
    print(('ok   ' if ok else 'FAIL ')+label+('' if ok else f'  -> {got!r}'));ok or bad.append(label)
D=lambda n:dt.date.today()+dt.timedelta(days=n)
txt=lambda d:d.strftime('%b ')+str(d.day)+d.strftime(', %Y')
iso=lambda d:d.isoformat()
# m0..m4; Sectionals needs the Sectionals cut by League Champs (m3). Not swimming the 100 Free at County Dual (MEETS-15).
MEETS=[('Holiday Invite',5,''),('Winter Classic',20,''),('County Dual',35,",evs:{sw1:['200 Free']}"),('League Champs',50,''),('Sectionals',70,",cut:'sect',cutBy:'m3'")]
def edit(pg,js):pg.evaluate("js=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));(new Function('s',js))(s);localStorage.setItem('sharkchase.v1',JSON.stringify(s))}",js)
secs=lambda t:(int(t.split(':')[0])*60+float(t.split(':')[1])) if ':' in t else float(t)
GOAL="s.goals=[{id:'g1',event:'100 Free',shark:'sect',sharkLabel:'NY Sectionals',target:'',by:'%s',mid:'m4',start:'',created:new Date().toISOString()}];"%iso(D(70))
def setup(pg,view,extra='',goal=GOAL):
    pg.goto(URL);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",seed)
    pg.evaluate(f"localStorage.setItem('sharkchase.device',JSON.stringify({{id:'d1',name:'Test',access:'full',view:'{view}'}}))")
    sched=','.join(f"{{id:'m{i}',date:'{txt(D(n))}',start:'',meet:'{m}',type:'',where:'',home:false,url:''{x}}}" for i,(m,n,x) in enumerate(MEETS))
    edit(pg,f"s.sid='sw1';s.profile.state='ny';s.schedule=[{sched},{{id:'old',date:'{txt(D(-10))}',meet:'Old Meet'}}];"+goal+extra)
    pg.goto(URL+'#event/100%20Free');pg.reload();pg.wait_for_timeout(900);pg.evaluate("newsDone()")
rows=lambda pg:pg.locator('#rd-list > *')
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':2000},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    setup(pg,'parent')
    shark=pg.evaluate("sharkNow('100 Free').s");best=secs(pg.text_content('#e-best b'))
    # GOAL-31: one road, no switch
    check('no Ladder | Road switch, no ladder on the page',pg.locator('#e-gsw').count()==0 and pg.locator('#e-ladder').count()==0)
    check('the road shows, titled after the goal meet',pg.is_visible('#e-rd') and pg.text_content('#h-road')=='Road to Sectionals',pg.text_content('#h-road'))
    r=rows(pg);n=r.count();t=[r.nth(i).inner_text() for i in range(n)]
    check('the goal meet on top, locked until the cut',r.first.get_attribute('class')=='rd-boss' and 'Sectionals' in t[0] and 'Make the cut by League Champs to swim here' in t[0],t[:1])
    check('the cut deadline next, tagged Make the cut, aiming at the cut','League Champs' in t[1] and 'Make the cut' in t[1] and abs(secs(r.nth(1).locator('.rt').text_content())-shark)<.006,t[1:2])
    steps=pg.locator('#rd-list .rd-step');aims=[secs(x) for x in steps.locator('.rt').all_text_contents()]
    names=steps.locator('.rl').all_text_contents()
    check('only meets the swimmer swims the 100 Free at (no County Dual), past meets left out',steps.count()==3 and not any('County' in x for x in names) and not any('Old' in x for x in names),names)
    check('Next up on the next meet','Holiday Invite' in names[-1] and 'Next up' in names[-1],names)
    check('even steps from the PR to the cut',all(abs(aims[2-k]-(best-(best-shark)*(k+1)/3))<.006 for k in range(3)),(aims,best,shark))
    check('Change goal under the road',pg.is_visible('#e-chg') and pg.text_content('#e-chg')=='Change goal')
    check('benchmark switch starts off',not pg.is_checked('#rd-b') and pg.locator('#rd-list .rd-bench').count()==0)
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_plain.png')
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    ts=[secs(x) for x in pg.locator('#rd-list .rung .rt').all_text_contents()]
    check('benchmarks on: other cuts, every row in time order',pg.locator('#rd-list .rd-bench').count()>0 and ts==sorted(ts),ts)
    pg.click('#rd-bsw');pg.wait_for_timeout(200)
    # the sheet (GOAL-32): the ladder, a goal meet or date needed, the cut line, a slower goal becomes the cut
    pg.click('#e-chg');pg.wait_for_timeout(250)
    check('Change goal opens the sheet with the ladder',pg.is_visible('#gs') and pg.locator('#gs-ladder .rung[data-gk]').count()>0)
    check('the sheet starts on the goal meet, with its cut line',pg.get_attribute('#e-dates [data-mid=m4]','aria-pressed')=='true' and 'needs a cut to get in' in pg.text_content('#gs-cut') and 'League Champs' in pg.text_content('#gs-cut'),pg.text_content('#gs-cut'))
    dates=pg.locator('#e-dates .chip').all_text_contents()
    check('goal meets: this event\'s upcoming meets, the cut meet marked, Pick a date',not any('County' in x for x in dates) and any(x.endswith('· cut') and 'Sectionals' in x for x in dates) and dates[-1]=='Pick a date',dates)
    slow=pg.evaluate("sharkOpts('100 Free').filter(o=>o.s>sharkTime('100 Free','sect').s+.01).map(o=>o.key)")
    if slow:
        if pg.locator('#gs-ladder [data-all="1"]').count():pg.click('#gs-ladder [data-all="1"]');pg.wait_for_timeout(150)
        pg.click(f'#gs-ladder [data-gk="{slow[0]}"]');pg.wait_for_timeout(200)
        check('a goal slower than the cut switches to the cut','so that\'s the goal' in pg.text_content('#gs-cut') and pg.get_attribute('#gs-ladder [data-gk=sect]','aria-pressed')=='true',pg.text_content('#gs-cut'))
    pg.locator('#gs').screenshot(path=OUT+'/road_sheet.png')
    pg.click('#e-dates .chip >> text=Pick a date');pg.wait_for_timeout(150)
    check('Pick a date shows the date box',pg.is_visible('#e-by') and pg.is_hidden('#gs-cut'))
    if slow:check('away from the cut meet, the pick before the switch comes back',pg.get_attribute(f'#gs-ladder [data-gk="{slow[0]}"]','aria-pressed')=='true')
    pg.click('#e-gsave');pg.wait_for_timeout(150)
    check('Save waits for a goal meet or date',pg.is_visible('#gs') and 'goal meet or a date' in pg.text_content('#e-gs'),pg.text_content('#e-gs'))
    pg.click('#gs-ladder [data-gk=sect]');pg.click('#e-dates [data-mid=m3]');pg.wait_for_timeout(150);pg.click('#e-gsave');pg.wait_for_timeout(400)
    g=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).goals.find(g=>g.event==='100 Free')")
    check('saved on the meet: mid and its date',g['mid']=='m3' and g['by']==iso(D(50)),g)
    # League Champs needs no cut: no MINI BOSS, the goal meet holds the goal
    t=rows(pg).first.inner_text()
    check('no cut: the goal meet on top, tagged Goal meet',pg.text_content('#h-road')=='Road to League Champs' and 'Goal meet' in t and pg.locator('#rd-list .rd-boss').count()==0,t)
    # GOAL-35: the goal follows its meet
    edit(pg,f"s.schedule.find(m=>m.id==='m3').date='{txt(D(55))}'");pg.reload();pg.wait_for_timeout(700)
    check('moving the meet moves the goal date',pg.evaluate("gBy(JSON.parse(localStorage.getItem('sharkchase.v1')).goals.find(g=>g.event==='100 Free'))")==iso(D(55)),pg.evaluate("gBy(JSON.parse(localStorage.getItem('sharkchase.v1')).goals.find(g=>g.event==='100 Free'))"))
    edit(pg,"s.schedule=s.schedule.filter(m=>m.id!=='m3')");pg.reload();pg.wait_for_timeout(700)
    check('a deleted meet leaves the goal on its date',pg.evaluate("gBy(JSON.parse(localStorage.getItem('sharkchase.v1')).goals.find(g=>g.event==='100 Free'))")==iso(D(50)) and 'Goal date' in rows(pg).first.inner_text(),pg.evaluate("gBy(JSON.parse(localStorage.getItem('sharkchase.v1')).goals.find(g=>g.event==='100 Free'))"))
    # a goal saved before (no mid) on the Sectionals cut, dated League Champs: Sectionals is still the boss (GOAL-35)
    setup(pg,'parent',goal=GOAL.replace(",mid:'m4'",'').replace(iso(D(70)),iso(D(50))))
    check('older goal: the later cut meet is the boss','Sectionals' in rows(pg).first.inner_text() and 'Make the cut' in rows(pg).nth(1).inner_text(),rows(pg).first.inner_text())
    pg.click('#e-chg');pg.wait_for_timeout(300)
    check('older goal: the sheet opens on that meet, so saving keeps it',pg.get_attribute('#e-dates [data-mid=m4]','aria-pressed')=='true',pg.locator('#e-dates .chip[aria-pressed=true]').all_text_contents())
    pg.click('#gs [value=cancel]');pg.wait_for_timeout(150)
    # another meet on the goal meet's day, sorted after it: the goal meet is never also a level
    setup(pg,'parent',goal=GOAL.replace(",mid:'m4'",",mid:'m3'").replace(iso(D(70)),iso(D(50))),extra=f"s.schedule.push({{id:'m5',date:'{txt(D(50))}',meet:'Zeta Diving'}});")
    names=pg.locator('#rd-list .rl').all_text_contents()
    check('same-day meet: League Champs once',sum('League Champs' in x for x in names)==1,names)
    # a goal faster than the cut (GOAL-33): the goal time on the goal meet, the cut below it, meets between step from cut to goal
    fast=pg.evaluate("sharkOpts('100 Free').filter(o=>o.s<sharkTime('100 Free','sect').s-.01).sort((a,b)=>b.s-a.s).map(o=>o.key)[0]")
    if fast:
        MEETS.append(('Last Dual',60,''))
        setup(pg,'parent',goal=GOAL.replace("shark:'sect'",f"shark:'{fast}'"))
        t=[rows(pg).nth(i).inner_text() for i in range(4)]
        check('faster goal: goal meet has the goal, then a level from the cut, then the cut',('Goal meet' in t[0] and 'Make the cut by League Champs' in t[0] and 'Last Dual' in t[1] and 'Aim for' in t[1] and 'Cut' in t[2] and 'Make the cut' in t[2]),t)
        MEETS.pop()
    # GOAL-36: no goal date yet, and the default shark
    setup(pg,'parent',extra="s.goals[0].by='';delete s.goals[0].mid")
    check('undated goal: one card asks for a meet or date','Your goal:' in pg.text_content('.rd-q') and pg.is_visible('#e-rdq') and pg.is_hidden('#e-chg'),pg.text_content('.rd-q'))
    check('undated goal: the meets show with no times',pg.locator('#rd-list .rd-step').count()==4 and set(pg.locator('#rd-list .rd-step .rt').all_text_contents())=={'–'},pg.locator('#rd-list .rd-step .rt').all_text_contents())
    setup(pg,'parent',goal='s.goals=[];')
    caught=pg.evaluate("statusOf('100 Free',{s:%s}).k==='goat'"%best)
    check('default shark: Your starting shark (or the GOAT card when it\'s caught)',('Your starting shark' in pg.text_content('.rd-q') and pg.text_content('#e-gmeta').strip()=='') if not caught else (pg.locator('.rd-q').count()==0 and pg.is_visible('#e-gmeta .gm-pick')),pg.text_content('#rd-list'))
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_plain_nodate.png')
    pg.click('#e-rdq' if not caught else '#e-gmeta .gm-pick');pg.wait_for_timeout(250);check('its button opens the sheet',pg.is_visible('#gs'));pg.keyboard.press('Escape')
    # GOAL-34: missed dates
    setup(pg,'parent',goal=GOAL.replace(f"by:'{iso(D(70))}',mid:'m4'",f"by:'{iso(D(-3))}'").replace("shark:'sect'","shark:'time',target:'58.00'").replace("target:'',",''))
    check('the date passed: the card says so','The date passed. Every race still counts. Pick a new goal meet or date.' in pg.text_content('.rd-q'),pg.text_content('#rd-list'))
    setup(pg,'parent',extra="s.schedule.find(m=>m.id==='m4').cutBy='old'")
    check('the cut deadline passed','The cut deadline passed.' in pg.text_content('.rd-q'),pg.text_content('#rd-list'))
    # GOAL-34: cut made (own cuts slower than the PR): GOAT, MINI BOSS cleared, YOU'RE IN, the next shark keeps the meet
    CLUB="s.profile.sharks=[{id:'x',label:'Club',cuts:{'100 Free':'9:00.00'}}];s.schedule.find(m=>m.id==='m4').cut='c:x';s.goals[0].shark='c:x';s.goals[0].sharkLabel='Club';"
    setup(pg,'swimmer',extra=CLUB)
    st=pg.locator('#rd-list .rd-stage')
    check('cut made: MINI BOSS CLEAR, BOSS YOU\'RE IN',st.count()==2 and 'YOU’RE IN' in st.first.text_content() and 'CLEAR' in st.nth(1).text_content(),st.all_text_contents())
    check('the next shark keeps the meet',pg.get_attribute('#e-gmeta .gm-pick','data-mid')=='m4')
    # arcade (GOAL-33)
    setup(pg,'swimmer')
    st=pg.locator('#rd-list .rd-stage')
    check('BOSS FIGHT on top: the goal meet, big shark, locked','BOSS FIGHT' in st.first.text_content() and 'SECTIONALS' in st.first.text_content() and 'LOCKED' in st.first.text_content() and st.first.locator('.rd-big').count()==1,st.first.text_content())
    mb=st.nth(1).text_content()
    check('MINI BOSS: the deadline meet, small shark, LAST CHANCE, BEAT the cut','MINI BOSS' in mb and 'LEAGUE CHAMPS' in mb and 'LAST CHANCE' in mb and st.nth(1).locator('.rd-small').count()==1 and abs(secs(st.nth(1).locator('.rt').text_content())-shark)<.006,mb)
    check('SHARK HP on the MINI BOSS (it holds the shark), full with no start time',st.nth(1).locator('.rd-hp i:not(.x)').count()==10 and st.first.locator('.rd-hp').count()==0)
    lv=pg.locator('#rd-list .rd-lv .rd-bl').all_text_contents()
    check('levels numbered from the next meet',lv==['LEVEL 2','LEVEL 1'],lv)
    check('LEVEL 1 NEXT, START · YOU at the bottom, PICK YOUR SHARK ▶','NEXT' in pg.text_content('#rd-list .rd-lv.nx') and 'START · YOU' in pg.text_content('#rd-list .rd-start') and pg.text_content('#e-chg')=='PICK YOUR SHARK ▶')
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_arcade_panel.png');pg.screenshot(path=OUT+'/road_arcade.png',full_page=True)
    setup(pg,'swimmer',extra="s.goals[0].start='1:10.00'")
    hp=pg.locator('.rd-hp i:not(.x)').count();check('SHARK HP drains with progress',1<=hp<10,hp)
    # no cut: the goal meet is the BOSS FIGHT, no MINI BOSS
    setup(pg,'swimmer',goal=GOAL.replace("mid:'m4'","mid:'m3'").replace(iso(D(70)),iso(D(50))).replace("shark:'sect'","shark:'time',target:'1:00.00'").replace("target:'',",''))
    st=pg.locator('#rd-list .rd-stage')
    check('no cut: one BOSS FIGHT with the HP bar',st.count()==1 and 'BOSS FIGHT' in st.text_content() and 'LEAGUE CHAMPS' in st.text_content() and st.locator('.rd-hp').count()==1,st.all_text_contents())
    setup(pg,'swimmer',extra="s.goals[0].by='';delete s.goals[0].mid")
    check('arcade no date: BOSS ? and --.--','BOSS ?' in pg.text_content('.rd-q') and set(pg.locator('#rd-list .rd-lv .rt').all_text_contents())=={'--.--'},pg.text_content('#rd-list'))
    pg.locator('#e-goalbox').screenshot(path=OUT+'/road_arcade_nodate.png')
    # an old road link opens the event page
    pg.goto(URL+'#road/100%20Free');pg.wait_for_timeout(600)
    check('#road/ link: the event page',pg.evaluate('location.hash')=='#event/100%20Free' and pg.is_visible('#e-rd'),pg.evaluate('location.hash'))
    # computer width
    pg.set_viewport_size({'width':1280,'height':900});setup(pg,'swimmer');pg.screenshot(path=OUT+'/road_arcade_computer.png')
    check('computer: the road shows',pg.is_visible('#e-rd'))
    setup(pg,'parent');pg.screenshot(path=OUT+'/road_plain_computer.png');check('computer plain: the road shows',pg.is_visible('#e-rd'))
    check('no page errors',not errs,errs)
    b.close()
print(bad)
