"""The goal card (MEETS-17): the last 3 meets this season with the times swum (PRs bold with a check, hatched where the event
wasn't swum), the next 5 meets with the road's time to aim for (cut at the cut deadline, a star at the goal meet), PR, season best
and goal, and the date it was made. A phone shares it as a PDF; a computer prints it or downloads the PDF. The PDF is written by
card.js itself, so this checks the file's structure too. Made-up swimmer and meets."""
import os,sys,json,re,shutil,subprocess,datetime as dt;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
T=dt.date.today()
def day(n):d=T+dt.timedelta(days=n);return f'{MN[d.month-1]} {d.day}, {d.year}'
def iso(n):return (T+dt.timedelta(days=n)).isoformat()
seed=json.loads(open(TESTS/'fixtures'/'sample_seed.json').read())
ss=dt.date(T.year if T.month>=9 else T.year-1,9,1)
# three meets this season (only if they fall after Sep 1; early in the season there are fewer, and the next meets fill in)
past=[(n,name) for n,name in ((-22,'Opener'),(-12,'Dual v. Team A'),(-5,'Dual v. Team B')) if T+dt.timedelta(days=n)>=ss]
rows=[r for r in seed['rows']]
times={'Opener':{'50 Free':'29.12','100 Free':'1:05.40','100 Back':'1:22.10'},'Dual v. Team A':{'50 Free':'28.91','200 Free':'2:24.10','100 Fly':'1:30.81'},
       'Dual v. Team B':{'50 Free':'28.40','100 Free':'1:03.90','100 Back':'1:23.02'}}
for n,name in past:
    for ev,t in times[name].items():rows.append({'id':f'gc-{name}-{ev}','date':day(n),'event':ev,'meet':name,'type':'HS dual','time':t,'note':''})
sched=[{'id':'gc1','date':day(5),'meet':'Holiday Invite'},
       {'id':'gc2','date':day(20),'meet':'Winter Classic'},
       {'id':'gc3','date':day(27),'meet':'Dual v. Team C'},
       {'id':'gc4','date':day(50),'meet':'League Champs'},
       {'id':'gc5','date':day(70),'meet':'Sectionals','cut':'sect','cutBy':'gc4'},
       {'id':'gc6','date':day(90),'meet':'Spring Open'}]
def goal(ev,shark,mid,by):return{'id':'g-'+ev,'event':ev,'shark':shark,'sharkLabel':'','target':'','by':by,'mid':mid,'start':'','focus':'','beast':'bear','bown':0,'beastPct':3,'created':iso(-30)}
goals=[goal('100 Free','sect','gc5',iso(70)),goal('200 Free','B','gc3',iso(27))]
def load(pg,view='parent'):
    s=dict(seed);s['rows']=rows;s['schedule']=sched;s['goals']=goals
    pg.goto(URL);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(s))
    pg.evaluate("v=>localStorage.setItem('sharkchase.device',JSON.stringify({id:'d1',name:'Test',access:'full',view:v}))",view)
    pg.goto(URL+'#meets');pg.reload();pg.wait_for_timeout(700);pg.evaluate("newsDone()");pg.wait_for_timeout(200)
