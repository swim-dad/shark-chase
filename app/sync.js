// ================= sync between phones + per-phone access =================
// Every race, goal and meet carries u (last change, ms) and fu (per-field change times).
// Deletions are remembered in S.tomb {id: time}. Merging takes the newer value of each field.
const DKEY='sharkchase.device',COLS=['rows','goals','schedule'],META=new Set(['u','fu','dev','c','pick']);
let DEV=(()=>{let d=null;try{d=JSON.parse(localStorage.getItem(DKEY)||'null')}catch(e){}
  d=d&&d.id?d:{id:'d'+Math.random().toString(36).slice(2,10),name:'',access:'full',peers:{}};d.peers=d.peers||{};delete d.pin;return d})();
function saveDev(){if(PREVIEW)return;try{localStorage.setItem(DKEY,JSON.stringify(DEV))}catch(e){}}
saveDev();
const devName=()=>DEV.name||'this device';
const body=o=>{const r={};Object.keys(o).sort().forEach(k=>{if(!META.has(k))r[k]=o[k]});return r};
const fstamp=(x,k)=>(x.fu&&x.fu[k]!=null)?x.fu[k]:(x.c||0);  // a field never changed since the item was made dates from its creation
function snapCols(){const o={};COLS.forEach(c=>o[c]=new Map((S[c]||[]).map(x=>[x.id,JSON.stringify(body(x))])));return o}
function stamp(before){const now=Date.now();S.tomb=S.tomb||{};
  COLS.forEach(c=>{const b=before[c],seen=new Set();(S[c]||[]).forEach(x=>{seen.add(x.id);const j=JSON.stringify(body(x)),old=b.get(x.id);if(old===j)return;
      x.fu=x.fu||{};if(!old)x.c=x.c||now;if(old){const o=JSON.parse(old),n=body(x);new Set([...Object.keys(o),...Object.keys(n)]).forEach(k=>{if(JSON.stringify(o[k])!==JSON.stringify(n[k]))x.fu[k]=now})}
      x.u=now;x.dev=DEV.id;delete S.tomb[x.id]});
    b.forEach((_,id)=>{if(!seen.has(id))S.tomb[id]=now})})}
// payload(), reading files, the merge and the review live in review.js (SYNC-07–15)

// ----- SYNC-29: when things got to this device, by its own clock (per device, never synced) -----
// A code carries only what changed since the devices it's for last confirmed. An item's u is the clock of the device that
// changed it, so something merged here after that confirmation could still have an older u; the arrival time catches it.
// Anything from before this was kept counts as arriving when it started (_start).
const AKEY='sharkchase.arr';
let ARR=(()=>{let a=null;try{a=JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){}return a&&a._start?a:{_start:Date.now()}})();
function saveArr(){if(PREVIEW)return;const acks=Object.values(DEV.peers).map(p=>p.ack).filter(Boolean),lo=acks.length?Math.min(...acks):Date.now()-DAY;
  Object.keys(ARR).forEach(k=>{if(k!=='_start'&&ARR[k]<lo)delete ARR[k]});   // a code's cut-off is always a later confirmation, so these can't matter
  try{localStorage.setItem(AKEY,JSON.stringify(ARR))}catch(e){}}
saveArr();
const chAt=(id,t)=>Math.max(+t||0,ARR[id]||ARR._start);
function arrDoc(d){const now=Date.now();['rows','goals','schedule'].forEach(c=>(d[c]||[]).forEach(x=>{ARR[x.id]=now}));Object.keys(d.tomb||{}).forEach(id=>{ARR[id]=now});if(d.sid)ARR['prof:'+d.sid]=now;saveArr()}
// what a code for the ticked devices can leave out: per swimmer, the oldest confirmation among them (0 = send everything)
function codeBase(sids){const ids=[...document.querySelectorAll('#s-phones input:checked')].map(i=>i.value);if(!ids.length)return null;
  const sw={};let m=Infinity;
  // the file a device confirmed must have had the swimmer (DEV.sends, written by payload()), or that swimmer goes in whole
  sids.forEach(sid=>{let b=Infinity;ids.forEach(id=>{const p=DEV.peers[id],had=p&&p.ack&&(DEV.sends||{})[p.ack];if(!had||!had.includes(sid))b=0;else b=Math.min(b,p.ack)});sw[sid]=b;m=Math.min(m,b)});
  return m>0&&m<Infinity?{sw,m}:null}

