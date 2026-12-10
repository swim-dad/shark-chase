"""Backup reminder on Home and the backup status in Settings (MORE-01, MORE-03); install help hides on file://."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
url=URL
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME)
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.evaluate("""localStorage.setItem('sharkchase.v1',JSON.stringify({v:1,profile:{name:'Sam',birth:'2012-04',sex:'boys',state:'ny',customCuts:null,course:'SCY',target:'B',beastPct:3},rows:[],goals:[],schedule:[]}))""")
    pg.goto(url+'#more');pg.wait_for_timeout(300);pg.set_input_files('#m-import',ROWS);pg.wait_for_timeout(300)
    print('bkstat',pg.inner_text('#m-bkstat'))
    pg.goto(url+'#home');pg.reload();pg.wait_for_timeout(400)
    # the backup reminder is Home's one notice (HOME-35, MORE-03); Strengths is parked (STR-L01)
    bk=pg.locator('#par-home [data-go=bk]');print('reminder',bk.is_visible());assert bk.is_visible()
    pg.screenshot(path=OUT+'/s_bk.png')
    with pg.expect_download() as d: bk.click()
    pg.wait_for_timeout(300);pg.goto(url+'#home');pg.wait_for_timeout(300);print('after backup visible',bk.count());assert bk.count()==0
    pg.goto(url+'#more');pg.wait_for_timeout(200);print('bkstat',pg.inner_text('#m-bkstat'),'install hidden on file://',pg.is_hidden('#m-install'))
    print(errs)
