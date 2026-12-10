"""Same-room sync (SYNC-29–33): the Send / Get chooser, a code with only the changes since the other device confirmed,
the QR code (one or several parts), scanning it with a camera (Chromium's fake camera plays the code), the gap note,
Paste from the clipboard, and a file shared to the app (Android share target) through the service worker."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
import json,base64,zlib,re,hashlib,threading,functools,http.server,socketserver
R=[]
def check(name,ok,info=''):R.append((name,bool(ok)));print('ok  ' if ok else 'FAIL',name,'' if ok else info)

# the vendored code is exactly the reviewed copy (app/vendor/README.md, SEC-14)
VH={'qrcode.js':'79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c','jsQR.js':'bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859'}
for f,h in VH.items():check(f'vendor {f} unchanged',hashlib.sha256((ROOT/'app'/'vendor'/f).read_bytes()).hexdigest()==h)
page=(ROOT/'dist'/'index.html').read_text(encoding='utf-8')
check('vendored code sits inside on-first-use functions','function libQR(){if(!libQR.m)' in page and 'function libJsQR(){if(!libJsQR.m)' in page)
man=json.loads((ROOT/'dist'/'manifest.webmanifest').read_text())
check('manifest: share target (SYNC-32)',man.get('share_target',{}).get('action')=='./share-in' and man['share_target']['method']=='POST')

def decode(code):
    m=re.match(r'SHARKCHASE([01]):(.+)',code.strip());b=base64.b64decode(m.group(2))
    return json.loads(zlib.decompress(b,-15) if m.group(1)=='1' else b)
def setup(pg,restore=None,name=None):
    pg.goto(URL);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(200)
    if restore:pg.set_input_files('#f-restore',restore);pg.wait_for_timeout(500)
    else:pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]');pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');pg.wait_for_timeout(300)
    pg.evaluate("()=>{try{newsDone()}catch(e){}}")
    if name:pg.goto(URL+'#sync');pg.wait_for_timeout(200);pg.fill('#d-name',name);pg.press('#d-name','Tab')
def send_file(pg,path):
    pg.goto(URL+'#sync');pg.wait_for_timeout(200)
    with pg.expect_download() as d:pg.click('#s-send')
    d.value.save_as(path)
def review(pg):
    if pg.is_visible('#rv'):pg.click('#rv-save');pg.wait_for_timeout(400)
def rows(pg):return pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).rows")
# read every part the QR dialog shows, by decoding its canvas with the app's own reader
READ="""async()=>{const got={};let n=1,single='';for(let k=0;k<200;k++){const c=document.getElementById('qr-c'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height);
  const r=libJsQR()(d.data,c.width,c.height);if(r){const m=r.data.match(/^SC\\/(\\w+)\\/(\\d+)\\/(\\d+)\\/(.+)$/);if(m){got[m[2]]=m[4];n=+m[3]}else{single=r.data;break}}
  if(Object.keys(got).length>=n&&n>1)break;await new Promise(f=>setTimeout(f,120))}
  return single?{n:1,code:single}:{n,code:Array.from({length:n},(_,i)=>got[i+1]).join('')}}"""
# the code's parts as camera frames (the fake camera plays a .y4m file in a loop)
FRAMES="""async(texts)=>{const out=[];for(const t of texts){qrDraw(t);const s=document.getElementById('qr-c'),c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,640,480);x.imageSmoothingEnabled=false;x.drawImage(s,100,20,440,440);const d=x.getImageData(0,0,640,480).data,y=new Uint8Array(640*480);
  for(let i=0;i<y.length;i++)y[i]=Math.round(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2]);let b='';for(let i=0;i<y.length;i+=8192)b+=String.fromCharCode(...y.subarray(i,i+8192));out.push(btoa(b))}return out}"""
def y4m(path,planes,reps=8):
    with open(path,'wb') as f:
        f.write(b'YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\n')
        for p in planes:
            y=base64.b64decode(p)
            for _ in range(reps):f.write(b'FRAME\n'+y+bytes([128])*(640*480//2))

with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    ctx=lambda:b.new_context(viewport={'width':390,'height':844},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
    A=ctx().new_page();B=ctx().new_page()
    for pg in (A,B):pg.on('pageerror',lambda e:errs.append(str(e)))
    setup(A,name="Mom's phone");A.set_input_files('#m-import',ROWS);A.wait_for_timeout(400);send_file(A,OUT+'/qr_A1.json')
    setup(B,restore=OUT+'/qr_A1.json',name="Sam's phone");send_file(B,OUT+'/qr_B1.json')
    A.goto(URL+'#sync');A.wait_for_timeout(200);A.set_input_files('#s-file',OUT+'/qr_B1.json');A.wait_for_timeout(200);A.click('#s-check');A.wait_for_timeout(400);review(A)
    # Mom adds a swim; Home's strip ("Sam's phone is missing 1 swim") → Send asks how (SYNC-31)
    A.goto(URL+'#add');A.wait_for_timeout(200);A.fill('#a-date','2026-12-06');A.select_option('#a-ev','50 Free');A.fill('#a-time','24.10');A.fill('#a-meet','QR Invite');A.click('#a-add');A.wait_for_timeout(300)
    A.goto(URL+'#home');A.wait_for_timeout(400);A.click('#home-sync');A.wait_for_timeout(200)
    check('Send opens the chooser: code, file, text',A.is_visible('#sx-qr') and A.is_visible('#sx-file') and A.is_visible('#sx-copy') and A.is_hidden('#sx-scan'))
    check("chooser says who it's for","To Sam's phone." in A.text_content('#sx-sub'),A.text_content('#sx-sub'))
    A.screenshot(path=OUT+'/qr_sheet_send.png')
    A.click('#sx-qr');A.wait_for_timeout(400)
    check('QR dialog open, chooser closed',A.is_visible('#qr-c') and A.is_hidden('#sx-qr'))
    check("title names the device","Sam's phone" in A.text_content('#qr-h'),A.text_content('#qr-h'))
    check('only the changes since Sam confirmed (SYNC-29)','Only what’s changed since' in A.text_content('#qr-what') and A.is_visible('#qr-all'),A.text_content('#qr-what'))
    A.screenshot(path=OUT+'/qr_show.png')
    d=A.evaluate(READ);delta=decode(d['code'])
    sw=delta['swimmers'][0]
    check('the change fits in one code',d['n']==1,d['n'])
    check('the code has just the new swim, details skipped',[r['time'] for r in sw['rows']]==['24.10'] and sw.get('pskip')==1 and delta.get('base'),[r['time'] for r in sw['rows']])
    A.click('#qr-all');A.wait_for_timeout(400)
    check('Show everything: several parts take turns',A.text_content('#qr-n').startswith('Part ') and A.is_hidden('#qr-all'),A.text_content('#qr-n'))
    A.screenshot(path=OUT+'/qr_show_parts.png')
    full=A.evaluate(READ);fd=decode(full['code'])
    check('everything, read back from every part',full['n']>1 and len(fd['swimmers'][0]['rows'])==len(rows(A)) and not fd.get('base'),(full['n'],len(fd['swimmers'][0]['rows'])))
    A.click('#qr-done');A.wait_for_timeout(300)
    check('Done counts Sam as sent',A.evaluate("JSON.parse(localStorage.getItem('sharkchase.device')).peers")[list(A.evaluate("JSON.parse(localStorage.getItem('sharkchase.device')).peers").keys())[0]].get('sentAt',0)>0)
    # a confirmation for a file that didn't have this swimmer (or one we have no record of) means sending everything
    A.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));Object.keys(d.sends||{}).forEach(k=>d.sends[k]=['someone-else']);localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    A.goto(URL+'#sync');A.reload();A.wait_for_timeout(500);A.check('#s-phones input');A.click('#s-qr');A.wait_for_timeout(400)
    check("confirmed file didn't have Sam: the code has everything",A.text_content('#qr-what').startswith('Everything'),A.text_content('#qr-what'))
    A.click('#qr-done');A.wait_for_timeout(200)
    # B: Get changes → Paste text reads the clipboard (SYNC-31)
    B.goto(URL+'#home');B.wait_for_timeout(300);B.evaluate("sxOpen('get')");B.wait_for_timeout(200)
    check('Get opens the chooser: scan, file, paste',B.is_visible('#sx-scan') and B.is_visible('#sx-fl') and B.is_visible('#sx-paste') and B.is_hidden('#sx-qr'))
    B.screenshot(path=OUT+'/qr_sheet_get.png')
    B.evaluate("c=>navigator.clipboard.writeText(c)",d['code']);B.click('#sx-paste');B.wait_for_timeout(500);review(B)
    check('the code came in from the clipboard',any(r['time']=='24.10' for r in rows(B)),B.inner_text('#s-result'))
    check('and nothing about a gap','earlier changes' not in B.inner_text('#s-result'),B.inner_text('#s-result'))
    # a file chosen from the chooser is checked straight away
    B.goto(URL+'#home');B.wait_for_timeout(300);B.evaluate("sxOpen('get')");B.wait_for_timeout(200);B.set_input_files('#sx-in',OUT+'/qr_A1.json');B.wait_for_timeout(500);review(B)
    check('Open a file loads it at once',B.is_hidden('#sx') and 'Mom' in B.inner_text('#s-result'),B.inner_text('#s-result'))
    # the gap: a device that missed earlier changes gets told, and keeps its "got" back so the next code fills it in
    C=ctx().new_page();C.on('pageerror',lambda e:errs.append(str(e)))
    setup(C,restore=OUT+'/qr_B1.json',name='Old iPad')
    C.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device'));Object.values(d.peers).forEach(p=>p.got=1);localStorage.setItem('sharkchase.device',JSON.stringify(d))}""")
    C.goto(URL+'#sync');C.reload();C.wait_for_timeout(500);C.fill('#s-paste',d['code']);C.click('#s-merge');C.wait_for_timeout(500);review(C)
    res=C.inner_text('#s-result');pe=C.evaluate("JSON.parse(localStorage.getItem('sharkchase.device')).peers")
    mom=[v for v in pe.values() if v.get('name')=="Mom's phone"]
    check('gap: says to show everything',"Some earlier changes from Mom's phone aren’t in this code" in res and 'Show everything' in res,res)
    check('gap: got stays back',mom and mom[0]['got']<delta['base'],mom)
    # setup can't start from a code with only the newest changes
    D=ctx().new_page();D.goto(URL);D.click('#l-go');D.wait_for_timeout(1700);D.click('#onb-skip');D.wait_for_timeout(200)
    D.evaluate("()=>{document.getElementById('join-box').open=true}");D.check('input[name=jwho][value=parent]');D.fill('#f-joincode',d['code']);D.click('#f-joingo');D.wait_for_timeout(400)
    check('setup refuses a partial code','only the newest changes' in D.text_content('#e-join'),D.text_content('#e-join'))
    # frames for the camera: rebuild the parts the dialog showed
    A.goto(URL+'#sync');A.wait_for_timeout(200);A.click('#s-qr');A.wait_for_timeout(300)
    if A.is_visible('#qr-all'):A.click('#qr-all');A.wait_for_timeout(300)
    parts=A.evaluate("""async()=>{const got={};let n=0,sess='';for(let k=0;k<300;k++){const c=document.getElementById('qr-c'),d=c.getContext('2d').getImageData(0,0,c.width,c.height),r=libJsQR()(d.data,c.width,c.height);
      if(r){const m=r.data.match(/^SC\\/(\\w+)\\/(\\d+)\\/(\\d+)\\//);if(m){got[m[2]]=r.data;n=+m[3]}}if(n&&Object.keys(got).length>=n)break;await new Promise(f=>setTimeout(f,100))}
      return Array.from({length:n},(_,i)=>got[i+1])}""")
    planes=A.evaluate(FRAMES,parts);A.click('#qr-done')
    y4m(OUT+'/qr_cam.y4m',planes)
    b.close()
    # a phone with a camera scans the parts (Chromium's fake camera plays them)
    b2=p.chromium.launch(**CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+OUT+'/qr_cam.y4m'])
    E=b2.new_context(viewport={'width':390,'height':844},accept_downloads=True,permissions=['camera']).new_page();E.on('pageerror',lambda e:errs.append(str(e)))
    setup(E,restore=OUT+'/qr_A1.json',name="Dad's phone")
    n0=len(rows(E))
    E.goto(URL+'#sync');E.wait_for_timeout(200);E.click('#s-scan');E.wait_for_timeout(1500)
    E.screenshot(path=OUT+'/qr_scan.png')
    for _ in range(60):
        if E.is_hidden('#qs'):break
        E.wait_for_timeout(500)
    review(E)
    check('scanning every part loads the changes',E.is_hidden('#qs') and any(r['time']=='24.10' for r in rows(E)),(E.text_content('#qs-st'),E.text_content('#e-qs'),len(rows(E)),n0))
    check('camera off after the scan',E.evaluate("!document.getElementById('qs-v').srcObject"))
    b2.close()
    # Android share target (SYNC-32): the service worker keeps a shared file, the page loads it (needs http, not file://)
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
    srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT/'dist')));port=srv.server_address[1]
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    H=f'http://127.0.0.1:{port}/'
    b3=p.chromium.launch(**CHROME);F=b3.new_context(viewport={'width':390,'height':844}).new_page();F.on('pageerror',lambda e:errs.append(str(e)))
    F.goto(H);F.click('#l-go');F.wait_for_timeout(1700);F.click('#onb-skip');F.wait_for_timeout(200);F.set_input_files('#f-restore',OUT+'/qr_A1.json');F.wait_for_timeout(500)
    F.wait_for_function("navigator.serviceWorker&&navigator.serviceWorker.ready.then(()=>true)",timeout=10000);F.reload();F.wait_for_timeout(500)
    st=F.evaluate("""async(t)=>{const fd=new FormData();fd.append('file',new File([t],'changes.json',{type:'application/json'}));
      const r=await fetch('./share-in',{method:'POST',body:fd});return {url:r.url,red:r.redirected}}""",json.dumps(fd))
    check('share: the worker answers by sending the page back to the app',st['url']==H,st)   # a fetch drops the #share-in part
    F.goto(H+'#share-in');F.reload();F.wait_for_timeout(1200);review(F)
    check('share: the page loads the shared file',any(r['time']=='24.10' for r in rows(F)) and F.evaluate('location.hash')=='#sync',(F.evaluate('location.hash'),F.inner_text('#s-result')))
    F.screenshot(path=OUT+'/qr_share_in.png')
    b3.close();srv.shutdown()
    check('no page errors',not errs,errs)
print([n for n,ok in R if not ok])
