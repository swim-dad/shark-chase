"""Sync format 3 and the review (SYNC-07–15, SYNC-17, SYNC-18): Send picks swimmers and names them; several files are
checked at once; clean changes come in on their own; a conflict, a removal, a likely duplicate and a birth-month change
go to review, each starting on the version most phones have; the phone list and the computer grid; Save stamps the
calls so another phone takes them without asking and says so; Undo last load; a file for a swimmer not on the phone is
skipped; 5+ removals get Delete them / Keep them; a newer format is refused. Made-up swimmers only."""
import os,sys,json,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,got if not ok else '')
    if not ok:bad.append(label)
NOW=int(time.time()*1000);T0=NOW-10*864e5
def row(i,ev,t,date,dev,c,**kw):return{'id':i,'date':date,'event':ev,'meet':kw.pop('meet','Holiday Classic'),'type':'Club','time':t,'note':kw.pop('note',''),'c':c,'u':kw.pop('u',c),'dev':dev,**kw}
def prof(name,birth,sex,u):return{'name':name,'birth':birth,'sex':sex,'state':'ny','customCuts':None,'course':'SCY','target':'B','sharks':[],'beastPct':3,'u':u}
old=T0-5000
base=[row('r1','100 Free','58.50','Nov 20, 2026','dDad',old),row('r2','50 Free','25.10','Nov 20, 2026','dDad',old),row('r3','200 Free','2:05.00','Nov 20, 2026','dDad',old),
      row('r4','100 Back','1:02.00','Nov 20, 2026','dDad',old)]+[row(f'x{i}','50 Breast',f'3{i}.00',f'Oct {i+1}, 2026','dDad',old) for i in range(6)]
dad_rows=[dict(r) for r in base];r4=next(r for r in dad_rows if r['id']=='r4');r4.update(note='Dad note',u=T0+100,fu={'note':T0+100})
dad_rows.append(row('r10','100 Fly','59.00','Dec 5, 2026','dDad',T0+200))
mom_rows=[dict(r) for r in base if r['id']!='r3'];m4=next(r for r in mom_rows if r['id']=='r4');m4.update(note='Mom note',u=T0+300,fu={'note':T0+300})
mom_rows+=[row('r20','100 Fly','59.40','Dec 5, 2026','dMom',T0+250),row('r21','50 Back','30.00','Dec 5, 2026','dMom',T0+260)]
SAM={'v':1,'sid':'sA','profile':prof('Sam','2012-04','boys',T0-9000),'rows':dad_rows,'goals':[],'dismissed':[],'tomb':{},'lastBackup':None,'dirty':0,'schedule':[]}
ALEX={'v':1,'sid':'sB','profile':prof('Alex','2014-03','girls',T0-9000),'rows':[row('a1','50 Free','29.10','Nov 20, 2026','dDad',old)],'goals':[],'dismissed':[],'tomb':{},'lastBackup':None,'dirty':0}
samMom={'sid':'sA','profile':prof('Sam','2012-05','boys',T0+500),'rows':mom_rows,'goals':[],'dismissed':[],'tomb':{'r3':T0+400},'pdel':{}}
meet={'id':'m2','date':'Jan 9, 2027','start':'','meet':'County Champs','type':'','where':'','home':True,'url':'','c':T0+600,'u':T0+600,'dev':'dMom'}
MOM={'kind':'sharkchase','v':3,'ver':1,'from':{'id':'dMom','name':"Mom's phone"},'sent':T0+1000,'got':{'dDad':T0},
     'swimmers':[samMom,{'sid':'sZ','profile':prof('Max','2011-07','boys',T0),'rows':[row('z1','50 Free','27.00','Dec 5, 2026','dMom',T0)],'goals':[],'dismissed':[],'tomb':{}}],
     'schedule':[meet],'mtomb':{}}
