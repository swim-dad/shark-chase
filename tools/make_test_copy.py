"""Makes private/test_index.html: the built app with the swimmer's real data loaded the first time it opens
(once per browser; marked by localStorage key sharkchase.seeded.em1). Never publish this file.
Usage: python3 build.py && python3 tools/make_test_copy.py"""
import json,pathlib,sys
R=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(R/'tools'));from csp_hash import rehash   # the seed script needs its own hash (SEC-08)
page=(R/'dist'/'index.html').read_text(encoding='utf-8');seed=(R/'private'/'em_seed.json').read_text(encoding='utf-8')
snip='<script>/* test copy only: load the swimmer\'s times the first time this copy is opened */try{if(!localStorage.getItem("sharkchase.seeded.em1")){localStorage.setItem("sharkchase.v1",'+json.dumps(seed)+');localStorage.setItem("sharkchase.seeded.em1","1")}}catch(e){}</script>\n'
(R/'private'/'test_index.html').write_text(rehash(page.replace('<body>','<body>\n'+snip,1)),encoding='utf-8')
print('wrote private/test_index.html')