// ----- send / receive -----
async function toCode(o){let b=new TextEncoder().encode(JSON.stringify(o)),z='0';
  if(window.CompressionStream){b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());z='1'}
  let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return`SHARKCHASE${z}:`+btoa(s)}
async function fromCode(t){const m=String(t).match(/SHARKCHASE([01]):([A-Za-z0-9+/=\s]+)/);if(!m)throw new Error('no code');
  let b=Uint8Array.from(atob(m[2].replace(/\s/g,'')),c=>c.charCodeAt(0));
  if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('old browser');b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  return JSON.parse(new TextDecoder().decode(b))}
const slugify=t=>String(t).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'device';
// ----- send (SYNC-07, SYNC-08, SYNC-15): which swimmers go in the file, and which phones it's for -----
// SYNC-23: the swimmers in the file follow the devices ticked: each device gets the swimmers it has. A device we haven't
// heard from yet (or none ticked) gets everyone. Ticking swimmers by hand keeps them until the devices change again.
function swFromDevices(force){const box=$('s-sw');if(!multi()||(!force&&box.dataset.hand))return;const r=new Set(roster().map(x=>x.sid));let want=null;
  const ids=[...document.querySelectorAll('#s-phones input:checked')].map(i=>i.value);
  if(ids.length&&ids.every(id=>DEV.peers[id]&&(DEV.peers[id].sids||[]).length)){want=new Set();ids.forEach(id=>DEV.peers[id].sids.forEach(x=>{if(r.has(x))want.add(x)}));if(!want.size)want=null}
  box.querySelectorAll('input').forEach(i=>i.checked=!want||want.has(i.value));if(force)delete box.dataset.hand;whoLineSend()}
$('s-phones').addEventListener('change',()=>swFromDevices(true));
function sendSids(){if(!multi())return[S.sid];return[...document.querySelectorAll('#s-sw input:checked')].map(i=>i.value)}
function renderSendWho(){const m=multi();$('s-swbox').hidden=!m;if(!m){$('s-who').textContent='';return}
  const r=roster(),box=$('s-sw'),keep=new Set([...box.querySelectorAll('input:not(:checked)')].map(i=>i.value));
  if(box.dataset.n!==String(r.length)){keep.clear();box.dataset.n=r.length}
  box.innerHTML=r.map(x=>`<label class="wchk"><input type="checkbox" value="${esc(x.sid)}"${keep.has(x.sid)?'':' checked'}> ${esc(x.p.name)}</label>`).join('');whoLineSend()}
function whoLineSend(){const ids=sendSids(),r=roster(),n=ids.map(id=>(r.find(x=>x.sid===id)||{p:{}}).p.name).filter(Boolean),all=ids.length===r.length;
  $('s-who').textContent=!n.length?'Tick at least one swimmer.':`This file has ${andList(n.map(x=>x+"'s"))} swims.`+(all||!$('s-sw').dataset.hand?'':` Only send it to ${n.length===1?n[0]+"'s family":'their families'}.`);
  $('s-send').disabled=$('s-copy').disabled=$('s-qr').disabled=!n.length}
$('s-sw').addEventListener('change',()=>{$('s-sw').dataset.hand=1;whoLineSend()});
function sendName(ids){const r=roster(),n=ids.length===r.length&&r.length>1?(teamGet().name||'team'):ids.map(id=>(r.find(x=>x.sid===id)||{p:{name:''}}).p.name).join('-');return`shark-chase-${slugify(n)}-from-${slugify(devName())}-${isoToday()}.json`}
// SYNC-21: a file always says who it's from, so a device with no name is asked for one at its first Send
function needName(then){if(DEV.name)return false;const b=$('s-nmbox');b.hidden=false;b.dataset.then=then;   // the Send buttons on Home and Results land here too
  if(location.hash!=='#sync'){location.hash='sync';setTimeout(()=>{b.scrollIntoView({block:'center'});$('s-nm').focus({preventScroll:true})},80)}else $('s-nm').focus();return true}
