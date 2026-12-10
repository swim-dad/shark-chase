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
    """An arcade setup ends on HOW TO PLAY (ONB-23): close it so the test lands on Home."""
    pg.wait_for_timeout(300)
    if pg.evaluate("!!document.getElementById('htp')&&document.getElementById('htp').open"):pg.click('#htp-go');pg.wait_for_timeout(300)
