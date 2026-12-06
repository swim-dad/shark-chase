// ================= sync between phones + per-phone access =================
// Every race, goal and meet carries u (last change, ms) and fu (per-field change times).
// Deletions are remembered in S.tomb {id: time}. Merging takes the newer value of each field.
const DKEY='sharkchase.device',COLS=['rows','goals','schedule'],META=new Set(['u','fu','dev','c']);
let DEV=(()=>{let d=null;try{d=JSON.parse(localStorage.getItem(DKEY)||'null')}catch(e){}
  d=d&&d.id?d:{id:'d'+Math.random().toString(36).slice(2,10),name:'',access:'full',peers:{}};d.peers=d.peers||{};delete d.pin;return d})();
function saveDev(){if(PREVIEW)return;try{localStorage.setItem(DKEY,JSON.stringify(DEV))}catch(e){}}
saveDev();
const devName=()=>DEV.name||'this phone';
const body=o=>{const r={};Object.keys(o).sort().forEach(k=>{if(!META.has(k))r[k]=o[k]});return r};
const fstamp=(x,k)=>(x.fu&&x.fu[k]!=null)?x.fu[k]:(x.c||0);  // a field never changed since the item was made dates from its creation
function snapCols(){const o={};COLS.forEach(c=>o[c]=new Map((S[c]||[]).map(x=>[x.id,JSON.stringify(body(x))])));return o}
function stamp(before){const now=Date.now();S.tomb=S.tomb||{};
  COLS.forEach(c=>{const b=before[c],seen=new Set();(S[c]||[]).forEach(x=>{seen.add(x.id);const j=JSON.stringify(body(x)),old=b.get(x.id);if(old===j)return;
      x.fu=x.fu||{};if(!old)x.c=x.c||now;if(old){const o=JSON.parse(old),n=body(x);new Set([...Object.keys(o),...Object.keys(n)]).forEach(k=>{if(JSON.stringify(o[k])!==JSON.stringify(n[k]))x.fu[k]=now})}
      x.u=now;x.dev=DEV.id;delete S.tomb[x.id]});
    b.forEach((_,id)=>{if(!seen.has(id))S.tomb[id]=now})})}
// a changes file carries the open swimmer and the meets they swim (SYNC-07); a backup carries every meet (MORE-06)
function payload(all){return{kind:'sharkchase',v:FORMAT,ver:VER,from:{id:DEV.id,name:DEV.name||'the other phone'},sent:Date.now(),sid:S.sid,profile:S.profile,rows:S.rows,goals:S.goals||[],schedule:(S.schedule||[]).filter(m=>all||meetFor(m)),dismissed:S.dismissed||[],tomb:S.tomb||{}}}
const label=(c,x)=>c==='rows'?`${x.event} at ${x.meet}`:c==='goals'?`${x.event} goal`:`${x.meet} meet`;

function mergeIn(inc){
  if(Array.isArray(inc))inc={rows:inc};
  if(!inc||typeof inc!=='object'||![...COLS].some(c=>Array.isArray(inc[c])))throw new Error('not a sync file');
  if(Number(inc.v)>FORMAT)throw new Error('newer');   // REL-18: saved by a newer Shark Chase in a format this copy can't read
  const from=inc.from||{},peer=(from.id&&DEV.peers[from.id])||{},since=peer.got||0,mergedAt=peer.mergedAt||0;
  const res={rows:{add:0,upd:0,del:0},goals:{add:0,upd:0,del:0},schedule:{add:0,upd:0,del:0},skip:0,conf:[],profile:false},itomb=inc.tomb||{};
  S.tomb=S.tomb||{};const before=D();
  COLS.forEach(c=>{const loc=new Map((S[c]||[]).map(x=>[x.id,x]));
    (Array.isArray(inc[c])?inc[c]:[]).forEach(raw=>{if(!raw||typeof raw!=='object')return;const x={...raw,id:raw.id||uid()},iu=x.u||0,l=loc.get(x.id);
      if(S.tomb[x.id]!=null&&S.tomb[x.id]>=iu)return;                       // deleted here after their last change
      if(!l){if(c==='rows'){const q=prepRow(x);if(q.probs.some(p=>p!=='meet')){res.skip++;return}
          if(findDupe({...q.row,id:x.id},before)){res.skip++;return}}
        loc.set(x.id,x);res[c].add++;return}
      let changed=false;const keys=new Set([...Object.keys(body(l)),...Object.keys(body(x))]);
      keys.forEach(k=>{if(JSON.stringify(l[k])===JSON.stringify(x[k]))return;const li=fstamp(l,k),ii=fstamp(x,k);
        if(li>mergedAt&&ii>since&&(li||ii))res.conf.push({c,x:ii>li?x:l,k,from:ii>li?(from.name||'the other phone'):devName()});
        if(ii>li){l.fu=l.fu||{};l.fu[k]=ii;if(x[k]===undefined)delete l[k];else l[k]=x[k];changed=true}});
      if(changed){l.u=Math.max(l.u||0,iu);res[c].upd++}});
    Object.entries(itomb).forEach(([id,t])=>{const l=loc.get(id);if(l&&(l.u||0)<=t){loc.delete(id);res[c].del++}});
    S[c]=[...loc.values()]});
  Object.entries(itomb).forEach(([id,t])=>{if(!(S.tomb[id]>=t))S.tomb[id]=t});
  // one goal per event: keep the newest
  const byEv=new Map();(S.goals||[]).forEach(g=>{const o=byEv.get(g.event);if(!o||(g.u||0)>(o.u||0))byEv.set(g.event,g)});
  (S.goals||[]).forEach(g=>{if(byEv.get(g.event)!==g)S.tomb[g.id]=Date.now()});S.goals=[...byEv.values()];
  S.dismissed=[...new Set([...(S.dismissed||[]),...(Array.isArray(inc.dismissed)?inc.dismissed:[])])];
  if(inc.profile&&inc.profile.name&&(inc.profile.u||0)>(S.profile.u||0)){S.profile=inc.profile;res.profile=true}
  if(from.id&&from.id!==DEV.id){DEV.peers[from.id]={name:from.name||'Another phone',got:inc.sent||Date.now(),mergedAt:Date.now(),ver:inc.ver||0};saveDev()}
  if(isNewer(inc.ver))res.newer=inc.ver;
  persist();if($('m-who'))$('m-who').textContent=`${P().name} · ${agNow()}`;renderAll();return res}

