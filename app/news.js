
// ----- Versions and release notes (REL-01–19). NOTES is CHANGELOG.md, newest first (build.py fills it in).
// This file runs first in the main script, because sync.js and setup use VER and FORMAT at load. -----
// The version is the PR number. "Seen" is the top entry this phone has caught up to; everything above it in the
// list is new. Going by list order, not by number, means a PR that merges later with a lower number still counts as new.
const NOTES=__NOTES__,VER=NOTES[0].v,FORMAT=3,NKEY='sharkchase.news';   // FORMAT: the sync/backup data format this copy reads
const NEWER_MSG='That was saved by a newer Shark Chase. Open the app online to update it, then try again.';
const verDate=e=>{const[y,m,d]=e.date.split('-');return`${MN[+m-1]} ${+d}, ${y}`};
const verTxt=e=>`Version ${e.v} · ${verDate(e)}`;
const isNewer=v=>!!v&&!NOTES.some(e=>e.v===v);   // a version this copy has never heard of came out after it
function newsGet(){try{return JSON.parse(localStorage.getItem(NKEY))||null}catch(x){return null}}
function newsSet(o){try{localStorage.setItem(NKEY,JSON.stringify(o))}catch(x){}}
// REL-16: a phone with no swimmer yet (first install, fresh setup, join, restore) starts caught up.
// A phone that already had a swimmer before What's new existed sees the notes since then.
if(!newsGet())newsSet({seen:load()?0:VER});
function unseen(){const n=newsGet()||{seen:VER},i=NOTES.findIndex(e=>e.v===n.seen);return(i<0?NOTES:NOTES.slice(0,i)).filter(e=>e.level!=='silent')}
function newsDone(v){newsSet({seen:v||VER})}

// Home's What's new notice is built by parNews() in parent.js (REL-22, no big page)

// What's new list in More (REL-03)
function renderNews(){$('news-ver').textContent=`You have ${verTxt(NOTES[0])}.`;
  const list=NOTES.filter(e=>e.level!=='silent');
  $('news-list').innerHTML=list.length?list.map(e=>`<div class="panel nw-ver"><h3 class="sh">${esc(e.title||'Version '+e.v)}</h3><p class="hint">${esc(verTxt(e))}</p><ul>${e.app.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`).join(''):'<p class="hint">Nothing yet.</p>';
  newsDone()}
// version on the Sync screen, with the other phones' versions (REL-03, REL-18)
function syncVer(){if(!$('d-ver'))return;const ps=Object.values(DEV.peers).filter(p=>p.ver).sort((a,b)=>b.mergedAt-a.mergedAt).slice(0,3);
  $('d-ver').textContent=`This device: Version ${VER}.`+ps.map(p=>` ${p.name}: Version ${p.ver}${isNewer(p.ver)?' (newer: open the app online to update this one)':''}.`).join('')}

// "New version ready · Update" (REL-19): an app left open for days checks when it comes back to the screen.
// sw.js carries the version (build.py); the service worker lets this request through to the network.
let UPDT=0;
function checkUpdate(now){if(!/^https?:/.test(location.protocol)||!now&&Date.now()-UPDT<6e5)return;if(!now)UPDT=Date.now();   // at most every 10 minutes
  return fetch('sw.js',{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/APPVER=(\d+)/);if(m&&isNewer(+m[1]))$('updbar').hidden=false}).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate()});
window.addEventListener('online',checkUpdate);
$('upd-go').addEventListener('click',()=>location.reload());
