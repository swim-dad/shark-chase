import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
# Walk every screen at several widths; report overlapping controls and horizontal overflow.
from playwright.sync_api import sync_playwright
import json,sys
JS=r"""
(()=>{const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.closest('[hidden]')&&e.offsetParent!==null||s.position==='fixed'};
 const sel='input:not([type=checkbox]):not([type=radio]),select,textarea,button,a.btn,.pick,.chip,.seg2 button,.tabbar a,.field>label,.legend,.race,.mt-x,.srow,.okbtn,.chk,.err:not(:empty)';
 const dlg=document.querySelector('dialog[open]');const els=[...document.querySelectorAll(sel)].filter(e=>vis(e)&&!e.closest('#launch')&&!e.closest('.tabbar')&&!e.closest('.appbar')&&!e.closest('#toast')&&!(e.closest('details:not([open])')&&!e.matches('summary'))&&(!dlg||dlg.contains(e)));
 const out=[];const W=document.documentElement.clientWidth;
 const name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''))+(e.textContent?' "'+e.textContent.trim().slice(0,18)+'"':'');
 const inScroller=e=>{for(let a=e.parentElement;a;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='auto'||o==='scroll')return true}return false};
 els.forEach(e=>{const r=e.getBoundingClientRect();if((r.right>W+1||r.left<-1)&&!inScroller(e))out.push(['overflow',name(e),Math.round(r.left),Math.round(r.right),W])});
 for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i],b=els[j];if(a.contains(b)||b.contains(a))continue;
   const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();const ox=Math.min(p.right,q.right)-Math.max(p.left,q.left),oy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
   if(ox>2&&oy>2)out.push(['overlap',name(a),name(b),Math.round(ox),Math.round(oy)])}
 if(document.documentElement.scrollWidth>W+1)out.push(['page-scrollx',document.documentElement.scrollWidth,W]);
 return out})()
"""
widths=[int(x) for x in sys.argv[1:]] or [320,360,390,430,768,1024,1440]
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME)
    for w in widths:
        ctx=b.new_context(viewport={'width':w,'height':900});pg=ctx.new_page()
        res={}
        pg.goto(URL);pg.wait_for_timeout(300)
        pg.click('#l-go');pg.wait_for_timeout(1700);pg.click('#onb-skip');pg.wait_for_timeout(200)
        res['setup']=pg.evaluate(JS)
        pg.select_option('#f-state','custom');pg.wait_for_timeout(100);pg.evaluate("document.querySelectorAll('#setup details').forEach(d=>d.open=true)");res['setup+custom']=pg.evaluate(JS)
        pg.select_option('#f-state','ny');pg.fill('#f-name','Sam');pg.select_option('#f-bmon','04');pg.select_option('#f-byear','2012');pg.check('input[value=boys]');pg.check('input[name=who][value=swimmer]');pg.click('button[type=submit]');pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('r-usa').open=true");res['ready']=pg.evaluate(JS)
        pg.click('#r-add');pg.wait_for_timeout(300);res['add-one']=pg.evaluate(JS)
        pg.fill('#a-time','zz');pg.click('#a-add');pg.wait_for_timeout(100);res['add-one-errors']=pg.evaluate(JS)
        pg.goto(URL+'#more');pg.wait_for_timeout(200);pg.set_input_files('#m-import',ROWS);pg.wait_for_timeout(300);pg.evaluate("document.getElementById('toast').hidden=true")
        pg.goto(URL+'#add');pg.wait_for_timeout(200);pg.click('#t-paste');pg.evaluate("document.querySelector('.how').open=true");res['paste']=pg.evaluate(JS)
        pg.fill('#b-text',"Sectional Championships\nFeb 14, 2026\n50 Y Free\t24.88\n100 Y Back\t1:04.12\n200 Free 2:11:32 Section Champs Feb 15, 2026\n100 Free x1:13.37 Bad");pg.click('#b-read');pg.wait_for_timeout(200);res['paste-preview']=pg.evaluate(JS)
        pg.goto(URL+'#home');pg.wait_for_timeout(300);res['home-chase']=pg.evaluate(JS)
        pg.click('#h-vcards');pg.wait_for_timeout(200);res['home-cards']=pg.evaluate(JS)
        pg.click('#h-vstr');pg.wait_for_timeout(200);res['home-strengths']=pg.evaluate(JS)
        pg.click('#h-vcards')
        pg.goto(URL+'#event/200%20IM');pg.wait_for_timeout(400);res['event']=pg.evaluate(JS)
        pg.click('#e-ladd');pg.wait_for_timeout(100);res['event-ladder-add']=pg.evaluate(JS)
        pg.click('.rung-add [data-pick=time]');pg.wait_for_timeout(150);pg.locator('#e-dates .chip').nth(2).click();pg.locator('.pick').nth(1).click();pg.wait_for_timeout(100);res['event-sheet']=pg.evaluate(JS)
        pg.click('#e-gsave');pg.wait_for_timeout(200);res['event-goal']=pg.evaluate(JS)
        pg.click('#e-vchart');pg.wait_for_timeout(200);res['event-chart']=pg.evaluate(JS)
        pg.click('#e-dlink');pg.fill('#e-dream','2:20.00');pg.click('#e-dgo');pg.wait_for_timeout(200);res['event-dream']=pg.evaluate(JS)
        pg.click('#e-dsave');pg.wait_for_timeout(200);res['event-dream-rung']=pg.evaluate(JS)
        pg.goto(URL+'#races');pg.wait_for_timeout(300);res['races']=pg.evaluate(JS)
        pg.locator('.race').first.click();pg.wait_for_timeout(200);res['edit-dialog']=pg.evaluate(JS);pg.keyboard.press('Escape')
        pg.goto(URL+'#meets');pg.wait_for_timeout(200);pg.click('#mt-open');pg.fill('#mt-date','2026-12-19');pg.fill('#mt-name','Winter Invitational at the Lakeview Academy Natatorium');pg.click('#mt-add');pg.wait_for_timeout(200);res['meets']=pg.evaluate(JS)
        pg.click('#mt-open');pg.wait_for_timeout(100);res['meets-form']=pg.evaluate(JS);pg.click('#mt-t2');pg.wait_for_timeout(100);res['meets-ics']=pg.evaluate(JS)
        pg.goto(URL+'#more');pg.wait_for_timeout(200);pg.click('#m-wipe');res['more']=pg.evaluate(JS)
        bad={k:v for k,v in res.items() if v}
        print(f'== {w}px:',json.dumps(bad) if bad else 'clean')
        ctx.close()
