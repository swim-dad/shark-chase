"""Builds Shark Chase into dist/: one self-contained index.html plus the service worker,
manifest and icons. Run:  python3 build.py
Everything in app/ is source; dist/ is generated (upload its contents to GitHub Pages)."""
import os,re,hashlib,shutil,subprocess,sys
R=os.path.dirname(os.path.abspath(__file__));A=os.path.join(R,'app');D=os.path.join(R,'dist')
def rd(*p):
    with open(os.path.join(A,*p),encoding='utf-8') as f:return f.read()
TAG=os.environ.get('TAGLINE','Set your goal. Catch the shark.')

# 1. the comic launch scene is generated
subprocess.run([sys.executable,os.path.join(A,'launch','gen_fincomic.py')],check=True,stdout=subprocess.DEVNULL)

# 2. full-body avatar art (inlined into JS for the walkthrough and avatar pages)
# full beasts: the swimming art with focus lines, glowing eyes and the beast-mode aura (gen_more.py); faces below still crop the standing art
bear,orca,shark,goat,badger,turtle=(rd('avatars',f+'.svg') for f in ('bear_swim','orca_fx','shark','goat','badger_b','turtle_fx'))
js_str=lambda t:'`'+t.replace('`','\\`')+'`'
# each inline copy of an SVG needs its own ids, or it borrows gradients from a hidden copy and paints uncolored
prefix=lambda svg,p:re.sub(r'url\(#',f'url(#{p}',re.sub(r'id="',f'id="{p}',svg))
GBEAST=rd('avatars','avatars.html').replace('__BEARART__',prefix(bear,'pb')).replace('__ORCAART__',prefix(orca,'po')).replace('__BADGERART__',prefix(badger,'pa')).replace('__TURTLEART__',prefix(turtle,'pt'))
# new-best art (gen_train.py) and the full beasts, as data: URIs for <img>, so repeated copies never share ids
import json
from urllib.parse import quote
duri=lambda svg:'data:image/svg+xml,'+quote(re.sub(r'>\s+<','><',svg.strip()),safe=" /:=;,.-()'!")
TRAINART=json.dumps(dict({k:duri(rd('avatars',f+'.svg')) for k,f in (('bear','bear_swim'),('orca','orca_fx'),('badger','badger_b'),('turtle','turtle_fx'),('shark','shark'),('goat','goat'),('bear_power','bear_power'),('orca_power','orca_power'),
  ('nerv1','shark_nerv1'),('nerv2','shark_nerv2'),('nerv3_bear','shark_nerv3_bear'),('nerv3_orca','shark_nerv3_orca'),
  ('badger_power','badger_power'),('turtle_power','turtle_power'),('nerv3_badger','shark_nerv3_badger'),('nerv3_turtle','shark_nerv3_turtle'),
  ('kid_calm','kid_calm'),('kid_charge','kid_charge'),('kid_half','kid_half'),('badger_stand','badger'))},   # kid_* and badger_stand: the walkthrough's change (ONB-19)
  # round face crops: the Orca's head sits top right of a tall drawing, so crop its viewBox to the head
  orca_face=duri(rd('avatars','orca.svg').replace('viewBox="0 0 400 560"','viewBox="180 125 220 220"',1)),
  badger_face=duri(rd('avatars','badger.svg').replace('viewBox="0 0 400 560"','viewBox="110 96 180 180"',1)),
  turtle_face=duri(rd('avatars','turtle.svg').replace('viewBox="0 0 400 560"','viewBox="262 150 140 140"',1)),
  bear_face=duri(rd('avatars','bear.svg').replace('viewBox="0 0 400 560"','viewBox="118 88 165 165"',1))))   # What's new card (REL-07)

# release notes (REL-04): CHANGELOG.md -> the app's version and What's new
sys.path.insert(0,os.path.join(R,'tools'));from changelog import parse as notes_parse
NOTE_LIST=notes_parse()
for e in NOTE_LIST:   # an optional picture for a big update (REL-11), inlined like everything else
    if e.get('pic'):
        import base64,mimetypes;pp=os.path.join(R,e['pic'])
        if not os.path.exists(pp):sys.exit(f"CHANGELOG.md entry {e['v']}: picture {e['pic']} not found")
        e['pic']=f"data:{mimetypes.guess_type(pp)[0]};base64,"+base64.b64encode(open(pp,'rb').read()).decode()
