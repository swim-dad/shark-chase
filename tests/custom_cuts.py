import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
PASTE="""Indiana HSAA Sectional Qualifying Times - Boys
200 Yard Medley Relay  1:41.89
200 Yard Freestyle   1:47.19
200 Yard IM          2:01.49
50 Yard Freestyle    22.39
100 Yard Butterfly   54.19
100 Yard Freestyle   49.29
500 Yard Freestyle   4:55.09
200 Yard Freestyle Relay 1:31.59
100 Yard Backstroke
55.99
100 Yard Breaststroke	1:02.79	1:12.49
400 Yard Freestyle Relay 3:22.19"""
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(1700);pg.click('#l-go');pg.wait_for_timeout(500)
    pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]')
    pg.evaluate("document.querySelector('.su-opts').open=true")   # the default goal sits under More options (SETUP-11)
    pg.click('#cs-add');pg.fill('#cs-name','Indiana HS Sectionals');pg.fill('#cs-paste',PASTE);pg.wait_for_timeout(500)
    print('msg:',pg.inner_text('#cs-msg'))
    got={e:pg.input_value(f'#cs-{e.replace(" ","-")}') for e in ['50 Free','100 Free','200 Free','500 Free','100 Back','100 Breast','100 Fly','200 IM']}
    print(got)
    pg.locator('#shark-field').screenshot(path=OUT+'/cs_editor.png')
    pg.click('#cs-save');pg.wait_for_timeout(200)
    print('target:',pg.input_value('#f-target'),'list:',pg.inner_text('#cs-list'))
    pg.locator('#shark-field').screenshot(path=OUT+'/cs_saved.png')
    # second set, then edit + delete it
    pg.click('#cs-add');pg.fill('#cs-name','Club champs');pg.fill('#cs-paste','100 Free 55.00');pg.wait_for_timeout(450);pg.click('#cs-save');pg.wait_for_timeout(150)
    pg.click('.cs-edit >> nth=1');pg.click('#cs-del');pg.wait_for_timeout(150);print('after delete target:',pg.input_value('#f-target'),'| list:',pg.inner_text('#cs-list'))
    pg.select_option('#f-target',label='Indiana HS Sectionals')
    pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');htp_done(pg);pg.wait_for_timeout(400)
    print('ready:',pg.inner_text('#r-facts').replace('\n',' | ')[:260])
    pr=pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).profile");print('saved:',pr['target'],pr['sharks'])
    pg.goto(URL+'#more');pg.wait_for_timeout(300);pg.set_input_files('#m-import',ROWS);pg.wait_for_timeout(400)
    pg.goto(URL+'#event/100%20Free');pg.wait_for_timeout(600);print('status:',pg.inner_text('#e-status'),'| ladder:',pg.inner_text('#e-ladder').replace('\n',' '));pg.screenshot(path=OUT+'/cs_event.png')
    pg.goto(URL+'#team');pg.wait_for_timeout(300);pg.evaluate("document.getElementById('m-std').scrollIntoView()");pg.wait_for_timeout(200);print('std head:',pg.inner_text('#m-std tr'));print('home:',pg.evaluate("document.getElementById('home-std').textContent"))
    pg.goto(URL+'#team');pg.wait_for_timeout(400);print('more facts:',pg.inner_text('#m-facts').replace('\n',' | ')[:200])
    print(errs)
