"""Results (MEETS-14, MEETS-12, LOOK-24) and the computer's page widths (DESK-06, MEETS-10, MORE-07).
All events: a card per meet, two across on a computer in plain (MEETS-14), newest first. One event picked: a plain list (date, meet, time)
with Date and Time sort buttons on every device; Time sorts fastest first, tap again for slowest; Date newest first, tap
again for oldest; DQ/NS rows stay at the bottom of a time sort. The fastest swim is tagged PR, never Best.
On a computer every tab has the same left and right edges as Home (plain's 720px column)."""
import os,sys,re;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
box=lambda pg,s:pg.locator(s).bounding_box()
def secs(t):
    m=re.fullmatch(r'(?:(\d+):)?(\d+(?:\.\d+)?)',t.strip());return None if not m else int(m.group(1) or 0)*60+float(m.group(2))
ROWS_JS="[...document.querySelectorAll('#r-list .race')].map(b=>[b.querySelector('.rs-dt')?.textContent||'',b.querySelector('.tm').textContent,!!b.querySelector('.tag')])"
def sample(pg):
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(300);pg.click('#f-sample');pg.wait_for_timeout(1200)
    pg.evaluate("document.getElementById('toast').hidden=true")
def ts(d):   # 'Dec 3, 2026' -> sortable
    import datetime;return datetime.datetime.strptime(d,'%b %d, %Y')
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':1280,'height':900},device_scale_factor=1);pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:600]))
    sample(pg);pg.click('#sb-view');pg.wait_for_timeout(500)   # plain: the computer's full layouts (arcade is a phone-width cabinet, DESK-06)
    # DESK-06: same edges on every tab
    edges={}
    for h in ('home','goals','meets','races','team','add','more','sync'):
        pg.evaluate(f"location.hash='#{h}'");pg.wait_for_timeout(400)
        edges[h]=pg.evaluate("(()=>{const v=[...document.querySelectorAll('.views>section')].find(s=>!s.hidden&&s.offsetParent).getBoundingClientRect();return [Math.round(v.left),Math.round(v.right)]})()")
    check('every tab has the same left and right edges (DESK-06)',len(set(map(tuple,edges.values())))==1 and edges['home']==[280,1000],edges)
    # MEETS-14: cards three across
    pg.evaluate("location.hash='#races'");pg.wait_for_timeout(400)
    xs=sorted({round(pg.locator('#r-list .meet').nth(i).bounding_box()['x']) for i in range(6)})
    check('all events: a card per meet, two across in the 720px column (MEETS-14)',len(xs)==2 and xs[0]==280,xs)
    c0,c1=box(pg,'#r-list .meet:nth-child(1)'),box(pg,'#r-list .meet:nth-child(2)')
    d0,d1=pg.text_content('#r-list .meet:nth-child(1) .meet-h span'),pg.text_content('#r-list .meet:nth-child(2) .meet-h span')
    check('newest meet first, left to right',c0['y']==c1['y'] and c1['x']>c0['x'] and ts(d0)>=ts(d1),(d0,d1))
    check('no sort buttons with all events',pg.locator('#r-list .rs-b').count()==0)
    tags=pg.locator('#r-list .race .tag').all_text_contents()
    check('the fastest swim is tagged PR, never Best (LOOK-24)',tags and all(t=='PR' for t in tags),tags)
    pg.screenshot(path=OUT+'/results_cards.png')
    # MEETS-12: one event
    pg.select_option('#r-ev','200 IM');pg.wait_for_timeout(300)
    check('one event: a plain list, 720px wide, no meet cards',pg.locator('#r-list .meet').count()==0 and abs(box(pg,'#r-list')['width']-720)<1,box(pg,'#r-list'))
    check('Date button on, newest first',pg.get_attribute('[data-rs=date]','aria-pressed')=='true' and 'Newest first' in pg.text_content('[data-rs=date]'),pg.text_content('#r-list .rs-h'))
    r=pg.evaluate(ROWS_JS);dates=[ts(x[0]) for x in r]
    check('rows newest first, each with its date',dates==sorted(dates,reverse=True) and len(r)>3,r)
    pg.screenshot(path=OUT+'/results_one_event.png')
    pg.click('[data-rs=time]');pg.wait_for_timeout(200)
    r=pg.evaluate(ROWS_JS);t=[secs(x[1]) for x in r];good=[x for x in t if x is not None]
    check('Time: fastest first',pg.get_attribute('[data-rs=time]','aria-pressed')=='true' and 'Fastest first' in pg.text_content('[data-rs=time]') and good==sorted(good) and t[:len(good)]==good,r)
    check('DQ / NS rows at the bottom',any(x is None for x in t) and all(x is None for x in t[len(good):]),r)
    check('PR tag on the fastest',r[0][2] and sum(x[2] for x in r)==1,r)
    check('the button keeps focus after sorting',pg.evaluate("document.activeElement.dataset.rs")=='time')
    pg.click('[data-rs=time]');pg.wait_for_timeout(200)
    r=pg.evaluate(ROWS_JS);t=[secs(x[1]) for x in r];good=[x for x in t if x is not None]
    check('Time again: slowest first, DQ / NS still last','Slowest first' in pg.text_content('[data-rs=time]') and good==sorted(good,reverse=True) and t[:len(good)]==good,r)
    pg.screenshot(path=OUT+'/results_slowest.png')
    pg.click('[data-rs=date]');pg.wait_for_timeout(200)
    check('Date: back to newest first','Newest first' in pg.text_content('[data-rs=date]') and pg.text_content('[data-rs=time]').strip()=='Time')
    pg.click('[data-rs=date]');pg.wait_for_timeout(200)
    dates=[ts(x[0]) for x in pg.evaluate(ROWS_JS)]
    check('Date again: oldest first','Oldest first' in pg.text_content('[data-rs=date]') and dates==sorted(dates),dates)
    pg.click('#r-list .race >> nth=0');pg.wait_for_timeout(300)
    check('a row still opens the race to edit',pg.is_visible('#ed'));pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    pg.select_option('#r-ev','');pg.wait_for_timeout(200)
    check('back to all events: cards again',pg.locator('#r-list .meet').count()>3 and pg.locator('#r-list .rs-b').count()==0)
    # MEETS-10 and MORE-07
    pg.evaluate("location.hash='#meets'");pg.wait_for_timeout(400)
    l,s=box(pg,'#mt-list'),box(pg,'#mt-sheet')
    check('Meets: list on the left, goal card on the right (MEETS-10)',l['x']==280 and s['x']+s['width']==1000 and l['x']+l['width']<s['x'],(l,s))
    pg.evaluate("location.hash='#more'");pg.wait_for_timeout(400)
    a,k=box(pg,'#m-view'),box(pg,'#m-about')
    check('Settings: cards in two columns (MORE-07)',a['x']==280 and k['x']>600 and k['x']+k['width']<=1001,(a,k))
    pg.screenshot(path=OUT+'/settings_two_cols.png')
    # phone: the same list and buttons, no cards
    pp=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);pp.on('pageerror',lambda e:errs.append(str(e)))
    sample(pp);pp.evaluate("location.hash='#races'");pp.wait_for_timeout(400)
    check('phone: all events still a list by meet',pp.evaluate("getComputedStyle(document.getElementById('r-list')).display")=='block')
    pp.select_option('#r-ev','50 Free');pp.wait_for_timeout(300);pp.click('[data-rs=time]');pp.wait_for_timeout(200)
    hb=[box(pp,s) for s in ('[data-rs=date]','[data-rs=time]')]
    check('phone: sort buttons fit on one row',abs(hb[0]['y']-hb[1]['y'])<1 and hb[1]['x']+hb[1]['width']<=390-15,hb)
    t=[secs(x[1]) for x in pp.evaluate(ROWS_JS)];g=[x for x in t if x is not None]
    check('phone: Time sorts fastest first',g==sorted(g) and len(g)>3,t)
    pp.screenshot(path=OUT+'/results_one_event_phone.png')
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
