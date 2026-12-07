"""Drafts the private word list for the word check (SEC-12). Run it on CJ's computer, where private/ exists:
    python3 tools/private_words.py > /tmp/words.txt
It reads every .json file in private/ (the swimmer's data, and anything another family sent) and prints the names,
places and meet words found there, most frequent first. Cross out common words, then paste what's left into the
PRIVATE_WORDS repo secret (Settings → Secrets and variables → Actions). Never commit the output."""
import json,re,sys,pathlib,collections
ROOT=pathlib.Path(__file__).resolve().parent.parent;PRIV=ROOT/'private'
# words every swim family shares: never useful on the list
COMMON=set('''the and for vs at of in on a an v meet meets dual invitational invite championship championships champs classic
open relay relays high school hs club team varsity jv league section sectional sectionals state states county pool aquatic
aquatics center natatorium ymca y swim swimming dive diving boys girls men women free back breast fly im medley yard yards
scy lcm scm time trial trials prelims finals final day night winter spring summer fall season home away new york ny usa
north south east west central league conference qualifier qualifiers senior junior age group sprint distance practice
note pb pr best goal'''.split())
KEYS={'name','meet','where','note','label','sharkLabel','team','teamName','from','url','by'}
def strings(x,key=''):
    if isinstance(x,dict):
        for k,v in x.items():yield from strings(v,k)
    elif isinstance(x,list):
        for v in x:yield from strings(v,key)
    elif isinstance(x,str) and key in KEYS:yield key,x
if not PRIV.is_dir():sys.exit('No private/ folder here. Run this on the computer that has the swimmer\'s data.')
names=collections.Counter();places=collections.Counter();other=collections.Counter()
def found(f):
    """(key, text) pairs from one file: chosen fields of JSON, every line of CSV/TXT (exports, pasted results)."""
    try:text=f.read_text(encoding='utf-8')
    except Exception:return []
    if f.suffix=='.json':
        try:return list(strings(json.loads(text)))
        except Exception:return []
    return [('',l) for l in text.splitlines()]
for f in sorted(x for x in PRIV.rglob('*') if x.suffix in ('.json','.csv','.txt')):
    for k,s in found(f):
        if k=='by' and re.fullmatch(r'[\d-]*',s):continue   # goal.by is a date; pick.by is a phone name
        if k=='url':
            host=re.sub(r'^(?:https?://)?(?:www\.)?','',s).split('/')[0]
            if host:places[host]+=1
            continue
        if k=='name':
            names[s.strip()]+=1
            for w in s.split():names[w]+=1
        if k=='where' and s.strip():places[s.strip()]+=1
        for w in re.findall(r"[A-Z][\w'.-]{2,}",s):
            if w.lower().strip('.') not in COMMON:(names if k=='name' else other)[w]+=1
print('# Private word list draft (SEC-12). Cross out anything common, then paste the rest into the PRIVATE_WORDS secret.')
print('# Names (swimmers, phones, teams):')
for w,_ in names.most_common():print(w)
print('# Places (meet locations):')
for w,_ in places.most_common():print(w)
print('# Other words from meet names and notes (schools, clubs, towns, coaches): keep the ones that point to you')
for w,_ in other.most_common():
    if w not in names:print(w)
