"""The page rule's script hashes (SEC-08). rehash(page) points script-src at the hashes of the page's inline scripts.
build.py uses it on the one script the app ships; test copies that change or add a script (tests/release_notes.py,
tools/make_test_copy.py) call it again so their copy still runs. It never loosens the rule."""
import re,base64,hashlib
def sha(js):return "'sha256-%s'"%base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
def rehash(page):
    hs=' '.join(sha(s) for s in re.findall(r'<script>(.*?)</script>',page,re.S|re.I))
    out,n=re.subn(r"script-src [^;]*;",lambda m:'script-src '+hs+';',page,count=1)
    if not n:raise SystemExit('SEC-08: no script-src in the page rule')
    return out