def pdf_ok(b):
    """The file's own structure: header, each xref offset points at its object, startxref points at the xref, %%EOF."""
    s=b.decode('latin-1')
    if not s.startswith('%PDF-1.4') or not s.rstrip().endswith('%%EOF'):return 'header/eof'
    sx=int(re.search(r'startxref\n(\d+)',s).group(1))
    if not s[sx:].startswith('xref'):return 'startxref'
    offs=[int(m) for m in re.findall(r'(\d{10}) 00000 n',s)]
    for i,o in enumerate(offs):
        if not s[o:].startswith(f'{i+1} 0 obj'):return f'obj {i+1}'
    m=re.search(r'/Length (\d+) >>\nstream\n',s);L=int(m.group(1))
    if s[m.end()+L:m.end()+L+10]!='\nendstream':return 'length'
    return ''
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    # ---- the numbers (cardData), on a computer in plain ----
    pg=b.new_page(viewport={'width':1280,'height':860});pg.on('pageerror',lambda e:errs.append(str(e)))
    load(pg)
    sid=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).sid")
    # the Holiday Invite: this swimmer swims only 50 Free, 100 Free and 100 Fly there (MEETS-15)
    pg.evaluate("sid=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));s.schedule[0].evs={[sid]:['50 Free','100 Free','100 Fly']};localStorage.setItem('sharkchase.v1',JSON.stringify(s))}",sid)
    pg.reload();pg.wait_for_timeout(700)
    c=pg.evaluate("JSON.parse(JSON.stringify(cardData()))")
    check('past: the last meets this season, oldest first',[m['meet'] for m in c['past']]==[n for _,n in past],[m['meet'] for m in c['past']])
    check('8 meet columns: past + next',len(c['past'])+len(c['next'])==min(8,len(c['past'])+6),(len(c['past']),len(c['next'])))
    check('next: upcoming meets in order',[m['meet'] for m in c['next']][:5]==['Holiday Invite','Winter Classic','Dual v. Team C','League Champs','Sectionals'],[m['meet'] for m in c['next']])
    R={r['ev']:r for r in c['rows']}
    f=R['100 Free'];fb=R['50 Free']
    check('100 Free goal is the Sectionals cut',f['goal']=='58.50' and 'Sectionals' in f['gl'],(f['goal'],f['gl']))
    if len(past)==3:
        check('past cells: time, hatched, PR',[x['k'] for x in f['past']]==['t','x','t'] and f['past'][2]['pr'] and f['past'][2]['v']=='1:03.90' and not f['past'][0]['pr'],f['past'])
        check('season best is the best since Sep 1',f['sb']=='1:03.90' and fb['sb']=='28.40',(f['sb'],fb['sb']))
        check('a slower swim is not a PR',not R['100 Back']['past'][2]['pr'],R['100 Back']['past'])
    nx=f['next']
    check('100 Free: aims at the next meets, hatched where not swum, cut at League Champs, star at Sectionals',
          nx[0]['k']=='aim' and nx[3]=={'k':'aim','v':nx[3]['v'],'tag':'cut'} and nx[4]['k']=='aim' and nx[4]['tag']=='star' and nx[4]['v']=='58.50',nx)
    check('not swum at the Holiday Invite: hatched',R['200 Free']['next'][0]['k']=='x' and R['100 Back']['next'][0]['k']=='x',(R['200 Free']['next'][0],R['100 Back']['next'][0]))
    check('200 Free: star at its goal meet, blank after',R['200 Free']['next'][2]['tag']=='star' and R['200 Free']['next'][3]['k']=='',R['200 Free']['next'])
    check('made-on line with the date and version',re.match(r'Made [A-Z][a-z]{2} \d{1,2}, \d{4} · Shark Chase v\d+$',c['made']),c['made'])
    # ---- the PDF ----
    data=bytes(pg.evaluate("Array.from(goalCardPdf())"))
    check('PDF: well-formed (offsets, length, EOF)',pdf_ok(data)=='',pdf_ok(data))
    s=data.decode('latin-1')
    for t in ["(Alex's goal card)",'(This season so far)','(Coming up)','(Holiday Invite)','(cut ','(Made ','(Season)','(Goal)','(1:03.90)']:
        check('PDF has '+t,t in s)
    check('PDF: one page, landscape letter, no embedded fonts','/MediaBox [0 0 792 612]' in s and '/Count 1' in s and 'FontFile' not in s)
    check('PDF: plain text only (no bytes a reader could choke on in the content)',all(ord(ch)<128 for ch in s[s.index('stream\n'):s.index('endstream')]))
    open(OUT+'/goal_card.pdf','wb').write(data)
    if shutil.which('pdftoppm'):subprocess.run(['pdftoppm','-r','110','-png','-singlefile',OUT+'/goal_card.pdf',OUT+'/goal_card_pdf'])
    # ---- review fixes: a two-day meet is one meet; a meet-day card has today's swims; odd letters; many events ----
    def reseed(js):
        pg.evaluate("js=>{const s=JSON.parse(localStorage.getItem('sharkchase.v1'));(new Function('s',js))(s);localStorage.setItem('sharkchase.v1',JSON.stringify(s))}",js);pg.reload();pg.wait_for_timeout(700)
    reseed(f"s.rows.push({{id:'gc-2d',date:'{day(-4)}',event:'200 Free',meet:'Dual v. Team B',type:'HS dual',time:'2:23.50',note:''}})")
    c2=pg.evaluate("JSON.parse(JSON.stringify(cardData()))")
    if past and past[-1][1]=='Dual v. Team B':
        check('a meet over two days is one column',[m['meet'] for m in c2['past']]==[n for _,n in past],[m['meet'] for m in c2['past']])
    reseed(f"s.rows.push({{id:'gc-td',date:'{day(0)}',event:'50 Free',meet:'Holiday Invite',type:'HS dual',time:'28.30',note:''}});s.schedule[0].date='{day(0)}'")
    c3=pg.evaluate("JSON.parse(JSON.stringify(cardData()))")
    check("meet day: today's swims are in, and the meet isn't coming up",c3['past'][-1]['meet']=='Holiday Invite' and 'Holiday Invite' not in [m['meet'] for m in c3['next']],([m['meet'] for m in c3['past']],[m['meet'] for m in c3['next']]))
    reseed("s.profile.name='Łukasz Zoë';s.rows.push({id:'gc-em',date:s.rows.find(r=>r.id==='gc-td').date,event:'100 Fly',meet:'Holiday (Invite) '+String.fromCharCode(92)+' 🦈',type:'HS dual',time:'1:29.00',note:''});"
           "for(let i=1;i<=24;i++)s.rows.push({id:'gc-x'+i,date:s.rows[0].date,event:'Event '+i,meet:'Old',type:'HS dual',time:'1:00.00',note:''})")
    d2=bytes(pg.evaluate("Array.from(goalCardPdf())"));s2=d2.decode('latin-1')
    check('odd letters and an emoji: the PDF stays well-formed',pdf_ok(d2)=='',pdf_ok(d2))
    check('odd letters print as ?, Windows-1252 ones stay, brackets escaped',"(?ukasz Zo\\353's goal card)" in s2 and r'(Holiday \(Invite\) \\)' in s2 and '(?)' in s2,re.findall(r'\((?:[^()\\]|\\.)*goal card\)',s2)[:2])
    check('file name keeps letters',pg.evaluate("cardName()")=='Łukasz Zoë goal card.pdf',pg.evaluate("cardName()"))
    ys=[float(m) for m in re.findall(r' ([\d.]+) Td \(Event \d+\)',s2)];key=float(re.search(r' ([\d.]+) Td \( bold = a PR\)',s2).group(1))
    check('many events: every row sits above the key',ys and min(ys)>key+4,(min(ys) if ys else None,key))
    open(OUT+'/goal_card_many.pdf','wb').write(d2)
    if shutil.which('pdftoppm'):subprocess.run(['pdftoppm','-r','80','-png','-singlefile',OUT+'/goal_card_many.pdf',OUT+'/goal_card_many'])
    load(pg)
    # ---- computer: Print and Download PDF ----
    check('computer: Print goal card and Download PDF',pg.is_visible('#mt-print') and 'Print goal card' in pg.text_content('#mt-print') and pg.is_visible('#mt-pdf'))
    with pg.expect_download() as d:pg.click('#mt-pdf')
    dl=d.value;dp=dl.path();check('download: named and a PDF',dl.suggested_filename=='Alex goal card.pdf' and open(dp,'rb').read(5)==b'%PDF-',dl.suggested_filename)
    pg.evaluate("window.print=()=>{window.__pr=1}");pg.click('#mt-print');pg.wait_for_timeout(200)
    check('Print builds the same card',pg.evaluate("window.__pr")==1 and "Alex's goal card" in pg.text_content('#print-sheet h1') and 'This season so far' in pg.text_content('#print-sheet')
          and pg.locator('#print-sheet td.gcx').count()>3 and 'Made ' in pg.text_content('#print-sheet .gcm'),pg.text_content('#print-sheet')[:200])
    pg.emulate_media(media='print');pg.set_viewport_size({'width':1100,'height':800});pg.wait_for_timeout(200);pg.screenshot(path=OUT+'/goal_card_print.png',full_page=True);pg.emulate_media(media='screen')
    # ---- phone: Share goal card opens the share sheet with the PDF ----
    for view in ('parent','swimmer'):
        ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
        ctx.add_init_script("navigator.canShare=d=>!!(d&&d.files);navigator.share=async d=>{const f=d.files[0];window.__sh={n:f.name,t:f.type,size:f.size,title:d.title,head:await f.slice(0,5).text()};if(window.__fail)throw new Error('no')}")
        pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));load(pg,view)
        check(view+' phone: Share goal card, no Download PDF','Share goal card' in pg.text_content('#mt-print') and pg.is_hidden('#mt-pdf'),pg.text_content('#mt-print'))
        pg.locator('#mt-sheet').scroll_into_view_if_needed();pg.screenshot(path=OUT+f'/goal_card_{view}.png')
        pg.click('#mt-print');pg.wait_for_timeout(300);sh=pg.evaluate("window.__sh")
        check(view+' phone: shares the PDF',sh and sh['n']=='Alex goal card.pdf' and sh['t']=='application/pdf' and sh['head']=='%PDF-' and sh['title']=="Alex's goal card",sh)
        if view=='parent':
            pg.evaluate("window.__fail=1")
            with pg.expect_download() as d:pg.click('#mt-print')
            check('share fails: downloads instead',d.value.suggested_filename=='Alex goal card.pdf')
        ctx.close()
    # ---- a phone that can't share files gets Print and Download PDF ----
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);pg=ctx.new_page();load(pg)
    pg.evaluate("()=>{navigator.canShare=undefined;cardButtons()}")
    check('no file sharing: Print and Download PDF',pg.evaluate("document.getElementById('mt-print').dataset.share")=='' and pg.is_visible('#mt-pdf'))
    ctx.close()
print(bad if not errs else bad+['page errors: '+'; '.join(errs)])
