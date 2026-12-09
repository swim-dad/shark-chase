"""Ledger check for DECISIONS.md (no browser). Fails on:
- an ID used for more than one row (e.g. two PRs both added HOME-11 from the same main),
- a malformed row (wrong number of cells, unknown area prefix, bad ID format, unknown status),
- a Replaced row pointing at an ID that isn't a current decision,
- an ID cited in app/, tests/, build.py or CLAUDE.md that doesn't exist or has been replaced,
- an ID cited inside DECISIONS.md that doesn't exist.
BACKLOG.md (ideas for later, <AREA>-Lnn IDs) is checked with it: IDs unique across both files, rows well formed, each
idea under its own area's section (or New), statuses idea/shaped/parked/ruled out, Built rows pointing at current
decisions, Renumbered rows pointing at backlog IDs, and citations of backlog IDs that exist. An old LATER-NN that was
renumbered may still be cited in the two ledger files (history), but not in code, tests or CLAUDE.md.
Open-question IDs (Q-NN) are only checked for duplicates: answered questions leave the table but stay in the Log,
and "Q-68" is also SVG path data.
Prints the problems; the last line is [] when clean."""
import re,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
text=(ROOT/'DECISIONS.md').read_text()
bad=[]
cells=lambda l:[c.strip() for c in re.split(r'(?<!\\)\|',l.strip())[1:-1]]

# section of every line, so each table is checked with its own shape
sec=None;rows=[]  # (line no, section, cells)
for n,l in enumerate(text.splitlines(),1):
    if l.startswith('## '):sec=l[3:].strip();continue
    if l.startswith('|') and not re.match(r'\|\s*-',l) and not l.startswith('| ID ') and not l.startswith('| Prefix '):
        rows.append((n,sec,cells(l)))

prefixes={c[0] for _,s,c in rows if s=='Areas'}
if not prefixes:bad.append('no Areas table')
areas={p for p in prefixes}
seen={};current=set();replaced={};others=set()
for n,s,c in rows:
    if s=='Areas':continue
    rid=c[0] if c else ''
    if rid in seen:bad.append(f'line {n}: {rid} is used twice (also line {seen[rid]}); renumber the newer one');continue
    seen[rid]=n
    if s=='Later':
        if not re.fullmatch(r'LATER-\d{2,}',rid) or len(c)!=5:bad.append(f'line {n}: bad Later row {rid!r}')
        others.add(rid)
    elif s=='Open questions':
        if not re.fullmatch(r'Q-\d{2,}',rid) or len(c)!=3:bad.append(f'line {n}: bad open question {rid!r}')
        others.add(rid)
    elif s=='Replaced':
        if len(c)!=4:bad.append(f'line {n}: bad Replaced row {rid!r}');continue
        replaced[rid]=(n,c[2])
    elif s=='In progress' or s=='Log' or s is None:continue
    else:
        m=re.fullmatch(r'([A-Z]+)-(\d{2,})',rid)
        if not m:bad.append(f'line {n}: bad ID {rid!r}');continue
        if m.group(1) not in areas:bad.append(f'line {n}: {rid} uses a prefix missing from the Areas table')
        if not s.startswith(m.group(1)+' '):bad.append(f'line {n}: {rid} is under "{s}"')
        if len(c)!=7:bad.append(f'line {n}: {rid} has {len(c)} cells, needs 7 (escape pipes as \\|)');continue
        if c[5] not in ('live','to build','partly'):bad.append(f'line {n}: {rid} status {c[5]!r} (live, to build or partly)')
        current.add(rid)
for rid,(n,to) in replaced.items():
    if to not in current:bad.append(f'line {n}: {rid} is replaced by {to!r}, which is not a current decision')

# BACKLOG.md
idea=set();renum={}
bpath=ROOT/'BACKLOG.md'
btext=bpath.read_text() if bpath.exists() else ''
bsec=None
for n,l in enumerate(btext.splitlines(),1):
    if l.startswith('## '):bsec=l[3:].strip();continue
    if not l.startswith('|') or re.match(r'\|\s*-',l) or l.startswith('| ID ') or l.startswith('| Old '):continue
    c=cells(l);rid=c[0] if c else ''
    where=f'BACKLOG.md line {n}'
    if bsec=='Renumbered':
        if len(c)!=3:bad.append(f'{where}: bad Renumbered row');continue
        renum[rid]=(n,c[1]);continue
    if rid in seen:bad.append(f'{where}: {rid} is used twice (also line {seen[rid]})');continue
    seen[rid]=n
    m=re.fullmatch(r'([A-Z]+)-L(\d{2,})',rid)
    if not m:bad.append(f'{where}: bad backlog ID {rid!r} (<AREA>-Lnn)');continue
    if m.group(1) not in areas:bad.append(f'{where}: {rid} uses a prefix missing from the Areas table in DECISIONS.md')
    idea.add(rid)
    if bsec=='Built':
        if len(c)!=4:bad.append(f'{where}: bad Built row {rid!r}');continue
        for d in re.findall(r'[A-Z]+-\d{2,}',c[2]):
            if d not in current:bad.append(f'{where}: {rid} became {d}, which is not a current decision')
        continue
    if bsec!='New' and not (bsec or '').startswith(m.group(1)+' '):bad.append(f'{where}: {rid} is under "{bsec}"')
    if len(c)!=5:bad.append(f'{where}: {rid} has {len(c)} cells, needs 5 (escape pipes as \\|)');continue
    if c[2] not in ('idea','shaped','parked','ruled out'):bad.append(f'{where}: {rid} status {c[2]!r} (idea, shaped, parked or ruled out)')
for old,(n,to) in renum.items():
    if to not in idea:bad.append(f'BACKLOG.md line {n}: {old} renumbered to {to!r}, which is not in the backlog')

known=current|others|set(replaced)|idea
cite=re.compile(r'\b((?:%s)-\d{2,})\b'%'|'.join(sorted(areas|{'LATER'},key=len,reverse=True))) if areas else None
if cite:
    cite=re.compile(r'\b((?:%s)-L?\d{2,})\b'%'|'.join(sorted(areas|{'LATER'},key=len,reverse=True)))
    for name,body in (('DECISIONS.md',text),('BACKLOG.md',btext)):
        for n,l in enumerate(body.splitlines(),1):
            for rid in cite.findall(l):
                if rid not in known and rid not in renum:bad.append(f'{name} line {n}: cites {rid}, which does not exist')
    files=[ROOT/'CLAUDE.md',ROOT/'build.py']+[p for p in (ROOT/'app').rglob('*') if p.suffix in ('.js','.html','.css','.py')]+list((ROOT/'tests').glob('*.py'))
    for f in files:
        if f.name=='ledger.py':continue
        for n,l in enumerate(f.read_text(errors='ignore').splitlines(),1):
            for rid in cite.findall(l):
                where=f'{f.relative_to(ROOT)} line {n}'
                if rid in renum:bad.append(f'{where}: cites {rid}, which was renumbered to {renum[rid][1]}')
                elif rid not in known:bad.append(f'{where}: cites {rid}, which does not exist')
                elif rid in replaced:bad.append(f'{where}: cites {rid}, which was replaced by {replaced[rid][1]}')

print(f'{len(current)} decisions, {len(others)} open, {len(replaced)} replaced, {len(idea)} backlog ideas')
for b in bad:print('FAIL',b)
print(bad)
