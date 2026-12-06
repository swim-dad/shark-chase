import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
from playwright.sync_api import sync_playwright
import json
def setup(pg,restore=None):
    pg.goto(URL);pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(200)
    if restore: pg.set_input_files('#f-restore',restore);pg.wait_for_timeout(400)
    else:
        pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]');pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');pg.wait_for_timeout(300)
def rows(pg):return pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).rows")
def goals(pg):return pg.evaluate("JSON.parse(localStorage.getItem('sharkchase.v1')).goals")
def send_file(pg,path):
    pg.goto(URL+'#sync');pg.wait_for_timeout(200)
    with pg.expect_download() as d: pg.click('#s-send')
    d.value.save_as(path)
def copy_code(pg):
    pg.goto(URL+'#sync');pg.wait_for_timeout(200);pg.click('#s-copy');pg.wait_for_timeout(400)
    v=pg.input_value('#s-codeout') if pg.is_visible('#s-codeout') else pg.evaluate("navigator.clipboard.readText()")
    return v
REVIEWS=[]
def review(pg,shot=None):
    if pg.is_visible('#rv'):
        REVIEWS.append(pg.inner_text('#rv-body'))
        if shot:pg.screenshot(path=OUT+'/'+shot)
        pg.click('#rv-save');pg.wait_for_timeout(400)
def paste_code(pg,code,shot=None):
    pg.goto(URL+'#sync');pg.wait_for_timeout(200);pg.fill('#s-paste',code);pg.click('#s-merge');pg.wait_for_timeout(400);review(pg,shot);return pg.inner_text('#s-result')
def edit(pg,rid,**kw):
    pg.goto(URL+'#races');pg.wait_for_timeout(300);pg.click(f'.race[data-id="{rid}"]');pg.wait_for_timeout(150)
    for k,v in kw.items():pg.fill('#ed-'+k,v)
    pg.click('#ed-save');pg.wait_for_timeout(250)
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME);errs=[]
    A=b.new_context(viewport={'width':390,'height':844},accept_downloads=True,permissions=['clipboard-read','clipboard-write']).new_page()
    B=b.new_context(viewport={'width':390,'height':844},accept_downloads=True,permissions=['clipboard-read','clipboard-write']).new_page()
    for pg in (A,B):pg.on('pageerror',lambda e:errs.append(str(e)))
    # parent phone: set up, import Sam's races, name it, send to Sam
    setup(A);A.goto(URL+'#sync');A.wait_for_timeout(200);A.fill('#d-name',"Mom's phone");A.press('#d-name','Tab')
    A.set_input_files('#m-import',ROWS);A.wait_for_timeout(400);print('A import:',A.inner_text('#s-result'))
    send_file(A,OUT+'/A1.json')
    # Sam's phone: restore from Mom's file, name it, restrict to goals+notes with a PIN
    setup(B,OUT+'/A1.json');B.goto(URL+'#sync');B.wait_for_timeout(300);print('B rows after restore:',len(rows(B)),'peers:',B.inner_text('#d-peers'))
    B.fill('#d-name',"Sam's phone");B.press('#d-name','Tab')
    B.check('input[name=acc][value=goals]');B.wait_for_timeout(200)
    print('B access:',B.evaluate("document.body.dataset.access"),'| Add tab visible:',B.is_visible('.tabbar a[data-v=add]'),'| Erase visible:',B.is_visible('#m-wipe'))
    B.goto(URL+'#add');B.wait_for_timeout(200);print('B #add redirects to:',B.evaluate('location.hash'))
    R=rows(A);X=next(r for r in R if r['event']=='100 Free' and ':' in r['time'] and r['time']!='1:09.20');Y=next(r for r in R if r['event']=='50 Back');W=next(r for r in R if r['event']=='200 Back')
    B.goto(URL+'#races');B.wait_for_timeout(300);B.click(f'.race[data-id="{X["id"]}"]');B.wait_for_timeout(150)
    print('B dialog:',B.inner_text('#ed-h'),'| time disabled:',B.is_disabled('#ed-time'),'| note enabled:',B.is_enabled('#ed-note'),'| delete visible:',B.is_visible('#ed-del'))
    B.fill('#ed-note','felt strong, fast turns');B.click('#ed-save');B.wait_for_timeout(250)
    edit(B,W['id'],note="Sam's note")
    B.goto(URL+'#event/200%20IM');B.wait_for_timeout(400);B.click('#e-ladd');B.click('.rung-add [data-pick=time]');B.wait_for_timeout(150);B.locator('.pick').nth(1).click();B.click('#e-gsave');B.wait_for_timeout(250);print('B goals:',[(g['event'],g['target']) for g in goals(B)])
    # meanwhile Mom: fix X's time, delete Y, add Z, also edit W's note (a real conflict, but later than Sam)
    edit(A,X['id'],time='1:09.20')
    A.goto(URL+'#races');A.wait_for_timeout(300);A.click(f'.race[data-id="{Y["id"]}"]');A.click('#ed-del');A.wait_for_timeout(200)
    A.goto(URL+'#add');A.wait_for_timeout(200);A.fill('#a-date','2026-11-29');A.select_option('#a-ev','50 Free');A.fill('#a-time','28.50');A.fill('#a-meet','Turkey Trot');A.click('#a-add');A.wait_for_timeout(200)
    edit(A,W['id'],note="Mom's note")
    # Sam sends by text, Mom pastes
    code=copy_code(B);print('code length:',len(code),code[:14])
    print('A got:',paste_code(A,code,'sync_review_note.png'));print('review:',REVIEWS[-1:] if REVIEWS else 'none')
    RA={r['id']:r for r in rows(A)}
    print('A check: X time',RA[X['id']]['time'],'note',repr(RA[X['id']].get('note')),'| Y gone',Y['id'] not in RA,'| W note',repr(RA[W['id']].get('note')),'| goals',[(g['event'],g['target']) for g in goals(A)])
    # Mom sends back by file, Sam opens it
    send_file(A,OUT+'/A2.json')
    B.goto(URL+'#sync');B.wait_for_timeout(200);B.set_input_files('#s-file',OUT+'/A2.json');B.wait_for_timeout(300);B.click('#s-check');B.wait_for_timeout(400);review(B);print('B got:',B.inner_text('#s-result'))
    RB={r['id']:r for r in rows(B)}
    print('B check: X',RB[X['id']]['time'],repr(RB[X['id']].get('note')),'| Y gone',Y['id'] not in RB,'| Z present',any(r['meet']=='Turkey Trot' for r in RB.values()),'| W note',repr(RB[W['id']].get('note')),'| count A/B',len(RA)+0,len(RB))
    # sync again: nothing new
    print('A again:',paste_code(A,copy_code(B)))
    B.goto(URL+'#sync');B.wait_for_timeout(200);B.check('input[name=acc][value=full]');B.wait_for_timeout(200);print('B access now:',B.evaluate("document.body.dataset.access"),B.is_visible('.tabbar a[data-v=add]'))
    B.screenshot(path=OUT+'/sync_more.png',full_page=True)
    print('errors',errs)
