"""Shared paths for the browser tests. Tests drive dist/index.html in Chromium via Playwright.
Setup once:  pip install playwright && python -m playwright install chromium
To use an installed Chrome instead, set CHROME=/path/to/chrome."""
import os,sys,pathlib
TESTS=pathlib.Path(__file__).resolve().parent
ROOT=TESTS.parent
URL=(ROOT/'dist'/'index.html').as_uri()
OUT=str(TESTS/'out');os.makedirs(OUT,exist_ok=True)          # screenshots land here
PRIV=ROOT/'private'
ROWS=str(PRIV/'em_rows.json') if (PRIV/'em_rows.json').exists() else str(TESTS/'fixtures'/'sample_rows.json')
SEED=str(PRIV/'em_seed.json') if (PRIV/'em_seed.json').exists() else str(TESTS/'fixtures'/'sample_seed.json')
ICS=str(TESTS/'fixtures'/'sample.ics')
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}

def htp_done(pg):
    """A new device's setup ends on HOW TO PLAY and Get started (arcade) or Get started (plain) (ONB-26): close it so the test lands on Home."""
    pg.wait_for_timeout(300)
    if pg.evaluate("!!document.getElementById('htp')&&document.getElementById('htp').open"):pg.evaluate("document.getElementById('htp').close()");pg.wait_for_timeout(300)

def goal_sheet(pg):
    """Open the event page's goal sheet (GOAL-38): Change goal, the road's Pick a meet or date, or Pick your next shark."""
    pg.locator('#e-rdq,.gm-pick,#e-chg:not([hidden])').first.click();pg.wait_for_timeout(300)

def goal_date(pg,days=56):
    """Give the open goal sheet a goal meet (the first offered), else a date `days` ahead (GOAL-38: Save waits for one)."""
    import datetime as dt
    v=pg.eval_on_selector('#e-gm',"s=>[...s.options].map(o=>o.value).filter(v=>v&&v!=='date')")
    if v:pg.select_option('#e-gm',v[0])
    else:pg.select_option('#e-gm','date');pg.fill('#e-by',(dt.date.today()+dt.timedelta(days=days)).isoformat());pg.dispatch_event('#e-by','change')
    pg.wait_for_timeout(100)

def own_time(pg):
    """In the open goal sheet: + Your own time or cuts → My own time."""
    pg.click('#e-ladd');pg.click('.rung-add [data-gk=time]');pg.wait_for_timeout(200)