function takeName(){const v=$('s-nm').value.trim().slice(0,24);if(!v)return false;DEV.name=v;saveDev();$('s-nmbox').hidden=true;$('s-nm').value='';applyAccess();return true}
$('s-nm').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const t=$('s-nmbox').dataset.then;if(takeName())$({copy:'s-copy',qr:'s-qr'}[t]||'s-send').click()}});
$('s-send').addEventListener('click',async()=>{$('e-sync').textContent='';const ids=sendSids();if(!ids.length)return;if(!DEV.name&&!takeName()&&needName('send'))return;const text=JSON.stringify(payload({sids:ids})),name=sendName(ids);
  const done=()=>{S.lastBackup=new Date().toISOString();S.dirty=0;S.backupSnooze=null;markSent();persist();renderAll()};
  try{const f=new File([text],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Shark Chase changes'});done();toast('Sent. On the other device, open Shark Chase → Sync.');return}}
  catch(e){if(e&&e.name==='AbortError')return}
  download(name,text,'application/json');done();toast('Saved the changes file. Send it to the other device by AirDrop, Messages or email.')});
$('s-copy').addEventListener('click',async()=>{$('e-sync').textContent='';const ids=sendSids();if(!ids.length)return;if(!DEV.name&&!takeName()&&needName('copy'))return;const code=await toCode(payload({sids:ids,since:codeBase(ids)}));   // SYNC-29
  markSent();renderAll();try{await navigator.clipboard.writeText(code);$('s-codeout').hidden=true;toast('Copied. Paste it in a message to the other device.')}
  catch(e){if(location.hash!=='#sync')location.hash='sync';$('s-codeout').hidden=false;$('s-codeout').value=code;$('s-codeout').focus();$('s-codeout').select();toast('Copy the highlighted text and send it to the other device.')}});
// ----- get changes: pick one or several files, then check them all at once (SYNC-09) -----
$('s-file').addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';$('e-sync').textContent='';const bad=[];
  for(const f of fs){try{PENDING_FILES.push({f:normFile(JSON.parse(await f.text()),f.name)})}catch(x){bad.push(x&&x.message==='newer'?NEWER_MSG:`${f.name} isn't a Shark Chase changes file or backup.`)}}
  $('e-sync').textContent=[...new Set(bad)].join(' ');renderFiles()});
// SYNC-31: with the box empty, Load reads what's copied (the browser may ask to allow pasting)
async function clip(){try{return navigator.clipboard&&navigator.clipboard.readText?await navigator.clipboard.readText():''}catch(e){return''}}
const codeErr=x=>x&&x.message==='newer'?NEWER_MSG:x&&x.message==='old browser'?'This device\'s browser is too old to read that text. Send the file instead.':'That text isn\'t a Shark Chase code. Copy the whole thing, starting with SHARKCHASE.';
async function loadCode(t,name){PENDING_FILES.push({f:normFile(await fromCode(t),name||'Pasted text')});runCheck(PENDING_FILES.map(x=>x.f))}
$('s-merge').addEventListener('click',async()=>{$('e-sync').textContent='';let t=$('s-paste').value;if(!t.trim())t=await clip();
  if(!t.trim()){$('e-sync').textContent='Paste the text from the other device first.';$('s-paste').focus();return}
  try{await loadCode(t);$('s-paste').value=''}catch(x){$('e-sync').textContent=codeErr(x)}});
// a backup goes through the same review (MORE-06)
$('m-import').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';$('e-import').textContent='';if(!f)return;
  try{runCheck([normFile(JSON.parse(await f.text()),f.name)])}catch(x){$('e-import').textContent=x&&x.message==='newer'?NEWER_MSG:'That file isn\'t a Shark Chase backup or race list.'}},true);

