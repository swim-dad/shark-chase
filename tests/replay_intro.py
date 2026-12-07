import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(1700);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(200)
    pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]');pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');pg.wait_for_timeout(600)
    pg.goto(URL+'#more');pg.wait_for_timeout(500)
    print('replay btn visible',pg.is_visible('#m-replay'))
    pg.click('#m-replay');pg.wait_for_timeout(9000);print('launch shown',pg.is_visible('#launch'));pg.screenshot(path=OUT+'/replay_launch.png')
    pg.click('#l-go');pg.wait_for_timeout(1700);print('onb',pg.is_visible('#onb'))
    for i in range(4):pg.click('#onb-next');pg.wait_for_timeout(700)
    pg.click('#onb-next');pg.wait_for_timeout(400)
    print('back on more',pg.is_visible('#v-more'),'setup hidden',not pg.is_visible('#f-name'),'name kept',pg.inner_text('#ab-team'),'focus',pg.evaluate('document.activeElement.id'))
    pg.reload();pg.wait_for_timeout(800);print('after reload launch hidden',pg.is_hidden('#launch'))
    print(errs)