NOTES=json.dumps(NOTE_LIST,ensure_ascii=False).replace('<','\\u003c')

# the only outside code (SYNC-30, app/vendor/README.md): QR drawing and reading, copied unchanged. Each runs inside a
# function on first use (nothing parses it until a code is shown or scanned) and is left out of the lint (not our code).
def vendor(fn,f):
  return (f"function {fn}(){{if(!{fn}.m){{const module={{exports:{{}}}},exports=module.exports;\n/* eslint-disable */\n"
          +rd('vendor',f)+f"\n/* eslint-enable */\n{fn}.m=module.exports}}return {fn}.m}}\n")
VENDOR=vendor('libQR','qrcode.js')+vendor('libJsQR','jsQR.js')

# 3. assemble the page from its pieces
src=rd('index_src.html')
src=src.replace('__AVFIELD__','<button type="button" class="su-how" id="onb-open"><b>How does Shark Chase work?</b><span class="su-faces" aria-hidden="true"><img data-face="shark" alt="">›<img data-face="bear" alt="">›<img data-face="orca" alt="">›<img data-face="goat" alt=""></span><span>Set a goal, chase the shark, lock into beast mode, become the GOAT.</span><em>See how it works ›</em></button>')
src=src.replace('__CSFIELD__',rd('sharks','custom.html'))
src=src.replace('__AVPAGE__',rd('avatars','avpage.html')+rd('avatars','onb.html'))
src=src.replace('__AVJS__',(rd('avatars','avatars.js')+rd('avatars','onb.js')+rd('sharks','custom.js'))
  .replace("'__BEARART__'",js_str(bear)).replace("'__ORCAART__'",js_str(orca)).replace("'__SHARKART__'",js_str(shark)).replace("'__GOATART__'",js_str(goat)).replace("'__BADGERART__'",js_str(badger)).replace("'__TURTLEART__'",js_str(turtle)))
src=src.replace('</style>',rd('avatars','avatars.css')+rd('avatars','onb.css')+rd('sharks','custom.css')+'</style>',1)
# the computer top bar's logo (LOOK-23): the app icon's fin and water in a circle instead of the rounded square
def logo_disc(svg):
  for a,b in (('<clipPath id="up">','<clipPath id="disc"><circle cx="512" cy="512" r="512"/></clipPath><clipPath id="up">'),
              ('<rect width="1024" height="1024" rx="224" fill="url(#sky)"/>','<g clip-path="url(#disc)"><rect width="1024" height="1024" fill="url(#sky)"/>'),
              ('<g transform="translate(0.0 0.0) scale(1.0)">','<g transform="translate(512 560) scale(.9) translate(-512 -560)">')):
    assert a in svg,'icons/icon.svg changed: update logo_disc() in build.py';svg=svg.replace(a,b,1)
  i=svg.rindex('</svg>');return svg[:i]+'</g>'+svg[i:]
