"""Meets tab layout (MEETS-03, MEETS-08, MEETS-09): intro (full with no meets, one line after), big Add meet that opens the form in place
with One meet / Team calendar tabs and Close, the goal card (waits, dashed and without Print, until there's a meet
and a race), then the Upcoming meets list. Goals/view phones get no Add meet."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
ST="JSON.parse(localStorage.getItem('sharkchase.v1'))"
seed=json.loads(open(SEED).read())
def load(pg,sched,rows=None,access=None):
    s=dict(seed);s['schedule']=sched
    if rows is not None:s['rows']=rows
    pg.goto(URL);pg.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(s))
    # the computer half runs in plain, which has the two-column Meets (MEETS-10); arcade is a phone-width cabinet (DESK-06)
    if pg.viewport_size['width']>=1024:pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('sharkchase.device')||'{}');d.view='parent';localStorage.setItem('sharkchase.device',JSON.stringify(d))}")
    if access:pg.evaluate("a=>{const d=JSON.parse(localStorage.getItem('sharkchase.device')||'{}');d.access=a;localStorage.setItem('sharkchase.device',JSON.stringify(d))}",access)
    pg.goto(URL+'#meets');pg.reload();pg.wait_for_timeout(700)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    for w,h,tag in((390,844,'phone'),(1280,860,'computer')):
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1);pg.on('pageerror',lambda e:errs.append(str(e)))
        # no meets: full intro, Add meet, waiting sheet card, no list heading
        load(pg,[])
        check(tag+': full intro with no meets','goal date' in pg.inner_text('#mt-intro'),pg.inner_text('#mt-intro'))
        check(tag+': Add meet shown, form closed',pg.is_visible('#mt-open') and pg.is_hidden('#mt-form'))
        check(tag+': sheet waits for a meet','wait' in pg.get_attribute('#mt-sheet','class') and 'Add a meet' in pg.inner_text('#mt-sheet-t') and pg.is_hidden('#mt-print'),pg.inner_text('#mt-sheet-t'))
        check(tag+': no list heading or past toggle',pg.is_hidden('#mt-lh') and pg.is_hidden('#mt-pastbox'))
        pg.screenshot(path=OUT+f'/meets_empty_{tag}.png')
        # order: intro, Add meet, sheet card, heading, list
        ys=pg.evaluate("['mt-intro','mt-open','mt-sheet'].map(i=>document.getElementById(i).getBoundingClientRect().top)")
        check(tag+': intro, Add meet, sheet in order',ys==sorted(ys),ys)
        # open the form, add one meet
        pg.click('#mt-open');pg.wait_for_timeout(150)
        check(tag+': form opens in place, button hides',pg.is_visible('#mt-form') and pg.is_hidden('#mt-open') and pg.is_visible('#mt-date'))
        check(tag+': One meet tab first',pg.get_attribute('#mt-t1','aria-selected')=='true' and pg.is_hidden('#mt-p2'))
        pg.screenshot(path=OUT+f'/meets_form_{tag}.png')
        pg.click('#mt-t2');pg.wait_for_timeout(100)
        check(tag+': Team calendar tab shows the file button',pg.is_visible('#mt-icsbtn') and pg.is_hidden('#mt-p1'))
        pg.screenshot(path=OUT+f'/meets_ics_{tag}.png')
        pg.click('#mt-close');pg.wait_for_timeout(100)
        check(tag+': Close puts the button back',pg.is_hidden('#mt-form') and pg.is_visible('#mt-open'))
        pg.click('#mt-open');pg.wait_for_timeout(100)
        check(tag+': reopens on One meet',pg.is_visible('#mt-p1'))
        pg.fill('#mt-date','2030-03-01');pg.fill('#mt-name','Spring Open');pg.click('#mt-add');pg.wait_for_timeout(300)
        sc=pg.evaluate(ST)['schedule']
        check(tag+': meet saved',len(sc)==1 and sc[0]['meet']=='Spring Open',sc)
        check(tag+': form closes after adding, fields cleared',pg.is_hidden('#mt-form') and pg.is_visible('#mt-open') and pg.input_value('#mt-name')=='')
        check(tag+': intro is one line now',pg.inner_text('#mt-intro').startswith('Your meets set goal dates'),pg.inner_text('#mt-intro'))
        check(tag+': sheet ready with Print',pg.is_visible('#mt-print') and 'wait' not in pg.get_attribute('#mt-sheet','class'))
        check(tag+': it is the goal card, never "meet sheet" (MEETS-08)','Print goal card' in pg.text_content('#mt-print') and 'Goal card' in pg.text_content('#mt-sheet') and 'meet sheet' not in pg.text_content('#v-meets').lower(),pg.text_content('#mt-sheet'))
        pg.evaluate('buildSheet()');check(tag+': printed title says goal card',"'s goal card" in pg.text_content('#print-sheet h1'),pg.text_content('#print-sheet h1'))
        check(tag+': list heading and meet shown',pg.is_visible('#mt-lh') and pg.locator('#mt-list .mt').count()==1)
        ys=pg.evaluate("['mt-intro','mt-open','mt-sheet','mt-lh','mt-list'].map(i=>document.getElementById(i).getBoundingClientRect().top)")
        if tag=='phone':check(tag+': heading sits under the sheet, above the list',ys==sorted(ys),ys)
        else:   # MEETS-10: list on the left, intro, Add meet and goal card in a column on the right
            bx={i:pg.locator('#'+i).bounding_box() for i in ('mt-intro','mt-open','mt-sheet','mt-lh','mt-list')}
            check(tag+': list on the left, Add meet and goal card on the right (MEETS-10)',ys[:3]==sorted(ys[:3]) and ys[3]<ys[4] and abs(ys[3]-ys[0])<4
                  and bx['mt-list']['x']+bx['mt-list']['width']<bx['mt-sheet']['x'] and abs(bx['mt-open']['x']-bx['mt-sheet']['x'])<1 and abs(bx['mt-sheet']['width']-360)<1,bx)
        pg.screenshot(path=OUT+f'/meets_list_{tag}.png')
        # calendar import from the tab closes the form
        pg.click('#mt-open');pg.click('#mt-t2');pg.set_input_files('#mt-ics',ICS);pg.wait_for_timeout(400)
        check(tag+': calendar imported, form closed',len(pg.evaluate(ST)['schedule'])>1 and pg.is_hidden('#mt-form'),pg.inner_text('#t-msg'))
        # meets but no timed races (a swimmer with no rows gets the ready screen, so use a DQ): sheet waits for races
        load(pg,[{'id':'m1','date':'Mar 1, 2030','meet':'Spring Open','where':'','start':''}],rows=[{'id':'r1','date':'Jan 5, 2026','event':'100 Free','meet':'Dual','type':'','time':'DQ','note':''}])
        check(tag+': no races: sheet waits for races','wait' in pg.get_attribute('#mt-sheet','class') and 'Add some races' in pg.inner_text('#mt-sheet-t'),pg.inner_text('#mt-sheet-t'))
        pg.screenshot(path=OUT+f'/meets_noraces_{tag}.png')
        # only past meets: list says so
        load(pg,[{'id':'m0','date':'Jan 5, 2020','meet':'Old Meet','where':'','start':''}])
        check(tag+': only past meets: hint',pg.is_visible('.mt-none') and pg.is_visible('#mt-pastbox'))
        pg.check('#mt-past');pg.wait_for_timeout(100)
        check(tag+': past shown, heading All meets',pg.locator('#mt-list .mt').count()==1 and pg.text_content('#mt-lh')=='All meets',pg.text_content('#mt-lh'))
        # goals phone: no Add meet, sheet still prints
        load(pg,[{'id':'m1','date':'Mar 1, 2030','meet':'Spring Open','where':'','start':''}],access='goals')
        check(tag+': goals phone: no Add meet',pg.is_hidden('#mt-open') and pg.is_hidden('#mt-form'))
        check(tag+': goals phone: Print shown',pg.is_visible('#mt-print'))
        pg.close()
    b.close()
print(errs+bad)
