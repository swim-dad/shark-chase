"""The GOAT celebration: the Sea Stack art with confetti (walkthrough), the See-the-GOAT celebration page, GOAT lanes in the shark chase
(purple with a gold edge, GOAT! sticker, halo, confetti burst) and the New GOAT! banner on Home, which shows once
per beaten shark on this phone and comes back when the sample is reset."""
import os,sys,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(300);pg.click('#l-go');pg.wait_for_timeout(1700)
    # walkthrough: Maya's last meet shows the GOAT celebration scene (ONB-19)
    pg.click('#onb-next');pg.wait_for_timeout(600)
    for _ in range(4):pg.click('#onb-tf-go');pg.wait_for_timeout(300)
    pg.wait_for_timeout(500);g=pg.locator('#onb-tf-goat')
    check('walkthrough GOAT step has the celebration art',g.is_visible() and g.locator('svg').count()==1 and pg.inner_text('.tf-stamp').upper().startswith('GOAT'),g.locator('svg').count())
    check('its ids are unique (otf prefix)',pg.evaluate("[...document.querySelectorAll('#onb-tf-goat [id]')].every(e=>e.id.startsWith('otf'))"))
    pg.screenshot(path=OUT+'/goat_walkthrough.png')
    pg.click('#onb-skip');pg.wait_for_timeout(300)

    pg.click('#f-sample');pg.wait_for_timeout(800)
    check('New GOATs open the Home hero',pg.is_visible('#home-hero') and pg.text_content('#hero-stk')=='2 new GOATs!')
    t=pg.text_content('#hero-pre');check('hero slide names both GOATs',t=='50 Free and 50 Back' and pg.text_content('#hero-big')=='Rare air.',t)
    pg.wait_for_timeout(3200);pg.screenshot(path=OUT+'/goat_banner.png')

    # two new GOATs: the celebration shows a card for each (C)
    pg.click('#hero-act');pg.wait_for_timeout(500)
    check('celebration open',pg.is_visible('#gcel') and pg.text_content('#gc-h')=='Rare air, Nitro.',pg.text_content('#gc-h'))
    check('stamp says 2 new GOATs',pg.is_visible('#gc-stamp') and pg.inner_text('#gc-stamp').replace('\n',' ').upper()=='2 NEW GOATS!',pg.inner_text('#gc-stamp'))
    check('caught two',pg.text_content('#gc-say')=='Most swimmers never catch their shark. You caught two.',pg.text_content('#gc-say'))
    cards=[pg.locator('.gcard').nth(i).inner_text() for i in range(pg.locator('.gcard').count())]
    check('a card per GOAT with the next shark',len(cards)==2 and '27.40' in cards[0] and 'Club champs cuts 27.00' in cards[0] and '0.40s to go' in cards[0]
          and '33.10' in cards[1] and 'USA BB 31.29' in cards[1],cards)
    check('no stats on the celebration',pg.locator('#gcel .av-stats').count()==0)
    check('leaping GOAT with confetti',pg.locator('#gcel .gleap').count()==1 and pg.locator('#gcel .gcf').count()>=40)
    pg.wait_for_timeout(700);pg.screenshot(path=OUT+'/goat_cel_two.png')
    pg.locator('#gc-cards').evaluate('c=>c.scrollLeft=400');pg.wait_for_timeout(300)
    check('dots follow the cards',pg.locator('#gc-dots i').nth(1).get_attribute('class')=='on')
    pg.click('#gc-x');pg.wait_for_timeout(300)
    check('closed, GOAT slide gone',pg.is_hidden('#gcel') and pg.text_content('#hero-stk')!='2 new GOATs!')
    pg.reload();pg.wait_for_timeout(800)
    check('GOAT slide stays gone after reload','GOAT' not in (pg.text_content('#hero-stk') or ''))

    # one new GOAT (A): forget the 50 Back's shark so only the 50 Free is new
    pg.evaluate("localStorage.setItem('sharkchase.goats',JSON.stringify({'50 Back':JSON.parse(localStorage.getItem('sharkchase.goats'))['50 Back']}))")
    pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(800)
    check('hero slide for one GOAT',pg.text_content('#hero-stk')=='New GOAT!' and pg.text_content('#hero-pre')=='50 Free · 27.40' and pg.text_content('#hero-post')=='You beat the 50 Free shark by 0.29s.',pg.inner_text('#home-hero'))
    pg.click('#hero-act');pg.wait_for_timeout(500)
    check('one GOAT: big moment',pg.text_content('#gc-h')=="You're the GOAT!" and pg.is_hidden('#gc-stamp') and pg.is_hidden('#gc-cards'))
    check('eyebrow and time',pg.text_content('#gc-eye')=='50 Free · v. Riverside' and pg.text_content('#gc-time')=='27.40 0.29s faster than your 50 Free shark (USA BB 27.69).',(pg.text_content('#gc-eye'),pg.text_content('#gc-time')))
    check('next shark card',pg.inner_text('#gc-next').replace('\n',' ').split()==['NEXT','50','FREE','SHARK','27.00','Club','champs','cuts','·','0.40s','to','go'],pg.inner_text('#gc-next'))
    pg.wait_for_timeout(700);pg.screenshot(path=OUT+'/goat_cel_one.png')
    # chase: the "Make … your goal?" sheet with Club champs picked (GOAL-10), then save replaces the caught goal
    check('button names the event (LOOK-09)',pg.text_content('#gc-go')=='Chase the next 50 Free shark ›',pg.text_content('#gc-go'))
    pg.click('#gc-go');pg.wait_for_timeout(700)
    check('on the 50 Free page with the sheet open',pg.evaluate('location.hash')=='#event/50%20Free' and pg.is_visible('#gs') and pg.is_hidden('#gcel'))
    check('next shark picked',pg.inner_text('#gs-h')=='Make Club champs cuts (27.00) your 50 Free goal?',pg.inner_text('#gs-h'))
    pg.click('#e-gsave');pg.wait_for_timeout(500)
    g=[x for x in pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).goals") if x['event']=='50 Free']
    check('new goal saved',len(g)==1 and g[0]['shark']=='c:club' and g[0]['target']=='27.00',g)
    check('sheet closed, Club champs is the shark on the ladder',pg.is_hidden('#gs') and 'club champs cuts' in pg.inner_text('#e-ladder .rung.sh').lower(),(pg.is_hidden('#gs'),pg.inner_text('#e-ladder')[:160]))

    # the bear and orca pages still offer their buttons
    pg.evaluate("showAv('bear')");pg.wait_for_timeout(200)
    check('bear page keeps Choose, no See the next beast link (LOOK-20)',pg.is_visible('#av-choose') and pg.locator('#av-other').count()==0 and pg.locator('#avpage .av-fact .av-fi').count()==1)
    pg.click('#av-back')

    # put Nitro back for the lane checks
    pg.goto(URL+'#home');pg.wait_for_timeout(300);pg.click('#sb-reset');pg.wait_for_timeout(600)

    # shark chase lanes
    pg.goto(URL+'#home');pg.wait_for_timeout(400);pg.click('#h-vchase');pg.wait_for_timeout(600)
    g=pg.locator('#home-pool .plane.goat')
    evs=[g.nth(i).get_attribute('data-ev') for i in range(g.count())]
    check('GOAT lanes styled',sorted(evs)==['50 Back','50 Free'],evs)
    check('GOAT! sticker on GOAT lanes only',pg.locator('#home-pool .gstk').count()==2)
    check('halo and speed lines',pg.locator('#home-pool .ghalo').count()==2 and pg.locator('#home-pool .spd').count()==6)
    check('confetti burst',pg.locator('#home-pool .plane.goat .conf').count()==48,pg.locator('#home-pool .plane.goat .conf').count())
    check('beast lane not purple',pg.locator('#home-pool .plane[data-ev="100 Free"]').get_attribute('class')=='plane')
    pg.wait_for_timeout(2600);pg.screenshot(path=OUT+'/goat_lanes.png')
    pg.goto(URL+'#event/50%20Free');pg.wait_for_timeout(2600)
    check('event page GOAT lane',pg.locator('#e-pool .plane.goat .gstk').count()==1)
    pg.locator('#e-chase').screenshot(path=OUT+'/goat_event_lane.png')

    # reset sample: the banner comes back
    pg.goto(URL+'#home');pg.wait_for_timeout(300);pg.click('#sb-reset');pg.wait_for_timeout(600)
    check('GOAT slide back after Reset sample',pg.text_content('#hero-stk')=='2 new GOATs!')

    # a view-only phone celebrates but has no goal buttons
    pg.goto(URL+'#sync');pg.wait_for_timeout(200);pg.check('input[name=acc][value=view]');pg.wait_for_timeout(200)
    pg.evaluate("localStorage.removeItem('sharkchase.goats')");pg.goto(URL+'#home');pg.reload();pg.wait_for_timeout(800);pg.click('#hero-act');pg.wait_for_timeout(400)
    check('view-only: no goal buttons',pg.is_visible('#gcel') and all(not pg.locator('#gcel .gc-go').nth(i).is_visible() for i in range(pg.locator('#gcel .gc-go').count())))
    pg.click('#gc-x');pg.goto(URL+'#sync');pg.wait_for_timeout(200);pg.check('input[name=acc][value=full]')

    # reduced motion: no burst, everything still visible
    rm=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    rm.goto(URL);rm.evaluate("s=>localStorage.setItem('sharkchase.v1',s)",json.dumps(pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1'))")))
    rm.goto(URL+'#event/50%20Free');rm.reload();rm.wait_for_timeout(800)
    check('reduced motion: GOAT lane still, no confetti burst',rm.locator('#e-pool .ppack.still').count()==1 and rm.locator('#e-pool .conf').count()==0)
    b.close()
print('failed:',bad) if bad else None
print(errs if not bad else ['checks failed'])
