"""Paste team results (ADD-07) and the sample team (SAMPLE-06): a meet results page is read under its event headings,
names match the swimmers on this phone (full name, then first name), names not on the team start unticked when others
match, a new name can be added as a swimmer with a guessed birth month ("Add birth month for USA cuts"), Save puts each
swim in its own swimmer's races, Undo takes it all back, two people with the same first name must be picked, a one-swimmer
paste still uses the usual review, and the sample swimmer comes with two teammates that Erase removes. Made-up swimmers only."""
import os,sys,json,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
NOW=int(time.time()*1000)
def prof(name,birth,sex):return{'name':name,'birth':birth,'sex':sex,'state':'ny','customCuts':None,'course':'SCY','target':'B','sharks':[],'beastPct':3,'u':NOW}
def row(i,ev,t,date):return{'id':i,'date':date,'event':ev,'meet':'Fall Classic','type':'Club','time':t,'note':'','c':NOW,'u':NOW,'dev':'dDad'}
SAM={'v':1,'sid':'sA','profile':prof('Sam','2012-04','boys'),'rows':[row('r1','100 Free','59.20','Nov 1, 2026')],'goals':[],'dismissed':[],'tomb':{},'lastBackup':NOW,'dirty':0,'schedule':[]}
ALEX={'v':1,'sid':'sB','profile':prof('Alex','2014-03','girls'),'rows':[row('a1','50 Free','29.90','Nov 1, 2026')],'goals':[],'dismissed':[],'tomb':{},'lastBackup':NOW,'dirty':0}
DEV={'id':'dDad','name':"Dad's phone",'access':'full','view':'parent','parIntro':2,'peers':{}}
TEAM={'order':['sA','sB'],'col':{'sA':0,'sB':1},'next':2}
HYTEK="""Shark Club                HY-TEK's MEET MANAGER 8.0 - 10:22 AM  12/6/2026   Page 1
Winter Invitational - 12/5/2026
Results

Event 3  Boys 100 Yard Freestyle
===============================================================
    Name                    Age Team                    Seed Time  Finals Time
===============================================================
 NYSPHSAA: 54.19 N
  1 Smith, Sam               14 Shark Club                 59.00        58.10
  2 Lee, Jordan              15 Riverside SC             1:00.10        59.40
      28.10       59.40 (31.30)
  3 Parker, Max              14 Shark Club               1:02.00      x1:01.30
Event 4  Girls 50 Yard Freestyle
  1 Jones, Alex              12 Shark Club                 30.00        29.50
  2 Kim, Riley               12 Lakeview                   31.00        30.20
Event 5  Girls 200 Yard Medley Relay
  1 Shark Club  'A'                                      2:10.00      2:08.00
     1) Jones, Alex 12           2) Kim, Riley 12
"""
V1="JSON.parse(localStorage.getItem('sharkchase.v1'))";OTH="JSON.parse(localStorage.getItem('sharkchase.others')||'{}')";TM="JSON.parse(localStorage.getItem('sharkchase.team'))"
def seed(pg):
    pg.goto(URL);pg.evaluate("""([a,b,c,d])=>{localStorage.clear();localStorage.setItem('sharkchase.v1',a);localStorage.setItem('sharkchase.others',b);localStorage.setItem('sharkchase.device',c);localStorage.setItem('sharkchase.team',d)}""",
        [json.dumps(SAM),json.dumps({'sB':ALEX}),json.dumps(DEV),json.dumps(TEAM)]);pg.goto(URL+'#add');pg.reload();pg.wait_for_timeout(700)
def paste(pg,text):
    pg.click('#t-paste');pg.fill('#b-text',text);pg.click('#b-read');pg.wait_for_timeout(300)
