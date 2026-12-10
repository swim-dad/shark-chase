"""Several swimmers on one phone, stage 1 (TEAM-01–14, ADD-06, MEETS-07, SYNC-07/08/16, MORE-06):
an older one-swimmer phone gets an id and looks the same; Add a swimmer from More; the header chip and icon-only Sync;
the Team screen switches; Add's swimmer picker; meets with Who's swimming; changes files land in the right swimmer
(and never add one); the same kid under another id is matched; GOATs seen move with each swimmer; remove from this
phone; add from a file; a whole-phone backup restores everyone. Made-up swimmers only."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
seed=json.loads(open(SEED).read());seed.pop('sid',None)
seed['profile']['name']='Sam'
seed['schedule']=[{'id':'m1','date':'Jan 16, 2027','start':'','meet':'Winter Dual','type':'','where':'','home':True,'url':''}]
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
V1="JSON.parse(localStorage.getItem('sharkchase.v1'))"
OTH="JSON.parse(localStorage.getItem('sharkchase.others')||'{}')"
TEAM="JSON.parse(localStorage.getItem('sharkchase.team')||'{}')"
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.evaluate("s=>{localStorage.setItem('sharkchase.v1',s);localStorage.setItem('sharkchase.goats',JSON.stringify({'50 Free':25.1}))}",json.dumps(seed))
    pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(900)

    # an older phone: its swimmer gets an id; nothing visible changes (TEAM-14)
    v=pg.evaluate(V1);SAM=v.get('sid')
    check('older swimmer gets a permanent id',bool(SAM) and SAM.startswith('s'),SAM)
    check('rows untouched',len(v['rows'])==len(seed['rows']))
    # TEAM-20: one swimmer gets the same chip a family gets; the Sync button is in the bar on a phone too (SYNC-33)
    check('one swimmer: chip with the name, Sync button',pg.is_visible('#ab-team') and 'Sam' in pg.text_content('#ab-team') and pg.is_visible('#ab-sync'),pg.text_content('#ab-team'))
    tb,ib,vb=[pg.locator(s).bounding_box() for s in ('#ab-team','.ab-name','#ab-view')]
    check('one swimmer: chip sits right after the title, before the view button',ib['x']+ib['width']<=tb['x'] and tb['x']+tb['width']<=vb['x'],(ib,tb,vb))
    pg.screenshot(path=OUT+'/team_one_header_390.png',clip={'x':0,'y':0,'width':390,'height':120})
    pg.click('#ab-team');pg.wait_for_timeout(150)
    mt=pg.inner_text('#ab-menu')
    check('one swimmer menu: name with age group, Swimmer details, Add a swimmer','Sam' in mt and 'Swimmer details' in mt and 'Add a swimmer' in mt and 'All swimmers' not in mt and '✓' not in mt,mt)
    check('one swimmer menu: age group and sex on the open swimmer',pg.locator('#ab-menu [aria-current] small').count()==1 and 'boys' in pg.text_content('#ab-menu [aria-current] small'),pg.text_content('#ab-menu [aria-current]'))
    pg.screenshot(path=OUT+'/team_one_menu_390.png',clip={'x':0,'y':0,'width':390,'height':320})
    pg.click('#ab-menu .ab-madd');pg.wait_for_timeout(400)
    check('+ Add a swimmer opens the form on Swimmers',pg.url.endswith('#team') and pg.is_visible('#tm-form'))
    pg.click('#tm-close');pg.wait_for_timeout(200);pg.goto(URL+'#home');pg.wait_for_timeout(300)
    for w in (360,320):
        pg.set_viewport_size({'width':w,'height':844});pg.wait_for_timeout(150)
        tb,vb,gb=[pg.locator(s).bounding_box() for s in ('#ab-team','#ab-view','#ab-set')]
        check(f'one swimmer at {w}px: chip, view button and gear on one row, no overlap',tb['x']+tb['width']<=vb['x'] and vb['x']+vb['width']<=gb['x'] and abs(tb['y']+tb['height']/2-vb['y']-vb['height']/2)<4 and gb['x']+gb['width']<=w,(tb,vb,gb))
        pg.screenshot(path=OUT+f'/team_one_header_{w}.png',clip={'x':0,'y':0,'width':w,'height':120})
    pg.set_viewport_size({'width':1280,'height':800});pg.wait_for_timeout(200)
    cb,sb=[pg.locator(x).bounding_box() for x in ('#ab-team','#ab-sync')]
    check('computer, one swimmer: chip in the top bar, Sync icon only, level with it, just before it (TEAM-20, SYNC-28, DESK-04)',pg.is_visible('#ab-team') and pg.is_hidden('#ab-sync span') and abs(cb['y']+cb['height']/2-sb['y']-sb['height']/2)<3 and sb['x']+sb['width']<cb['x'],(cb,sb))
    pg.set_viewport_size({'width':390,'height':844})
    # NAV-09 / MORE-08: Swimmers is a row in Settings, with one swimmer too
    pg.goto(URL+'#more');pg.wait_for_timeout(300)
    check('Swimmers row in Settings with one swimmer',pg.is_visible('#m-swim a[href="#team"]') and pg.is_hidden('.tabbar a[href="#team"]'))
    pg.click('#m-swim a');pg.wait_for_timeout(300)
    check('Swimmers lists the one swimmer, with details and cuts',pg.locator('.tm-row').count()==1 and pg.is_visible('#m-facts') and pg.is_visible('#m-std') and pg.is_visible('#tm-open'))
    check('no team name field with one swimmer',pg.is_hidden('#m-teambox'))

    # add a swimmer from Swimmers (TEAM-17, SETUP-09's "For everyone" copied)
    pg.click('#tm-open');pg.wait_for_timeout(300)
    check('the form opens',pg.url.endswith('#team') and pg.is_visible('#tm-form') and pg.is_visible('#tm-name'))
    check('says what it copies',"same high school state" in pg.inner_text('#tm-every') and 'Sam' in pg.inner_text('#tm-every'))
    pg.click('#tm-add');pg.wait_for_timeout(200)
    check('checks the form',all(w in pg.inner_text('#e-tm') for w in ('name','born','boys or girls')),pg.inner_text('#e-tm'))
    pg.fill('#tm-name','Alex');pg.select_option('#tm-bmon','03');pg.select_option('#tm-byear','2014');pg.click('label:has(input[name=tmsex][value=girls])')
    pg.screenshot(path=OUT+'/team_add_form.png')
    pg.click('#tm-add');pg.wait_for_timeout(700)
    v=pg.evaluate(V1);o=pg.evaluate(OTH);ALEX=v['sid']
    check('Alex is open now',v['profile']['name']=='Alex' and v['profile']['sex']=='girls' and v['profile']['birth']=='2014-03',v['profile'])
    check('Alex copies state and default goal',(v['profile']['state'],v['profile']['target'])==(seed['profile'].get('state','none'),seed['profile']['target']),v['profile'])
    check('Sam waits in others with his races',SAM in o and len(o[SAM]['rows'])==len(seed['rows']) and 'schedule' not in o[SAM])
    check('meets moved with the open swimmer',[m['id'] for m in v['schedule']]==['m1'])
    check('team order and colors',pg.evaluate(TEAM)['order']==[SAM,ALEX])

    # header chip (TEAM-20); Sync is its own header button (SYNC-33)
    check('chip shows Alex',pg.is_visible('#ab-team') and 'Alex' in pg.text_content('#ab-team'))
    check('Sync button in the phone bar',pg.is_visible('#ab-sync'))
    pg.click('#ab-team');pg.wait_for_timeout(150);mt=pg.inner_text('#ab-menu')
    check('family menu: All swimmers, Add a swimmer, ✓ on the open one (TEAM-20)','All swimmers' in mt and 'Add a swimmer' in mt and '✓' in mt and 'Swimmer details' not in mt,mt)
    pg.keyboard.press('Escape')
    pg.goto(URL+'#home');pg.wait_for_timeout(500);pg.screenshot(path=OUT+'/team_header_390.png')

    # the Team screen switches (TEAM-09: swimmer view shows the switcher)
    # TEAM-20: the chip opens a short switch menu; the Swimmers tab lists everyone
    pg.click('#ab-team');pg.wait_for_timeout(300)
    check('chip opens the switch menu',pg.is_visible('#ab-menu') and pg.locator('#ab-menu [data-sid]').count()==2 and pg.locator('#ab-menu [aria-current]').inner_text().startswith('A'))
    pg.click('#ab-menu a[href="#team"]');pg.wait_for_timeout(300)
    check('"All swimmers" opens the Swimmers tab',pg.url.endswith('#team') and pg.is_hidden('#ab-menu') and pg.locator('.tm-row').count()==2 and pg.locator('.tabbar a[aria-current=page]').get_attribute('href')=='#team')
    check('open swimmer marked',pg.locator('.tm-row.open').inner_text().startswith('A') and 'Open now' in pg.locator('.tm-row.open').inner_text())
    check('"2 swimmers · tap one to switch"','2 swimmers' in pg.inner_text('#tm-sub'))
    check('no big-team note under 6',pg.is_hidden('#tm-note'))
    pg.screenshot(path=OUT+'/team_view_390.png')
    pg.click(f'.tm-b[data-sid="{SAM}"]');pg.wait_for_timeout(700)
    check('switched to Sam, on Home',pg.evaluate(V1)['sid']==SAM and pg.url.endswith('#home') and 'Sam' in pg.text_content('#ab-team'))
    check('Alex waits in others',ALEX in pg.evaluate(OTH) and SAM not in pg.evaluate(OTH))

    # GOATs this phone celebrated stay with each swimmer (TEAM-14)
    # arcade's Home marks a new GOAT celebrated once its lane has played (GOAT-09), so check the key came back, not the old time
    check("Sam's GOATs seen are back",'50 Free' in json.loads(pg.evaluate("localStorage.getItem('sharkchase.goats')")))
    pg.evaluate(f"switchTo('{ALEX}','home')");pg.wait_for_timeout(500)
    check("Alex has none of Sam's",pg.evaluate("localStorage.getItem('sharkchase.goats')") is None)
    pg.evaluate(f"switchTo('{SAM}','home')");pg.wait_for_timeout(500)

    # switching from the chip menu stays on the same screen (TEAM-20)
    pg.goto(URL+'#goals');pg.wait_for_timeout(300);pg.click('#ab-team');pg.click(f'#ab-menu [data-sid="{ALEX}"]');pg.wait_for_timeout(600)
    check('menu switch keeps the screen',pg.evaluate(V1)['sid']==ALEX and pg.url.endswith('#goals'))
    pg.evaluate(f"switchTo('{SAM}','home')");pg.wait_for_timeout(500)
    # team name on Swimmers (TEAM-04, TEAM-17)
    pg.goto(URL+'#team');pg.wait_for_timeout(300)
    check('team name field with 2 swimmers',pg.is_visible('#m-teambox'))
    pg.fill('#m-team','Lane 4 Sharks');pg.press('#m-team','Tab');pg.wait_for_timeout(200)
    pg.goto(URL+'#home');pg.wait_for_timeout(200);pg.goto(URL+'#team');pg.wait_for_timeout(300)
    check('Team uses the team name',pg.text_content('#h-team')=='Lane 4 Sharks')

    # Add has a swimmer picker (ADD-06)
    pg.goto(URL+'#add');pg.wait_for_timeout(300)
    check('picker shows both, Sam selected',pg.is_visible('#a-who') and pg.eval_on_selector('#a-who','s=>[...s.options].map(o=>o.text).join()')=='Sam,Alex' and pg.input_value('#a-who')==SAM)
    pg.screenshot(path=OUT+'/team_add_picker.png')
    pg.select_option('#a-who',ALEX);pg.wait_for_timeout(600)
    check('picking Alex switches and stays on Add',pg.evaluate(V1)['sid']==ALEX and pg.url.endswith('#add') and pg.input_value('#a-who')==ALEX)

    # meets: Who's swimming (MEETS-07)
    pg.goto(URL+'#meets');pg.wait_for_timeout(300);pg.click('#mt-open');pg.wait_for_timeout(200)
    check("Who's swimming ticks, all on",pg.is_visible('#mt-whobox') and pg.locator('#mt-who input:checked').count()==2)
    pg.fill('#mt-date','2027-02-06');pg.fill('#mt-name','Sam Only Invite')
    pg.uncheck(f'#mt-who input[value="{ALEX}"]');pg.screenshot(path=OUT+'/team_meet_who.png')
    pg.click('#mt-add');pg.wait_for_timeout(400)
    sch=pg.evaluate(V1)['schedule'];m2=next(m for m in sch if m['meet']=='Sam Only Invite')
    check('meet stored with who',m2.get('who')==[SAM],m2)
    check("Alex's list hides Sam's meet",'Sam Only Invite' not in pg.inner_text('#mt-list') and 'Winter Dual' in pg.inner_text('#mt-list'))
    pg.evaluate(f"switchTo('{SAM}','meets')");pg.wait_for_timeout(500)
    check("Sam's list shows it, naming him",'Sam Only Invite' in pg.inner_text('#mt-list') and '· Sam' in pg.inner_text('#mt-list'))
    pg.click(f'.mt-e[data-id="{m2["id"]}"]');pg.wait_for_timeout(200)
    check('edit dialog ticks only Sam',pg.locator('#mted-who input:checked').count()==1 and pg.is_checked(f'#mted-who input[value="{SAM}"]'))
    pg.check(f'#mted-who input[value="{ALEX}"]');pg.click('#mted-save');pg.wait_for_timeout(400)
    check('both ticked = everyone',('who' not in next(m for m in pg.evaluate(V1)['schedule'] if m['id']==m2['id'])))

    # changes files (SYNC-07/08): carry the swimmer's id and their meets; land in the right swimmer
    pl=pg.evaluate("payload()")
    check('changes file carries the swimmer id (format 3)',pl.get('v')==3 and [x['sid'] for x in pl.get('swimmers',[])]==[SAM])
    alexFile=pg.evaluate(f"(()=>{{const d={OTH}['{ALEX}'];return{{kind:'sharkchase',v:2,from:{{id:'dOther',name:'Mom\\'s phone'}},sent:Date.now(),sid:'{ALEX}',profile:d.profile,rows:[...d.rows,{{id:'rA1',date:'Jan 16, 2027',event:'50 Free',meet:'Winter Dual',type:'',time:'31.20',note:'',u:Date.now(),c:Date.now()}}],goals:[],schedule:[],tomb:{{}}}}}})()")
    pg.goto(URL+'#sync');pg.wait_for_timeout(300)
    pg.evaluate("f=>handleIncoming(f)",alexFile);pg.wait_for_timeout(600)
    v=pg.evaluate(V1)
    check("Alex's file opens Alex and adds her swim",v['sid']==ALEX and any(r['id']=='rA1' for r in v['rows']))
    check('summary names her','Alex: 1 new swim' in pg.inner_text('#s-result'),pg.inner_text('#s-result'))
    nrows=len(pg.evaluate(V1)['rows'])
    maxFile={**alexFile,'sid':'sZZZZZ','profile':{**alexFile['profile'],'name':'Max','birth':'2011-07'},'rows':[{'id':'rM1','date':'Jan 16, 2027','event':'50 Free','meet':'X','type':'','time':'29.00','note':''}]}
    pg.evaluate("f=>handleIncoming(f)",maxFile);pg.wait_for_timeout(400)
    check("a file for someone not here adds nothing",len(pg.evaluate(V1)['rows'])==nrows and not any(r['id']=='rM1' for r in pg.evaluate(V1)['rows']))
    check('…and says how to add them',"isn't on this device" in pg.inner_text('#s-result') and 'From a file' in pg.inner_text('#s-result'),pg.inner_text('#s-result'))
    check('no Max anywhere',all(d['profile']['name']!='Max' for d in pg.evaluate(OTH).values()))
    # the same kid under another id (two older phones): matched by name and birth month, both keep the smaller id
    samFile={**alexFile,'sid':'s0000000','profile':pg.evaluate(f"{OTH}['{SAM}'].profile"),'rows':[{'id':'rS9','date':'Jan 16, 2027','event':'100 Free','meet':'Winter Dual','type':'','time':'59.99','note':''}]}
    pg.evaluate("f=>handleIncoming(f)",samFile);pg.wait_for_timeout(600)
    v=pg.evaluate(V1)
    check('matched Sam by name and birth month',v['profile']['name']=='Sam' and any(r['id']=='rS9' for r in v['rows']))
    check('…and took the smaller id',v['sid']=='s0000000' and 's0000000' in pg.evaluate(TEAM)['order'] and SAM not in pg.evaluate(TEAM)['order'])
    SAM='s0000000'

    # remove from this phone (TEAM-12)
    pg.goto(URL+'#team');pg.wait_for_timeout(300);pg.click('#tm-del');pg.wait_for_timeout(200)
    check('Remove buttons appear',pg.locator('.tm-x').count()==2 and pg.is_visible('#tm-delhint'))
    pg.click(f'.tm-x[data-sid="{ALEX}"]');pg.wait_for_timeout(150)
    check('asks for a second tap','Tap again' in pg.inner_text(f'.tm-x[data-sid="{ALEX}"]'))
    pg.screenshot(path=OUT+'/team_remove.png')
    pg.click(f'.tm-x[data-sid="{ALEX}"]');pg.wait_for_timeout(500)
    check('Alex is off this phone',ALEX not in pg.evaluate(OTH) and pg.evaluate(V1)['sid']==SAM)
    check('remembered as removed',ALEX in pg.evaluate(TEAM).get('removed',{}))
    check('back to one swimmer: the chip stays, menu says Swimmer details (TEAM-20)',pg.is_visible('#ab-team') and 'Swimmer details' in (pg.click('#ab-team') or pg.inner_text('#ab-menu')));pg.keyboard.press('Escape')
    pg.goto(URL+'#sync');pg.wait_for_timeout(200)
    pg.evaluate("f=>handleIncoming(f)",alexFile);pg.wait_for_timeout(400)
    check('a later file for her is skipped','Skipped Alex' in pg.inner_text('#s-result') and pg.evaluate(V1)['sid']==SAM,pg.inner_text('#s-result'))

    # add from a file (SYNC-08's only way in)
    fp=OUT+'/_alex_file.json';open(fp,'w').write(json.dumps(alexFile))
    pg.goto(URL+'#team');pg.wait_for_timeout(300);pg.click('#tm-open');pg.click('#tm-t2');pg.set_input_files('#tm-file',fp);pg.wait_for_timeout(700)
    v=pg.evaluate(V1)
    check('Alex added back from the file, with her swims',v['sid']==ALEX and any(r['id']=='rA1' for r in v['rows']))
    check('no longer marked removed',ALEX not in pg.evaluate(TEAM).get('removed',{}))
    pg.goto(URL+'#team');pg.wait_for_timeout(300);pg.click('#tm-open');pg.click('#tm-t2');pg.set_input_files('#tm-file',fp);pg.wait_for_timeout(400)
    check('adding the same swimmer twice is refused','already on this device' in pg.inner_text('#e-tmfile'),pg.inner_text('#e-tmfile'))

    # a whole-phone backup restores everyone (MORE-06)
    pg.goto(URL+'#more');pg.wait_for_timeout(300)
    with pg.expect_download() as dl:pg.click('#m-export')
    bk=json.loads(open(dl.value.path()).read())
    check('backup carries the other swimmers and the team',SAM in [x['sid'] for x in bk.get('swimmers',[])] and bk.get('kind')=='backup' and bk.get('team',{}).get('name')=='Lane 4 Sharks')
    bp=OUT+'/_team_backup.json';open(bp,'w').write(json.dumps(bk))
    pg.evaluate("localStorage.clear()");pg.goto(URL);pg.reload();pg.wait_for_timeout(600)
    pg.evaluate("document.getElementById('launch').hidden=true");pg.set_input_files('#f-restore',bp);pg.wait_for_timeout(900)
    v=pg.evaluate(V1);o=pg.evaluate(OTH)
    check('restore brings back both swimmers',v['sid']==ALEX and SAM in o and len(o[SAM]['rows'])>=len(seed['rows']),(v.get('sid'),list(o)))
    check('…and the team name',pg.evaluate(TEAM).get('name')=='Lane 4 Sharks')

    # computer: chip in the top bar (DESK-04)
    pc=ctx.new_page();pc.set_viewport_size({'width':1280,'height':800});pc.on('pageerror',lambda e:errs.append(str(e)))
    pc.goto(URL+'#team');pc.wait_for_timeout(900)
    bx=pc.locator('#ab-team').bounding_box();sb=pc.locator('#ab-sync').bounding_box()
    check('computer: Sync stays in the top bar (SYNC-33), icon only (SYNC-28)',pc.is_visible('#ab-sync svg') and pc.is_hidden('#ab-sync span'))
    cb,sb=[pc.locator(x).bounding_box() for x in ('#ab-team','#ab-sync')]
    check('computer: Sync level with the chip, just before it (TEAM-20, SYNC-28, DESK-04)',pc.is_visible('#ab-team') and abs(cb['y']+cb['height']/2-sb['y']-sb['height']/2)<3 and sb['x']+sb['width']<cb['x'],(cb,sb))
    pc.screenshot(path=OUT+'/team_view_1280.png')

    # grown-up view with 2+ swimmers: nothing in the bar overlaps: the view button on a phone, the view icons on a computer (NAV-10, DESK-04)
    def nolap(pgx):
        r=pgx.evaluate("""()=>['.ab-name','ab-view','ab-vs-sw','ab-vs-par','ab-team','ab-sync','ab-set','.tabbar a[href="#add"]','.tabbar a[href="#team"]'].map(i=>{const e=i[0]=='.'?document.querySelector(i):document.getElementById(i),r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})""")
        return all(a[2]<=b[0]+1 or b[2]<=a[0]+1 or a[3]<=b[1]+1 or b[3]<=a[1]+1 for i,a in enumerate(r) for b in r[i+1:] if a[2]>a[0] and b[2]>b[0]),r
    for pgx,w in ((pg,390),(pc,1280)):
        pgx.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device')||'{}');d.view='parent';d.parIntro=2;localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
        pgx.goto(URL+'#home');pgx.reload();pgx.wait_for_timeout(800)
        check(f'{w}: the view shows as plain (the gamepad, NAV-10)',pgx.is_visible('#ab-view .ab-vpar svg') and pgx.get_attribute('#ab-view','aria-pressed')=='false')
        ok,r=nolap(pgx);check(f'{w}: title, view, chip, Sync, Settings and Add clear of each other',ok,r)
        pgx.screenshot(path=OUT+f'/team_parent_{w}.png')
    # SYNC-23: the swimmers in the file follow the devices ticked; SYNC-22: each device lists its swimmers
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));const t=JSON.parse(localStorage.getItem('sharkchase.team'));d.view='swimmer';
      d.peers={pA:{name:"Alex's iPad",got:1,mergedAt:2,sids:[t.order[1]]},pB:{name:'Family computer',got:1,mergedAt:1,sids:t.order},pC:{name:'Old phone',got:1,mergedAt:0}};
      localStorage.setItem('sharkchase.device',JSON.stringify(d))}""")
    pg.goto(URL+'#sync');pg.reload();pg.wait_for_timeout(700)
    tk=lambda:pg.evaluate("[...document.querySelectorAll('#s-sw input:checked')].map(i=>i.parentElement.textContent.trim())")
    def devs(*ids):
        pg.evaluate("ids=>document.querySelectorAll('#s-phones input').forEach(i=>i.checked=ids.includes(i.value))",list(ids));pg.dispatch_event('#s-phones','change');pg.wait_for_timeout(100)
    check('each device lists its swimmers',"Alex ·" in pg.inner_text('#s-phones') and 'Family computer' in pg.inner_text('#s-phones'),pg.inner_text('#s-phones'))
    devs('pA');a=tk();check("Alex's iPad: only Alex goes",a==['Alex'],a)
    check('no family warning when the devices picked them',"Only send it" not in pg.inner_text('#s-who'),pg.inner_text('#s-who'))
    devs('pB');a=tk();check('Family computer: everyone it has',len(a)==len(pg.evaluate("[...document.querySelectorAll('#s-sw input')]")),a)
    devs('pA','pC');a=tk();check('a device we know nothing about gets everyone',len(a)>1,a)
    devs('pA');pg.click('#s-sw input:not(:checked)');pg.wait_for_timeout(100);n=len(tk())
    pg.evaluate("applyAccess()");check('ticking by hand sticks',len(tk())==n==2,tk())
    check('no page errors',not errs,errs)
    b.close()
print(bad)
