"""ESLint on the built app (TECH-14): the one <script> in dist/index.html, and dist/sw.js.
Catches bugs such as a misspelled or undefined name; rules are in eslint.config.mjs.
Each problem is reported at its source file in app/ (found by matching the line), not the built page.
Needs Node; installs the pinned ESLint from package-lock.json on first run (npm ci --ignore-scripts).
Last line is [] when there are no errors (warnings are printed above it but don't fail)."""
import json,pathlib,shutil,subprocess,sys
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parent.parent
DIST=ROOT/'dist'

def npm_ready():
    if not shutil.which('npx'):sys.exit('lint needs Node.js (npx not found)')
    if not (ROOT/'node_modules'/'eslint').exists():
        subprocess.run(['npm','ci','--ignore-scripts','--no-audit','--no-fund'],cwd=ROOT,check=True)

SRC=None
def source_of(text):
    """Where a built line came from: (file, line) in app/, or None."""
    global SRC
    if SRC is None:
        SRC=[(p,p.read_text(encoding='utf-8').splitlines()) for p in sorted((ROOT/'app').rglob('*')) if p.suffix in ('.js','.html')]
    t=text.strip()
    if len(t)<4:return None
    for exact in (True,False):
        for p,lines in SRC:
            for i,l in enumerate(lines,1):
                if (l.strip()==t) if exact else (t in l):return f'{p.relative_to(ROOT)}:{i}'
    return None

def lint(code,name):
    p=subprocess.run(['npx','--no-install','eslint','--format','json','--stdin','--stdin-filename',name],
                     cwd=ROOT,input=code,capture_output=True,text=True)
    if p.returncode not in (0,1):sys.exit(f'eslint failed to run on {name}:\n{p.stderr[-2000:]}')
    lines=code.splitlines();out=[]
    for m in json.loads(p.stdout)[0]['messages']:
        ln=m.get('line',0);where=source_of(lines[ln-1]) if 0<ln<=len(lines) else None
        out.append((m.get('severity',2),f"{where or f'{name}:{ln}'} {m.get('ruleId') or 'parse'}: {m['message']}"))
    return out

class Scripts(HTMLParser):
    """Collects the text of every <script> (an HTML parser, not a regex, so any tag spelling is found)."""
    def __init__(self):super().__init__(convert_charrefs=False);self.found=[];self.inside=False
    def handle_starttag(self,tag,attrs):
        if tag=='script':self.inside=True;self.found.append('')
    def handle_endtag(self,tag):
        if tag=='script':self.inside=False
    def handle_data(self,data):
        if self.inside:self.found[-1]+=data

def main():
    page=(DIST/'index.html').read_text(encoding='utf-8')
    sp=Scripts();sp.feed(page);sp.close();scripts=sp.found
    if len(scripts)!=1:sys.exit(f'expected one <script> in dist/index.html, found {len(scripts)}')
    npm_ready()
    found=lint(scripts[0],'app.js')+lint((DIST/'sw.js').read_text(encoding='utf-8'),'sw.js')
    for s,msg in found:
        if s==1:print('warning',msg)
    print([msg for s,msg in found if s==2])

if __name__=='__main__':main()
