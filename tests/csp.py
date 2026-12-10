"""Page rule and no outside connections (SEC-08, TECH-11).
Static: dist/index.html carries exactly the expected Content Security Policy (nothing loosened, no other sites), its
script hash matches the one inline script, and nothing points at another site. Browser (served over http, like Pages):
every screen opens with no CSP complaints and no request leaving the page's own site, the Barlow fonts are in use,
the service worker registers, and injected code (a script tag, an onerror attribute) does not run."""
import os,sys,re,base64,hashlib,threading,functools,http.server;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)

page=(ROOT/'dist'/'index.html').read_text(encoding='utf-8')
metas=re.findall(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">',page)
check('one CSP meta',len(metas)==1,metas)
csp=metas[0] if metas else ''
check('CSP comes before any style or script',bool(metas) and page.index('Content-Security-Policy')<min(page.index('<style'),page.index('<script')))
d={}
for part in csp.split(';'):
    w=part.split()
    if w:d[w[0]]=w[1:]
scripts=re.findall(r'<script>(.*?)</script>',page,re.S|re.I)
check('exactly one inline script, no script src',len(scripts)==1 and not re.search(r'<script\b[^>]*\bsrc=',page,re.I))
h="'sha256-%s'"%base64.b64encode(hashlib.sha256(scripts[0].encode()).digest()).decode() if scripts else ''
# SEC-08: loosening any of these needs CJ (SEC-14). Change this list only with a ledger row.
WANT={'default-src':["'none'"],'script-src':[h],'style-src':["'unsafe-inline'"],'img-src':["'self'",'data:','blob:'],
      'font-src':['data:'],'connect-src':["'self'"],'manifest-src':["'self'"],'worker-src':["'self'"],'base-uri':["'none'"],'form-action':["'none'"]}
check('CSP is exactly the SEC-08 policy',d==WANT,csp)
check('no unsafe-eval, wildcard or other site in the CSP',not re.search(r"unsafe-eval|\*|https?:|//",csp),csp)
outside=sorted(set(re.findall(r'''(?:src|href)=["']?(https?://[^"' >]+)''',page)+re.findall(r'''url\(\s*["']?(https?://[^)"']+)''',page)+re.findall(r'@import',page)))
check('nothing on the page loads from another site (TECH-11)',not outside,outside)
check('Google Fonts gone (TECH-11)','fonts.googleapis' not in page and 'gstatic' not in page)
check('fonts inlined (TECH-11)',page.count('font/woff2;base64')==7)   # Barlow + Barlow Condensed weights + Press Start 2P + VT323 (TECH-16)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT/'dist')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_address[1]}/'
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);ctx=b.new_context(viewport={'width':390,'height':844})
    pg=ctx.new_page();viol=[];errs=[];away=[]
    pg.on('console',lambda m:viol.append(m.text) if 'Content Security Policy' in m.text else None)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    ctx.on('request',lambda r:away.append(r.url) if not r.url.startswith((BASE,'data:','blob:')) else None)
    pg.goto(BASE);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300)
    pg.click('#f-sample');pg.wait_for_timeout(900)
    for hsh in ('#home','#add','#races','#meets','#more','#sync','#goals','#team','#news'):
        pg.goto(BASE+hsh);pg.wait_for_timeout(500)
    ev=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).rows.map(r=>r.event).find(e=>!/Relay/.test(e))")
    pg.goto(BASE+'#event/'+ev.replace(' ','%20'));pg.wait_for_timeout(700)
    pg.screenshot(path=f'{OUT}/csp_event_390.png')
    fonts=pg.evaluate("document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/[\"']/g,'')+' '+f.weight))")
    check('Barlow and Barlow Condensed load from the page',{'Barlow 400','Barlow 600','Barlow Condensed 700'}<=set(fonts),fonts)
    check('the headline font is Barlow Condensed',pg.evaluate("document.fonts.check('700 20px \"Barlow Condensed\"')"))
    sw=pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active).catch(()=>false)")
    check('service worker registers under the page rule',sw)
    before=list(viol)
    check('no CSP complaints on any screen',not before,before)
    # code that slips in through an escaping bug must not run
    pg.evaluate("""()=>{window.__pwn=0;const s=document.createElement('script');s.textContent='window.__pwn=1';document.body.append(s);
      const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.__pwn=2">';document.body.append(d)}""")
    pg.wait_for_timeout(400)
    check('an injected script and onerror do not run',pg.evaluate('window.__pwn')==0,pg.evaluate('window.__pwn'))
    check('no request leaves the site',not away,away)
    check('no page errors',not errs,errs)
    b.close()
srv.shutdown()
print(bad)