def person(pg,name):return pg.locator('.tpp',has=pg.locator('.tpp-n b',has_text=name))
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    for w in (390,1280):
        ctx=b.new_context(viewport={'width':w,'height':900},device_scale_factor=2 if w==390 else 1);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        seed(pg);paste(pg,HYTEK)
        if w==390:
            # parsing: relays and standards lines skipped, last time on the line, meet and date from the top
            check('five swimmers found, relay left out',pg.locator('.tpp').count()==5,pg.locator('.tpp').count())
            check('meet and date read from the page',pg.input_value('.tp-h input[data-tk=meet]')=='Winter Invitational' and pg.input_value('.tp-h input[data-tk=date]')=='Dec 5, 2026',
                  [pg.input_value('.tp-h input[data-tk=meet]'),pg.input_value('.tp-h input[data-tk=date]')])
            check('finals time, not seed',person(pg,'Sam Smith').locator('.tpr b').inner_text()=='58.10')
            check('exhibition x-time read',person(pg,'Max Parker').locator('select').input_value()=='skip')
            # matching
            check('Sam matched by first name, asks to check',person(pg,'Sam Smith').locator('select').input_value()=='sA' and 'by first name' in person(pg,'Sam Smith').inner_text())
            check('Alex matched',person(pg,'Alex Jones').locator('select').input_value()=='sB')
            check('other teams start unticked',person(pg,'Jordan Lee').locator('select').input_value()=='skip' and 'Not on your team' in person(pg,'Jordan Lee').inner_text())
            check('new best flagged against Sam',person(pg,'Sam Smith').locator('.tg-pb').count()==1)
            check('summary counts',pg.inner_text('#b-sum').startswith('Found 5 swims for 5 swimmers') and '3 not on your team' in pg.inner_text('#b-sum'),pg.inner_text('#b-sum'))
            check('Add all new names offered',pg.locator('#tp-allnew').count()==1)
            person(pg,'Max Parker').locator('select').select_option('new');pg.wait_for_timeout(200)
            check('button counts swims and swimmers',pg.inner_text('#b-add')=='Add 3 swims for 3 swimmers',pg.inner_text('#b-add'))
            pg.screenshot(path=OUT+'/paste_team_390.png',full_page=True)
            pg.click('#b-add');pg.wait_for_timeout(500)
            s=pg.evaluate(V1);o=pg.evaluate(OTH);t=pg.evaluate(TM)
            check('Sam got his swim, stamped',any(r['time']=='58.10' and r['meet']=='Winter Invitational' and r.get('dev')=='dDad' for r in s['rows']))
            check('Alex got hers in her own doc',any(r['time']=='29.50' for r in o['sB']['rows']) and not any(r['time']=='29.50' for r in s['rows']))
            mx=[d for d in o.values() if d['profile']['name']=='Max Parker']
            check('Max added as a swimmer, boys, birth guessed from 14',len(mx)==1 and mx[0]['profile']['sex']=='boys' and mx[0]['profile'].get('bguess') and len(t['order'])==3,mx and mx[0]['profile'])
            check('not added: Jordan, Riley',not any(d['profile']['name'] in('Jordan Lee','Riley Kim') for d in o.values()))
            check('lands on Team, Max asks for birth month',pg.evaluate("location.hash")=='#team' and 'Add birth month for USA cuts' in pg.inner_text('#tm-list'))
            pg.screenshot(path=OUT+'/paste_team_after_390.png',full_page=True)
            pg.locator('.tm-b',has_text='Max Parker').click();pg.wait_for_timeout(500)
            check('Max home shows the birth month note',pg.is_visible('#h-birth'))
            pg.click('#h-birth');pg.wait_for_timeout(300)
            check('note opens setup with birth blank',pg.is_visible('#setup') and pg.input_value('#f-birth')=='')
            # Undo
            seed(pg);paste(pg,HYTEK);person(pg,'Max Parker').locator('select').select_option('new');pg.click('#b-add');pg.wait_for_timeout(400)
            pg.click('#t-undo');pg.wait_for_timeout(500)
            s=pg.evaluate(V1);o=pg.evaluate(OTH);t=pg.evaluate(TM)
            check('Undo takes the swims and the new swimmer back',not any(r['time']=='58.10' for r in s['rows']) and not any(r['time']=='29.50' for r in o['sB']['rows']) and len(o)==1 and t['order']==['sA','sB'],(len(o),t['order']))
            # two people could be Sam: pick
            seed(pg);paste(pg,HYTEK.replace('Lee, Jordan','Ortiz, Sam'))
            check('two Sams: both must be picked',person(pg,'Sam Smith').locator('select').input_value()=='skip' and 'Pick who this is' in person(pg,'Sam Ortiz').inner_text())
            # nobody matches: everyone starts ticked as new
            seed(pg);paste(pg,HYTEK.replace('Smith, Sam','Brown, Lou').replace('Jones, Alex','Diaz, Ana'))
            check('no matches: all names start as new swimmers',pg.locator('.tpp select').evaluate_all("a=>a.every(s=>s.value==='new')"))
            # diving, meters, a cut printed on the heading, and a swim pasted twice
            seed(pg);paste(pg,HYTEK.replace('Event 4  Girls 50 Yard Freestyle','Event 4  Girls 50 Yard Freestyle   NYS: 27.39')+'''Event 6  Girls 1 mtr Diving
  1 Jones, Alex              12 Shark Club                         98.45   16
Event 7  Boys 100 Meter Freestyle
  1 Smith, Sam               14 Shark Club               1:05.00      1:04.10
Event 9  Boys 100 Yard Backstroke
  1 Smith, Sam               14 Shark Club               1:06.00      1:05.20
Event 9  Boys 100 Yard Backstroke
  1 Smith, Sam               14 Shark Club               1:06.00      1:05.20
''')
            sam=person(pg,'Sam Smith').locator('.tpr');alex=person(pg,'Alex Jones').locator('.tpr')
            check('diving and meter events left out; cut on the heading read as a heading',alex.count()==1 and '50 Free' in alex.inner_text() and sam.count()==3 and '1:04.10' not in person(pg,'Sam Smith').inner_text(),[alex.all_inner_texts(),sam.all_inner_texts()])
            check('a swim pasted twice is ticked once',sam.nth(2).locator('input').is_checked()==False and 'Already here' in sam.nth(2).inner_text())
            # one swimmer's list keeps the usual review
            seed(pg);paste(pg,"50 Free   26.12   Winter Invitational   Jan 31, 2026\n100 Free  57.80  Winter Invitational  Jan 31, 2026")
            check('one-swimmer paste uses the usual review',pg.locator('.tpp').count()==0 and pg.locator('.pv').count()==2)
        else:
            pg.screenshot(path=OUT+'/paste_team_1280.png',full_page=True)
        ctx.close()
    # SAMPLE-06
    ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(300)
    pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300);pg.click('#f-sample');pg.wait_for_timeout(1200)
    o=pg.evaluate(OTH);t=pg.evaluate(TM)
    v=pg.evaluate(V1);check('sample: Nitro opens first',v['profile']['name']=='Nitro' and t['order'][0]==v['sid'] and len(t['order'])==3)
    check('sample: a girl and an older boy, lighter',sorted((d['profile']['name'],d['profile']['sex']) for d in o.values())==[('Blaze','boys'),('Jet','girls')] and all(len(d['rows'])<20 for d in o.values()))
    pg.goto(URL+'#team');pg.wait_for_timeout(400);check('sample: Team lists three',pg.locator('.tm-b').count()==3)
    pg.locator('.tm-b',has_text='Jet').click();pg.wait_for_timeout(500)
    check('sample bar on a teammate too',pg.is_visible('#samplebar'))
    pg.click('#sb-erase');pg.wait_for_timeout(500)
    check('Erase sample removes all three',pg.evaluate("localStorage.getItem('sharkchase.v1')") is None and pg.evaluate("localStorage.getItem('sharkchase.others')") is None)
    b.close()
check('no page errors',not errs,errs)
print(bad)
