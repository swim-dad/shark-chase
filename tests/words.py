"""Word check (SEC-12), no browser: tools/word_check.py finds a listed word (any case, whole words, phrases across
spaces), never prints it, passes with no list, and the drafted list comes from private/ only."""
import os,sys,subprocess,uuid;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from _common import *
sys.path.insert(0,str(ROOT/'tools'));import word_check as wc
bad=[]
def check(label,ok,got=''):
    print(('ok  ' if ok else 'FAIL'),label,'' if ok else got)
    if not ok:bad.append(label)
hits=wc.scan(['nitro'])
check('finds a listed word in any case',any(f=='app/sample.js' for f,n in hits),hits[:3])
part='Ni'+'tr'   # part of a sample name, split so this file doesn't contain it as a word
check('whole words only',not wc.scan([part]))
check('phrases match across spaces',bool(wc.pattern(['Away Pool']).search('at  away\tpool today')))
check('comments and blank lines are not words',wc.words('# Nitro\n\n Sam \n')==['Sam'])
run=lambda env:subprocess.run([sys.executable,str(ROOT/'tools'/'word_check.py')],capture_output=True,text=True,env={**os.environ,**env})
r=run({'PRIVATE_WORDS':'Nitro'})
check('fails on a match',r.returncode==1,r.stdout)
check('never prints the word',r.stdout.lower().count('nitro')==0,r.stdout)
check('a phrase wrapped over two lines still matches',bool(wc.pattern(['Away Pool']).search('swam at Away\nPool')))
r=run({'PRIVATE_WORDS':'Nitro','GITHUB_ACTIONS':'true'})
check('in CI the places are not listed (public log)',r.returncode==1 and 'sample.js' not in r.stdout,r.stdout)
r=run({'PRIVATE_WORDS':'Nitro','GITHUB_ACTIONS':''})
check('on a computer the places are listed',r.returncode==1 and 'app/sample.js:' in r.stdout,r.stdout)
r=run({'PRIVATE_WORDS':''})
check('passes with a note when no list is set',r.returncode==0 and 'skipped' in r.stdout,r.stdout)
r=run({'PRIVATE_WORDS':uuid.uuid4().hex})   # a word that appears nowhere, not even here
check('passes when nothing matches',r.returncode==0,r.stdout)
print(bad)