LOGO=duri(logo_disc(open(os.path.join(R,'icons','icon.svg'),encoding='utf-8').read()))
# the arcade's pixel sprites (VIEW-50): app/arcade/px_*.svg from gen_px.py, as SVG text (the swimmer's cap is recolored at run time)
import subprocess
subprocess.run([sys.executable,os.path.join(A,'arcade','gen_px.py')],check=True,capture_output=True)
PXART=json.dumps({f[3:-4]:open(os.path.join(A,'arcade',f)).read() for f in sorted(os.listdir(os.path.join(A,'arcade'))) if f.startswith('px_') and f.endswith('.svg')})
src=src.replace('__MAIN_CSS__',rd('main.css')+rd('chase.css')+rd('event.css')+rd('news.css')+rd('parent.css')+rd('review.css')+rd('plain.css')+rd('arcade','arcade.css')).replace('__MAIN_HTML__',rd('main.html').replace('__GOATCEL__',rd('avatars','goat_cel.svg')).replace('__LOGO__',LOGO))
src=src.replace('__MAIN_JS__',rd('news.js').replace('__NOTES__',NOTES)+rd('chase_assets.js')+rd('main.js').replace('__TRAINART__',TRAINART)+rd('event.js')+rd('strengths.js')+rd('sync.js')+rd('team.js')+rd('paste_team.js')+rd('review.js')+rd('sample.js')+rd('parent.js')+rd('arcade','arcade.js').replace('__PXART__',PXART)+rd('qr.js')+VENDOR)
page=src.replace('__LAUNCH_BG__',rd('launch','fincomic.svg.html')).replace('__LAUNCH_STAGE__','')
page=page.replace('</style>',rd('launch','fin2.css')+rd('launch','fin2_keys.css')+rd('launch','blue.css')+'.launch.blue.comic::after{background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.28))}</style>',1)
page=page.replace('<section class="launch" id="launch"','<section class="launch fin blue comic" id="launch"',1)
page=page.replace('<p>Track your swims, set goals, and chase down your next cut.</p>','<p>'+TAG+'</p>',1)
page=page.replace('__GBEAST__',GBEAST)
# the fonts, inlined (TECH-11): latin subsets of the weights the app uses, no outside connection
import base64
FONTS=[('Barlow',400),('Barlow',500),('Barlow',600),('Barlow Condensed',600),('Barlow Condensed',700),('Press Start 2P',400),('VT323',400)]   # the pixel fonts: Press Start 2P (titles, buttons), VT323 (arcade text, times) (TECH-16)
page=page.replace('__FONTS__',''.join("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
  %(f,w,base64.b64encode(open(os.path.join(A,'fonts',f.replace(' ','')+f'-{w}.woff2'),'rb').read()).decode()) for f,w in FONTS),1)
# the page rule (SEC-08): only the one inline script the app ships may run, by its hash
from csp_hash import rehash
if len(re.findall(r'<script\b',page,re.I))!=1 or re.search(r'<script\b[^>]*\bsrc=',page,re.I):sys.exit('SEC-08: the page must have exactly one inline <script> and no outside scripts')
CSP=("default-src 'none'; script-src __HASH__; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; "
     "connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'")
page=rehash(page.replace('__CSP__',CSP,1))
left=re.findall(r'__[A-Z]+__',page)
if left:sys.exit('unfilled placeholders: '+', '.join(sorted(set(left))))

# 4. write dist/
os.makedirs(os.path.join(D,'icons'),exist_ok=True)
with open(os.path.join(D,'index.html'),'w',encoding='utf-8') as f:f.write(page)
icons=sorted(f for f in os.listdir(os.path.join(R,'icons')) if f.endswith(('.png','.svg')))
for f in icons:shutil.copy(os.path.join(R,'icons',f),os.path.join(D,'icons',f))
h=hashlib.sha1(page.encode())
for f in sorted(os.listdir(os.path.join(D,'icons'))):h.update(open(os.path.join(D,'icons',f),'rb').read())
ver='sc-'+h.hexdigest()[:10]   # the service worker version: changes whenever the page or icons change
with open(os.path.join(D,'sw.js'),'w',encoding='utf-8') as f:f.write(rd('sw_src.js').replace('__VERSION__',ver).replace('__APPVER__',str(NOTE_LIST[0]['v'])))
for a,b in (('manifest.webmanifest','manifest.webmanifest'),('LICENSE','LICENSE'),('site_README.md','README.md'),(os.path.join('fonts','OFL.txt'),'FONTS-OFL.txt'),(os.path.join('vendor','LICENSE-jsQR.txt'),'LICENSE-jsQR.txt'),(os.path.join('vendor','LICENSE-qrcode-generator.txt'),'LICENSE-qrcode-generator.txt')):shutil.copy(os.path.join(A,a),os.path.join(D,b))
print('built dist/',ver,f'{len(page)//1024} KB')