// ----- "N new swims aren't on the other phone yet" -----
// sending marks the phones it's for (SYNC-15); with no phones known yet, the phone remembers when it last sent
function markSent(){const ids=[...document.querySelectorAll('#s-phones input:checked')].map(i=>i.value),now=Date.now();
  if(ids.length)ids.forEach(id=>{if(DEV.peers[id])DEV.peers[id].sentAt=now});else if(!Object.keys(DEV.peers).length)DEV.sentAt=now;else Object.values(DEV.peers).forEach(p=>p.sentAt=now);
  saveDev();syncDot()}
// the orange dot while any device is behind: on ⚙ on a phone (SYNC-33), on the top bar's Sync on a computer
function syncDot(){const L=peerList().filter(x=>x.n&&live(x.p)),on=!!L.length&&DEV.access!=='view',u=unsent(),t=on?(u?unsentTxt(u):`${andList(L.map(x=>phName(x.p.name)))} ${L.length>1?'are':'is'} behind.`):'';
  $('ab-dot').hidden=$('ab-setdot').hidden=!on;$('ab-sync').setAttribute('aria-label','Sync with another device'+(t?'. '+t:''));$('ab-set').setAttribute('aria-label','Settings'+(t?'. '+t:''));
  syncStrip();syncCard()}
// SYNC-33: Home's sync strip, under the app bar, until it's done: swims a device is missing (Send), else a device
// that has sent files here before but nothing for 7 days (Get). A device silent for 60 days is taken as gone and not asked about.
const QUIET=7*DAY,GONE=60*DAY,cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const live=p=>!p.mergedAt||Date.now()-p.mergedAt<GONE;   // a device silent for 60 days: no strip or dot for it
const quietPeers=()=>{const now=Date.now();return Object.values(DEV.peers).filter(p=>p.mergedAt&&now-p.mergedAt>=QUIET&&now-p.mergedAt<GONE)};
// SYNC-34: × hides it until the app is next opened (kept in memory only, so a reload or a fresh open shows it again)
let syncHid=false;
function syncStrip(){const b=$('home-sync'),u=DEV.access==='view'?null:unsent(),q=u?[]:quietPeers();b.hidden=syncHid||!u&&!q.length;if(b.hidden)return;b.dataset.go=u?'send':'get';
  if(u){$('home-sync-t').textContent=cap1(`${andList(u.peers)} ${u.peers.length>1?'are':'is'} missing ${u.n} swim${u.n>1?'s':''}`);$('home-sync-go').textContent='Send ›'}
  else{const d=Math.floor((Date.now()-Math.max(...q.map(p=>p.mergedAt)))/DAY);$('home-sync-t').textContent=`Nothing from ${andList(q.map(p=>phName(p.name||'Another device')))} in ${d} days`;$('home-sync-go').textContent='Get ›'}}
$('home-sync-x').addEventListener('click',()=>{syncHid=true;$('home-sync').hidden=true});
$('home-sync-btn').addEventListener('click',()=>{if($('home-sync').dataset.go==='send')sendTo(x=>x.swims&&live(x.p));else sxOpen('get')});
// Send from Home or Settings: draw the Sync screen's lists first (they may not exist yet), tick the devices this is for, then ask how (SYNC-31)
function tickFor(want){renderPhones();renderSendWho();const L=peerList();document.querySelectorAll('#s-phones input').forEach(i=>{const x=L.find(y=>y.id===i.value);i.checked=!!x&&!!want(x)});swFromDevices(true)}
function sendTo(want){tickFor(want);sxOpen('send')}
function goDev(){location.hash='sync';setTimeout(()=>{$('m-device').scrollIntoView({block:'center'});$('d-name').focus({preventScroll:true})},80)}
// SYNC-33: Sync is the first card in Settings: this device, each device and what it's missing, Send and Get, then the Sync screen
function syncCard(){if(!S)return;const L=peerList(),pl=(n,w)=>`${n} ${w}${n>1?'s':''}`;
  $('m-sme').innerHTML=DEV.name?`This device: <b>${esc(DEV.name)}</b> · ${esc(ACC[DEV.access]||'Everything')}`:'This device has no name yet. <a href="#sync" id="m-sname">Name it ›</a>';
  $('m-sph').hidden=!L.length;$('m-syncst').hidden=!!L.length;
  $('m-sph').innerHTML=L.map(x=>`<li><span>${esc(cap1(phName(x.p.name||'Another device')))}</span>${x.swims?`<b class="bad">missing ${pl(x.swims,'swim')}</b>`:x.n?`<b class="bad">missing ${pl(x.n,'change')}</b>`:'<b class="good">has your changes</b>'}</li>`).join('')}
