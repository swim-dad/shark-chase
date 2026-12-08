"""Runs every browser test against dist/ (build first: python3 build.py).
A test passes when it exits cleanly and reports no page errors.
Usage: python3 tests/run_all.py [name ...]"""
import subprocess,sys,os,pathlib,time
T=pathlib.Path(__file__).resolve().parent
TESTS=['ledger','lint','walkthrough','launch_to_walkthrough','event_page','strengths_backup','scout_report','two_phone_sync','replay_intro','custom_cuts','per_event_beast','shark_goal','lane_colors','layout_audit','edit_meet','meets_tab','sample_swimmer','goat_celebration','desktop_layout','results_sort','workflow','sync_strip','beast_training','ios_app_header','release_notes','home_hero','disclaimer','parent_view','team','team_compare','setup_team','sync_review','qr_sync','paste_team','nav_tabs','csp','words']
pick=sys.argv[1:] or TESTS;bad=[]
for n in pick:
    t0=time.time();args=[sys.executable,str(T/f'{n}.py')]+(['390','320'] if n=='layout_audit' else [])
    try:p=subprocess.run(args,capture_output=True,text=True,timeout=240)
    except subprocess.TimeoutExpired:print(f'FAIL {n}: timed out');bad.append(n);continue
    out=(p.stdout or '').strip().splitlines();last=out[-1] if out else ''
    ok=p.returncode==0 and (last in ('[]','errors []') or (n=='layout_audit' and all('clean' in l for l in out if l.startswith('=='))))
    print(f"{'ok  ' if ok else 'FAIL'} {n} ({time.time()-t0:.0f}s)")
    if not ok:bad.append(n);print('\n'.join(out[-8:]));print((p.stderr or '')[-1500:])
print('\nall passed' if not bad else f'\nfailed: {", ".join(bad)}');sys.exit(1 if bad else 0)