function describe(res,from){const p=[],n=(k,w)=>k?`${k} ${w}${k>1?'s':''}`:'',bits=c=>[n(res[c].add,'new '+({rows:'race',goals:'goal',schedule:'meet'})[c]),n(res[c].upd,({rows:'race',goals:'goal',schedule:'meet'})[c]+' update'),n(res[c].del,({rows:'race',goals:'goal',schedule:'meet'})[c]+' removal')].filter(Boolean);
  COLS.forEach(c=>p.push(...bits(c)));if(res.profile)p.push('updated swimmer settings');
  let s=p.length?`From ${from}: ${p.join(', ')}.`:from==='the file'?'Nothing new in that file. Everything in it is already here.':`Nothing new from ${from}. Both phones match.`;
  if(res.skip)s+=` Skipped ${res.skip} already here.`;
  if(res.newer)s+=` ${from} has a newer Shark Chase (Version ${res.newer}). Open the app online to update.`;   // REL-18
  const conf=[...new Map(res.conf.map(q=>[q.x.id,q])).values()];
  if(conf.length)s+=` Changed on both phones, so the newer change was kept: `+conf.slice(0,4).map(q=>`${label(q.c,q.x)} (kept ${q.k==='time'?q.x.time:q.k==='note'?'the note':q.k} from ${q.from})`).join('; ')+(conf.length>4?`; and ${conf.length-4} more`:'')+'.';
  return s}
function handleIncoming(obj){const from=(obj&&obj.from&&obj.from.name)||'the file';
  if(obj&&!Array.isArray(obj)&&Number(obj.v)>FORMAT)throw new Error('newer');
  const away=routeIncoming(obj);if(away){$('s-result').hidden=false;$('s-result').textContent=away;toast(away);return null}   // SYNC-08: never into the wrong swimmer
  const res=mergeIn(obj),msg=(multi()?`${P().name}: `:'')+describe(res,from);
  $('s-result').hidden=false;$('s-result').textContent=msg;toast(msg.length>90?'Changes loaded. Details are on the More tab.':msg);return res}

// ----- send / receive -----
async function toCode(o){let b=new TextEncoder().encode(JSON.stringify(o)),z='0';
  if(window.CompressionStream){b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());z='1'}
  let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return`SHARKCHASE${z}:`+btoa(s)}
async function fromCode(t){const m=String(t).match(/SHARKCHASE([01]):([A-Za-z0-9+/=\s]+)/);if(!m)throw new Error('no code');
  let b=Uint8Array.from(atob(m[2].replace(/\s/g,'')),c=>c.charCodeAt(0));
  if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('old browser');b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  return JSON.parse(new TextDecoder().decode(b))}