# Alex's phone has already loaded Mom's file: it relays Mom's Sam, and adds a swim of its own for Alex
ALEXPH={'kind':'sharkchase','v':3,'ver':1,'from':{'id':'dAlex','name':"Alex's phone"},'sent':T0+1100,'got':{'dDad':T0,'dMom':T0+1000},
     'swimmers':[json.loads(json.dumps(samMom)),{'sid':'sB','profile':ALEX['profile'],'rows':ALEX['rows']+[row('a2','100 Free','1:04.00','Dec 5, 2026','dAlex',T0+700)],'goals':[],'dismissed':[],'tomb':{}}],
     'schedule':[meet],'mtomb':{}}
DEVD={'id':'dDad','name':"Dad's phone",'access':'full','view':'swimmer','parIntro':2,'peers':{'dMom':{'name':"Mom's phone",'got':T0,'mergedAt':T0,'ack':T0},'dAlex':{'name':"Alex's phone",'got':T0,'mergedAt':T0,'ack':T0}}}
# files go to the page from memory, never written to disk
def jf(name,o):return{'name':name,'mimeType':'application/json','buffer':json.dumps(o).encode()}
fm,fa=jf('mom.json',MOM),jf('alex.json',ALEXPH)
V1="JSON.parse(localStorage.getItem('sharkchase.v1'))";OTH="JSON.parse(localStorage.getItem('sharkchase.others')||'{}')"
def seed(pg,v1,others,dev,team):
    pg.goto(URL);pg.evaluate("""([a,b,c,d])=>{localStorage.clear();localStorage.setItem('sharkchase.v1',a);if(b)localStorage.setItem('sharkchase.others',b);localStorage.setItem('sharkchase.device',c);localStorage.setItem('sharkchase.team',d)}""",
        [json.dumps(v1),json.dumps(others) if others else '',json.dumps(dev),json.dumps(team)]);pg.goto(URL+'#sync');pg.reload();pg.wait_for_timeout(800)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    seed(pg,SAM,{'sB':ALEX},DEVD,{'order':['sA','sB'],'col':{'sA':0,'sB':1},'next':2})

    # Send: swimmers ticked by default, named; phones listed with who's behind (SYNC-07, SYNC-08, SYNC-15)
    check('Send lists both swimmers, ticked',pg.locator('#s-sw input:checked').count()==2)
    check('names who is in the file',"This file has Sam's and Alex's swims." in pg.inner_text('#s-who'),pg.inner_text('#s-who'))
    check('phones listed',pg.locator('#s-phones .s-ph').count()==2 and 'changes since' in pg.inner_text('#s-phones'),pg.inner_text('#s-phones'))
    pg.uncheck('#s-sw input[value=sB]')
    check('one swimmer: only send to their family',"This file has Sam's swims. Only send it to Sam's family." in pg.inner_text('#s-who'),pg.inner_text('#s-who'))
    with pg.expect_download() as d:pg.click('#s-send')
    f=json.loads(open(d.value.path()).read())
    check('file is format 3 with only Sam',f['v']==3 and [s['sid'] for s in f['swimmers']]==['sA'] and 'got' in f,(f.get('v'),[s['sid'] for s in f['swimmers']]))
    pg.check('#s-sw input[value=sB]')

    # several files at once (SYNC-09)
    pg.set_input_files('#s-file',[fm,fa]);pg.wait_for_timeout(300)
    pg.screenshot(path=f'{OUT}/sync_screen_phone.png',full_page=True)
    check('two files listed, then Check 2 files',pg.locator('#s-flist li').count()==2 and pg.text_content('#s-check')=='Check 2 files' and pg.text_content('#s-fpick')=='+ Add another file')
    pg.click('#s-check');pg.wait_for_timeout(400)
    check('review opens',pg.is_visible('#rv'))
    body=pg.inner_text('#rv-body')
    check('calls grouped under Sam',"Sam · 4 calls" in body,body)
    check('conflict, removal, duplicate and birth month are the calls',all(w in body for w in ('Changed on 2 devices','Removed on','Maybe the same swim','These change which cuts apply')),body)
    check('versions labelled with phones',"Note: “Mom note”\nMom's · Alex's" in body and "Note: “Dad note”\nYours" in body,body)
    ch=lambda txt:pg.evaluate("t=>{const l=[...document.querySelectorAll('#rv .rv-v')].find(x=>x.innerText.includes(t));return l?l.querySelector('input').checked:null}",txt)
    check('starts on the version most phones have (SYNC-11)',ch('Mom note') and ch('59.40') and ch('Born May 2012'),(ch('Mom note'),ch('59.40'),ch('Born May 2012')))
    check('removal starts on Remove',ch('Remove it'))
    check('swimmer not on this phone is not in the review','Max' not in body)
    pg.screenshot(path=f'{OUT}/sync_review_phone.png',full_page=False)
    pg.click('#rv-t2');pg.wait_for_timeout(150)
    allc=pg.inner_text('#rv-body')
    check('Everything coming in lists the clean changes','50 Back 30.00' in allc and '100 Free 1:04.00' in allc and 'County Champs' in allc,allc)
    pg.click('#rv-t1');pg.wait_for_timeout(150)
    pg.click("#rv .rv-v:has-text('Dad note')")
    # Cancel keeps nothing (SYNC-12)
    pg.click('#rv-cancel');pg.wait_for_timeout(300)
    check('Cancel drops the files',pg.is_hidden('#rv') and pg.is_hidden('#s-flist') and 'Nothing was loaded' in pg.inner_text('#s-result') and not any(r['id']=='r21' for r in pg.evaluate(V1)['rows']))

    # computer: the grid (SYNC-13)
    pg.set_viewport_size({'width':1280,'height':900});pg.set_input_files('#s-file',[fm,fa]);pg.wait_for_timeout(200);pg.click('#s-check');pg.wait_for_timeout(400)
    heads=pg.eval_on_selector_all('.rv-grid thead th','t=>t.map(x=>x.innerText.split("\\n")[0])')
    check('grid: What, Yours, then a column per phone',heads==['What','Yours',"Mom's phone","Alex's phone"],heads)
    pg.click(".rv-grid tr:has-text('100 Back') .rv-cell:has-text('Dad note')");pg.wait_for_timeout(150)
    on=pg.eval_on_selector_all(".rv-grid tr:has-text('100 Back') .rv-cell.on",'c=>c.map(x=>x.innerText)')
    check('clicking a cell picks it',on==['Note: “Dad note”'],on)
    on2=pg.eval_on_selector_all(".rv-grid tr:has-text('Sam') .rv-cell.on",'c=>c.length')
    check('cells with the same value light up together',pg.eval_on_selector_all(".rv-grid tr:has-text('200 Free') .rv-cell.on",'c=>c.length')==2)
    pg.screenshot(path=f'{OUT}/sync_review_desk.png')
    pg.click('#rv-save');pg.wait_for_timeout(500)
    v=pg.evaluate(V1);R={r['id']:r for r in v['rows']}
    check('the call made here wins: Dad note',R['r4']['note']=='Dad note')
    check('…stamped as this phone’s newest change with what it beat',R['r4'].get('pick',{}).get('was',{}).get('note')==['Mom note'] and R['r4']['dev']=='dDad' and R['r4']['u']>NOW-60000,R['r4'].get('pick'))
    check('removal applied',('r3' not in R) and 'r3' in v['tomb'])
    check('duplicate: 59.40 kept, 59.00 removed everywhere','r20' in R and 'r10' not in R and 'r10' in v.get('pdel',{}))
    check('birth month taken',v['profile']['birth']=='2012-05')
    check('clean swims came in','r21' in R and any(r['id']=='a2' for r in pg.evaluate(OTH)['sB']['rows']))
    check('team meet came in',any(m['id']=='m2' for m in v['schedule']))
    res=pg.inner_text('#s-result')
    check('summary: per swimmer, calls, skipped Max',"Sam:" in res and "Alex:" in res and 'You made 4 calls' in res and 'This file also has Max' in res,res)
    check('Send to Mom and Alex (SYNC-14)',pg.is_visible('#s-sendback') and pg.text_content('#s-sendback')=='Send to Mom and Alex',pg.text_content('#s-sendback'))
    check('Undo last load offered (SYNC-17)',pg.is_visible('#s-undo'))
    dv=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.device'))")
    check('peers remember what they have',dv['peers']['dMom']['got']==T0+1000 and dv['peers']['dAlex']['ack']==T0)
    check('orange dot: phones are behind',pg.is_visible('#ab-dot'))
    pg.click('#s-sendback');pg.wait_for_timeout(200)
    check('Send to … asks how (SYNC-31)',pg.is_visible('#sx-qr') and 'To Mom' in pg.text_content('#sx-sub'),pg.text_content('#sx-sub'))
    with pg.expect_download() as d:pg.click('#sx-file')
    dadfile=json.loads(open(d.value.path()).read());fd=jf('dad.json',dadfile)
    check('after sending to both, nobody is behind',pg.is_hidden('#ab-dot') and pg.inner_text('#s-phones').count('has your changes')==2,pg.inner_text('#s-phones'))
    # Undo
    pg.click('#s-undo');pg.wait_for_timeout(400)
    v=pg.evaluate(V1)
    check('Undo puts everything back',any(r['id']=='r3' for r in v['rows']) and not any(r['id']=='r21' for r in v['rows']) and v['profile']['birth']=='2012-04')
    ctx.close()

    # Mom's phone takes Dad's calls without asking, and says so (SYNC-14); Alex isn't on Mom's phone (SYNC-08)
    ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    momdoc={'v':1,'sid':'sA','profile':samMom['profile'],'rows':mom_rows,'goals':[],'dismissed':[],'tomb':samMom['tomb'],'lastBackup':None,'dirty':0,'schedule':[meet]}
    seed(pg,momdoc,None,{'id':'dMom','name':"Mom's phone",'access':'full','view':'parent','parIntro':2,'peers':{'dDad':{'name':"Dad's phone",'got':T0,'mergedAt':T0,'ack':T0}}},{'order':['sA'],'col':{'sA':0},'next':1})
    pg.set_input_files('#s-file',fd);pg.wait_for_timeout(200);pg.click('#s-check');pg.wait_for_timeout(500)
    check('no review on the other phone',pg.is_hidden('#rv'),pg.inner_text('#rv-body') if pg.is_visible('#rv') else '')
    res=pg.inner_text('#s-result');R={r['id']:r for r in pg.evaluate(V1)['rows']}
    check('takes the call and says so',R['r4']['note']=='Dad note' and "Dad's phone chose the note “Dad note” for 100 Back" in res and '(yours was the note “Mom note”)' in res,res)
    check('Alex skipped: not on this phone','This file also has Alex' in res,res)
    check('59.00 never lands here','r10' not in R and 'r20' in R)
    ctx.close()

    # 5 or more removals: Delete them / Keep them (SYNC-18); a newer format is refused (REL-18)
    ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    seed(pg,SAM,None,DEVD,{'order':['sA'],'col':{'sA':0},'next':1})
    rm={'kind':'sharkchase','v':3,'from':{'id':'dMom','name':"Mom's phone"},'sent':T0+1000,'got':{'dDad':T0},'swimmers':[{'sid':'sA','profile':SAM['profile'],'rows':[r for r in base if not r['id'].startswith('x')],'goals':[],'tomb':{f'x{i}':T0+50 for i in range(6)}}],'schedule':[]}
    pg.evaluate("f=>handleIncoming(f)",rm);pg.wait_for_timeout(400)
    check('bulk choice for 6 removals',pg.is_visible('.rv-bulk') and 'deletes 6 swims' in pg.inner_text('.rv-bulk'),pg.inner_text('#rv-body')[:200])
    pg.click('.rv-bulk [data-bulk="1"]');pg.wait_for_timeout(150);pg.click('#rv-save');pg.wait_for_timeout(400)
    check('Keep them keeps all six',sum(1 for r in pg.evaluate(V1)['rows'] if r['id'].startswith('x'))==6)
    nf=jf('newer.json',{**rm,'v':4})
    pg.set_input_files('#s-file',nf);pg.wait_for_timeout(300)
    check('newer format refused','newer Shark Chase' in pg.inner_text('#e-sync') and pg.locator('#s-flist li').count()==0,pg.inner_text('#e-sync'))
    b.close()
print('errors',errs+bad)