$('m-ssend').addEventListener('click',()=>sendTo(x=>x.n));
$('m-sget').addEventListener('click',()=>sxOpen('get'));
$('m-sme').addEventListener('click',e=>{if(e.target.closest('#m-sname')){e.preventDefault();goDev()}});
// Home's reminder: new swims added here that a phone hasn't got, naming those phones
function unsent(){if(!S)return null;const L=peerList().filter(x=>x.swims&&live(x.p));if(!L.length)return null;return{n:Math.max(...L.map(x=>x.swims)),peers:L.map(x=>phName(x.p.name||'Another device')),peer:phName(L[0].p.name||'Another device')}}
const unsentTxt=u=>`${u.n} new swim${u.n>1?'s':''} ${u.n>1?'aren\'t':'isn\'t'} on ${andList(u.peers||[u.peer])} yet.`;

// ----- what this phone can change -----
const ACC={full:'Everything',goals:'Goals and notes',view:'View only'};
function applyAccess(){document.body.dataset.access=DEV.access;
  document.querySelectorAll('input[name=acc]').forEach(r=>r.checked=r.value===DEV.access);
  if($('d-name')&&document.activeElement!==$('d-name'))$('d-name').value=DEV.name||'';
  const ps=Object.values(DEV.peers).sort((a,b)=>b.mergedAt-a.mergedAt);
  if($('d-peers'))$('d-peers').textContent=ps.length?'':'Not synced with another device yet.';$('d-peers').hidden=!!ps.length;
  devLine();
  if(S){renderPhones();renderSendWho();renderFiles();swFromDevices()}$('s-undo').hidden=!hasUndo();
  syncVer()}
document.addEventListener('change',e=>{if(e.target.name!=='acc')return;const v=e.target.value;if(v===DEV.access)return;
  DEV.access=v;DEV.pin='';saveDev();applyAccess();renderAll();toast(v==='full'?'This device can change everything.':`This device is now set to ${ACC[v].toLowerCase()}.`)});
$('d-name').addEventListener('change',()=>{DEV.name=$('d-name').value.trim().slice(0,24);saveDev();applyAccess()});
// edit dialog follows the access level
function edAccess(){const a=DEV.access;['ed-date','ed-ev','ed-time','ed-meet'].forEach(id=>$(id).disabled=a!=='full');$('ed-note').disabled=a==='view';
  $('ed-save').hidden=a==='view';$('ed-del').hidden=a!=='full';$('ed-h').textContent=a==='view'?'Race details':a==='goals'?'Add a note':'Edit race';
  $('ed-f').querySelector('[value=cancel]').textContent=a==='view'?'Close':'Cancel';$('ed-f').querySelector('.edbtns').classList.toggle('one',a==='view')}
applyAccess();

// repair: an older version stamped the phone ID into goal.by (the goal date). Put a real date back.
function fixGoalDates(st){let n=0;(st&&st.goals||[]).forEach(g=>{if(g.by&&!/^\d{4}-\d{2}-\d{2}/.test(g.by)){g.dev=g.by;const c=Date.parse(g.created)||Date.now();g.by=new Date(c+56*864e5).toISOString().slice(0,10);n++}});return n}