const slugify=t=>String(t).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'phone';
$('s-send').addEventListener('click',async()=>{$('e-sync').textContent='';const text=JSON.stringify(payload()),name=`shark-chase-${slugify(P().name)}-from-${slugify(devName())}-${isoToday()}.json`;
  const done=()=>{S.lastBackup=new Date().toISOString();S.dirty=0;S.backupSnooze=null;markSent();persist();renderAll()};
  try{const f=new File([text],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Shark Chase changes'});done();toast('Sent. On the other phone, open Shark Chase → More → Sync.');return}}
  catch(e){if(e&&e.name==='AbortError')return}
  download(name,text,'application/json');done();toast('Saved the changes file. Send it to the other phone by AirDrop, Messages or email.')});
$('s-copy').addEventListener('click',async()=>{$('e-sync').textContent='';const code=await toCode(payload());
  markSent();renderAll();try{await navigator.clipboard.writeText(code);$('s-codeout').hidden=true;toast('Copied. Paste it in a message to the other phone.')}
  catch(e){$('s-codeout').hidden=false;$('s-codeout').value=code;$('s-codeout').focus();$('s-codeout').select();toast('Copy the highlighted text and send it to the other phone.')}});
$('s-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';$('e-sync').textContent='';if(!f)return;
  try{handleIncoming(JSON.parse(await f.text()))}catch(x){$('e-sync').textContent=x&&x.message==='newer'?NEWER_MSG:'That file isn\'t a Shark Chase changes file or backup.'}});
$('s-merge').addEventListener('click',async()=>{$('e-sync').textContent='';const t=$('s-paste').value;if(!t.trim()){$('e-sync').textContent='Paste the text from the other phone first.';return}
  try{handleIncoming(await fromCode(t));$('s-paste').value=''}catch(x){$('e-sync').textContent=x&&x.message==='newer'?NEWER_MSG:x&&x.message==='old browser'?'This phone\'s browser is too old to read that text. Send the file instead.':'That text isn\'t a Shark Chase code. Copy the whole thing, starting with SHARKCHASE.'}});
// the old "Load races from a backup" now merges the same way
$('m-import').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';$('e-import').textContent='';if(!f)return;
  try{const r=handleIncoming(JSON.parse(await f.text()));$('e-import').textContent=''}catch(x){$('e-import').textContent=x&&x.message==='newer'?NEWER_MSG:'That file isn\'t a Shark Chase backup or race list.'}},true);

// ----- "N new swims aren't on the other phone yet" -----
function markSent(){DEV.sentAt=Date.now();DEV.syncSnooze=0;saveDev();syncDot()}
// the header Sync button: a dot while swims added here haven't reached the other phone
function syncDot(){const u=unsent(),on=!!u&&DEV.access!=='view';$('ab-dot').hidden=!on;$('ab-sync').setAttribute('aria-label',on?'Sync with another phone. '+unsentTxt(u):'Sync with another phone');
  if($('m-syncst'))$('m-syncst').textContent=on?unsentTxt(u):'Send and receive changes, name this phone'}
function unsent(){const ps=Object.values(DEV.peers);if(!ps.length||!S)return null;const since=DEV.sentAt||Date.parse(S.lastBackup)||0;
  const n=S.rows.filter(r=>r.dev===DEV.id&&(r.c||0)>since).length;return n?{n,peer:ps.sort((a,b)=>b.mergedAt-a.mergedAt)[0].name}:null}
const unsentTxt=u=>`${u.n} new swim${u.n>1?'s':''} ${u.n>1?'aren\'t':'isn\'t'} on ${/^another phone$/i.test(u.peer)?'the other phone':u.peer} yet.`;

// ----- what this phone can change -----
const ACC={full:'Everything',goals:'Goals and notes',view:'View only'};
function applyAccess(){document.body.dataset.access=DEV.access;
  document.querySelectorAll('input[name=acc]').forEach(r=>r.checked=r.value===DEV.access);
  if($('d-name')&&document.activeElement!==$('d-name'))$('d-name').value=DEV.name||'';
  const ps=Object.values(DEV.peers).sort((a,b)=>b.mergedAt-a.mergedAt);
  if($('d-peers'))$('d-peers').textContent=ps.length?ps.slice(0,3).map(p=>{const d=new Date(p.mergedAt);return`Last loaded from ${p.name}: ${MN[d.getMonth()]} ${d.getDate()}, ${d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`}).join(' · '):'Not synced with another phone yet.';
  syncVer()}
document.addEventListener('change',e=>{if(e.target.name!=='acc')return;const v=e.target.value;if(v===DEV.access)return;
  DEV.access=v;DEV.pin='';saveDev();applyAccess();renderAll();toast(v==='full'?'This phone can change everything.':`This phone is now set to ${ACC[v].toLowerCase()}.`)});
$('d-name').addEventListener('change',()=>{DEV.name=$('d-name').value.trim().slice(0,24);saveDev();applyAccess()});
// edit dialog follows the access level
function edAccess(){const a=DEV.access;['ed-date','ed-ev','ed-time','ed-meet'].forEach(id=>$(id).disabled=a!=='full');$('ed-note').disabled=a==='view';
  $('ed-save').hidden=a==='view';$('ed-del').hidden=a!=='full';$('ed-h').textContent=a==='view'?'Race details':a==='goals'?'Add a note':'Edit race';
  $('ed-f').querySelector('[value=cancel]').textContent=a==='view'?'Close':'Cancel';$('ed-f').querySelector('.edbtns').classList.toggle('one',a==='view')}
applyAccess();

// repair: an older version stamped the phone ID into goal.by (the goal date). Put a real date back.
function fixGoalDates(st){let n=0;(st&&st.goals||[]).forEach(g=>{if(g.by&&!/^\d{4}-\d{2}-\d{2}/.test(g.by)){g.dev=g.by;const c=Date.parse(g.created)||Date.now();g.by=new Date(c+56*864e5).toISOString().slice(0,10);n++}});return n}
