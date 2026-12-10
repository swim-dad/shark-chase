// ================= several swimmers on one phone (TEAM-01–14, stage 1) =================
// The open swimmer lives in sharkchase.v1 exactly as before (S); the others wait in sharkchase.others {sid: doc}.
// Switching swaps them, so every screen keeps working on one swimmer (TEAM-02). Meets belong to the team (MEETS-07):
// S.schedule always holds the team's whole list and moves to whoever is open; meetFor() hides the ones a swimmer skips.
// What this phone remembers per swimmer (sharkchase.goats) moves with them too (TEAM-14).
const OKEY='sharkchase.others',TKEY='sharkchase.team';
const newSid=()=>'s'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('');   // permanent swimmer id (SYNC-07)
const TCOL=['#ffd166','#9fd3f2','#c9e7b8','#f4c7d9','#d9c9f2','#f7b98b','#a8e0d4','#e3d39c'];   // TEAM-11: given out in order
function othersGet(){if(PREVIEW)return{};try{return JSON.parse(localStorage.getItem(OKEY))||{}}catch(x){return{}}}
function othersSave(o){if(PREVIEW)return true;try{Object.keys(o).length?localStorage.setItem(OKEY,JSON.stringify(o)):localStorage.removeItem(OKEY);return true}catch(x){return false}}
function teamGet(){if(PREVIEW)return{};try{return JSON.parse(localStorage.getItem(TKEY))||{}}catch(x){return{}}}
function teamSave(t){if(PREVIEW)return;try{localStorage.setItem(TKEY,JSON.stringify(t))}catch(x){}}
function teamForget(){try{[OKEY,TKEY].forEach(k=>localStorage.removeItem(k))}catch(x){}}
// every swimmer gets a permanent id (SYNC-07); a phone set up before this keeps its swimmer as the first one (TEAM-14)
function teamFix(s){if(!s)return s;let ch=false;if(!s.sid){s.sid=newSid();ch=true}
  const o=othersGet();if(o[s.sid]){delete o[s.sid];othersSave(o)}   // a switch cut short: the copy in sharkchase.v1 wins
  const t=teamGet();t.order=t.order||[];t.col=t.col||{};
  [s.sid,...Object.keys(o)].forEach(id=>{if(!t.order.includes(id)){t.order.push(id);ch=true}if(t.col[id]==null){t.col[id]=t.next||0;t.next=(t.next||0)+1;ch=true}});
  if(ch){teamSave(t);save(s)}return s}
function roster(){if(!S)return[];const o=othersGet(),t=teamGet(),all={...o,[S.sid]:S},order=(t.order||[]).filter(id=>all[id]);
  Object.keys(all).forEach(id=>{if(!order.includes(id))order.push(id)});
  return order.map(id=>({sid:id,p:all[id].profile,rows:(all[id].rows||[]).length,col:TCOL[((t.col||{})[id]||0)%TCOL.length],open:id===S.sid}))}
const multi=()=>!!S&&Object.keys(othersGet()).length>0;
const meetFor=m=>!m.who||!S||!S.sid||m.who.includes(S.sid);
const tav=(name,col)=>`<i class="tav" style="background:${col}" aria-hidden="true">${esc((name||'?').trim()[0]||'?').toUpperCase()}</i>`;
const goatsRaw=()=>{try{return localStorage.getItem(GKEY)}catch(x){return null}};
// open another swimmer: write both copies first, then the new open one, then drop its waiting copy (a crash never loses one)
function switchTo(sid,view){if(!S||!sid||sid===S.sid)return false;const o=othersGet(),doc=o[sid];if(!doc)return false;
  const cur={...S};delete cur.schedule;const g=goatsRaw();if(g)cur.goatsSeen=g;else delete cur.goatsSeen;
  o[S.sid]=cur;if(!othersSave(o)){toast('This browser blocked saving. Turn off private browsing, then try again.');return false}
  const tomb={...(doc.tomb||{})};Object.entries(S.tomb||{}).forEach(([k,v])=>{if(!(tomb[k]>=v))tomb[k]=v});   // meet removals travel with the meets
  delete $('m-ag').dataset.touched;   // Shark times start at the new swimmer's own age group
  const next={...doc,schedule:S.schedule||[],tomb};const ng=next.goatsSeen;delete next.goatsSeen;
  if(!save(next)){toast('This browser blocked saving. Turn off private browsing, then try again.');return false}
  try{ng?localStorage.setItem(GKEY,ng):localStorage.removeItem(GKEY)}catch(x){}
  delete o[sid];othersSave(o);
  S=next;RECENT=[];BATCH=null;PENDING=null;HI=0;NEWGOATS=[];
  const v=view||location.hash.slice(1)||'home';showMain(/^event\//.test(v)?'home':v);return true}
// a new swimmer copies "For everyone" from the open one: state, own cuts, default goal (SETUP-09)
function newSwimmer(name,birth,sex){const p=P();
  return{v:1,sid:newSid(),profile:{name,birth,sex,state:p.state||'none',customCuts:p.customCuts||null,course:'SCY',target:p.target||'B',
    sharks:(p.sharks||[]).map(c=>({...c,cuts:{...c.cuts}})),beastPct:3,created:new Date().toISOString(),u:Date.now()},
    rows:[],goals:[],dismissed:[],tomb:{},lastBackup:null,dirty:0}}
function addSwimmer(doc,meets){const o=othersGet();o[doc.sid]=doc;if(!othersSave(o))return false;
  tmEnroll(doc);
  if(meets&&meets.length){const have=new Set((S.schedule||[]).map(m=>m.id)),add=meets.filter(m=>m&&m.id&&!have.has(m.id)).map(m=>({...m,who:[doc.sid]}));
    if(add.length){S.schedule=[...(S.schedule||[]),...add];persist()}}
  return switchTo(doc.sid,'home')}
// TEAM-12: off this phone only; never sent as a deletion, and later files for them are skipped
function removeSwimmer(sid){const r=roster();if(r.length<2)return;const who=r.find(x=>x.sid===sid);if(!who)return;
  if(sid===S.sid){const next=r.find(x=>x.sid!==sid);switchTo(next.sid,'team')}
  const o=othersGet();delete o[sid];othersSave(o);
  const t=teamGet();t.order=(t.order||[]).filter(x=>x!==sid);t.removed={...(t.removed||{}),[sid]:Date.now()};teamSave(t);
  if((S.schedule||[]).some(m=>m.who&&m.who.includes(sid)))commit(()=>{S.schedule.forEach(m=>{if(m.who&&m.who.includes(sid))m.who=m.who.filter(x=>x!==sid)})},`Removed ${who.p.name} from this device.`,false);
  else{renderAll();toast(`Removed ${who.p.name} from this device.`)}}
// a swimmer's id changes when two older phones gave the same kid different ids: both keep the smaller one (TEAM-14)
function renameSid(from,to){if(!from||!to||from===to)return;const t=teamGet();
  if(S.sid===from){S.sid=to;persist()}else{const o=othersGet();if(o[from]){o[to]={...o[from],sid:to};delete o[from];othersSave(o)}}
  t.order=(t.order||[]).map(x=>x===from?to:x);if(t.col&&t.col[from]!=null){t.col[to]=t.col[from];delete t.col[from]}teamSave(t);
  (S.schedule||[]).forEach(m=>{if(m.who)m.who=m.who.map(x=>x===from?to:x)});persist()}
// which swimmer an incoming file is for: matchSw() in review.js (SYNC-07/08)

// ----- header chip and switch menu (TEAM-20) (Sync is in the top bar on a computer, SYNC-24) -----
// TEAM-20: the chip shows for one swimmer too, so the name is in the same place on every device
function teamUI(){const m=multi();document.body.classList.toggle('multi',m);$('ab-team').hidden=false;
  const me=roster().find(x=>x.open);$('ab-team').innerHTML=`${tav(P().name,me?me.col:TCOL[0])}<span>${esc(P().name)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  $('ab-team').setAttribute('aria-label',m?`${P().name}. Switch swimmer`:`${P().name}. Swimmer menu`);
  $('m-teambox').hidden=!m;if(m&&document.activeElement!==$('m-team'))$('m-team').value=teamGet().name||'';
  // ADD-06: on Add, pick who the times are for
  $('a-whobox').hidden=!m;if(m)$('a-who').innerHTML=roster().map(x=>`<option value="${esc(x.sid)}"${x.open?' selected':''}>${esc(x.p.name)}</option>`).join('');
  whoBoxes()}
// MEETS-07: "Who's swimming" ticks on the meet forms (everyone ticked by default)
function whoBoxes(sel){const m=multi(),r=m?roster():[];['mt-who','mted-who'].forEach(id=>{$(id+'box').hidden=!m;if(!m)return;
  const on=id==='mted-who'?sel:null;$(id).innerHTML=r.map(x=>`<label class="wchk"><input type="checkbox" value="${esc(x.sid)}"${!on||on.includes(x.sid)?' checked':''}> ${esc(x.p.name)}</label>`).join('')})}
function whoPicked(id){if(!multi())return{ok:true};const all=[...$(id).querySelectorAll('input')],on=all.filter(i=>i.checked).map(i=>i.value);
  return on.length?{ok:true,who:on.length===all.length?undefined:on}:{ok:false}}
const whoLine=m=>{if(!m.who||!multi())return'';const r=roster(),n=m.who.map(id=>(r.find(x=>x.sid===id)||{}).p?.name).filter(Boolean);return n.length?` · ${n.join(', ')}`:''};

// ----- the Swimmers screen: switcher, add, remove, details (TEAM-17, TEAM-09, TEAM-12, TEAM-13) -----
let TMOPEN=false,TMDEL=false;
function renderTeam(){const r=roster(),t=teamGet(),full=DEV.access==='full';
  $('h-team').textContent=r.length>1&&t.name?t.name:'Swimmers';renderMore();$('m-swh').textContent=r.length>1?`${P().name}'s details`:'Details';$('m-edit').textContent=`Edit ${P().name}'s details`;
  $('tm-sub').textContent=r.length>1?`${r.length} swimmers · tap one to switch`:W('Add a brother, sister or teammate. Each swimmer has their own races, goals and sharks; you switch between them with a tap.','Add a brother, sister or teammate. Each swimmer has their own races and goals; you switch between them with a tap.');
  $('tm-note').hidden=r.length<6;
  $('tm-list').innerHTML=r.map(x=>{const a=ageAt(x.p.birth,T);return`<div class="tm-row${x.open?' open':''}"><button type="button" class="tm-b" data-sid="${esc(x.sid)}"${x.open?' aria-current="true"':''}>${tav(x.p.name,x.col)}<span class="tm-m"><b>${esc(x.p.name)}</b><span>${x.p.bguess?'Add birth month for USA cuts':`${a} · ${agFor(a)} ${esc(x.p.sex)}`} · ${x.rows} swim${x.rows===1?'':'s'}</span></span><span class="tm-go">${x.open?'Open now':'›'}</span></button>${TMDEL&&full&&r.length>1?`<button type="button" class="tm-x" data-sid="${esc(x.sid)}">Remove</button>`:''}</div>`}).join('');
  $('tm-open').hidden=TMOPEN||!full;$('tm-form').hidden=!TMOPEN||!full;$('tm-del').hidden=!full||r.length<2;$('tm-del').textContent=TMDEL?'Done removing':'Remove a swimmer from this device…';
  $('tm-delhint').hidden=!TMDEL;renderTeamCmp()}
function tmForm(open,tab){TMOPEN=open;['e-tm','e-tmfile'].forEach(id=>$(id).textContent='');renderTeam();if(!open){$('tm-open').focus();return}
  tmTab(tab||'new');$('tm-fh').focus()}
function tmTab(tab){const nw=tab==='new';$('tm-t1').setAttribute('aria-selected',nw);$('tm-t2').setAttribute('aria-selected',!nw);$('tm-p1').hidden=!nw;$('tm-p2').hidden=nw;
  $('tm-every').textContent=`Uses the same high school state, default goal and your own cuts as ${P().name}. Change them anytime with Edit details below the list.`}
// TEAM-17: "+ Add a swimmer" links (Sync) open the Swimmers screen with the form ready
document.addEventListener('click',e=>{const a=e.target.closest('.tm-addlink');if(!a)return;e.preventDefault();TMOPEN=true;if(location.hash!=='#team')location.hash='team';else renderTeam();
  setTimeout(()=>{tmTab('new');$('tm-fh').focus()},30)});
$('tm-list').addEventListener('click',e=>{const x=e.target.closest('.tm-x');
  if(x){if(!x.dataset.armed){x.dataset.armed=1;const n=roster().find(r=>r.sid===x.dataset.sid);x.textContent=`Tap again to remove ${n?n.p.name:'them'}`;return}
    removeSwimmer(x.dataset.sid);TMDEL=roster().length>1&&TMDEL;renderTeam();return}
  const b=e.target.closest('.tm-b');if(!b)return;if(b.dataset.sid===S.sid){location.hash='home';return}switchTo(b.dataset.sid,'home');toast(`Now showing ${P().name}.`)});
$('tm-open').addEventListener('click',()=>tmForm(true));$('tm-close').addEventListener('click',()=>tmForm(false));
$('tm-t1').addEventListener('click',()=>tmTab('new'));$('tm-t2').addEventListener('click',()=>tmTab('file'));
$('tm-del').addEventListener('click',()=>{TMDEL=!TMDEL;renderTeam()});
MN.forEach((m,i)=>$('tm-bmon').add(new Option(['January','February','March','April','May','June','July','August','September','October','November','December'][i],String(i+1).padStart(2,'0'))));
for(let y=today.getFullYear()-4;y>=today.getFullYear()-20;y--)$('tm-byear').add(new Option(String(y),String(y)));
$('tm-add').addEventListener('click',()=>{const name=$('tm-name').value.trim(),m=$('tm-bmon').value,y=$('tm-byear').value,sex=(document.querySelector('input[name=tmsex]:checked')||{}).value;
  const e=[];if(!name)e.push('Add a name, or a nickname.');if(!m||!y)e.push('Pick the month and year they were born.');else{const a=ageAt(`${y}-${m}`,T);if(a<5||a>19)e.push(`That makes them ${a}. Shark Chase is set up for swimmers aged 5 to 19.`)}
  if(!sex)e.push('Choose boys or girls standards.');$('e-tm').textContent=e.join(' ');if(e.length)return;
  if(!addSwimmer(newSwimmer(name,`${y}-${m}`,sex))){$('e-tm').textContent='This browser blocked saving. Turn off private browsing, then try again.';return}
  TMOPEN=false;$('tm-name').value='';$('tm-bmon').value=$('tm-byear').value='';document.querySelectorAll('input[name=tmsex]').forEach(r=>r.checked=false);
  toast(W(`Added ${name}. Add some times and the shark chase starts.`,`Added ${name}. Add some times to get started.`))});
// SYNC-08: the only way a file brings a new swimmer onto a phone that already has one
$('tm-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';$('e-tmfile').textContent='';if(!f)return;
  try{const F=normFile(JSON.parse(await f.text()),f.name),sw=F.swimmers.filter(x=>x.profile&&x.profile.name&&/^\d{4}-\d{2}$/.test(x.profile.birth||''));if(!sw.length)throw new Error();
    const r=roster(),isHere=x=>r.find(y=>(x.sid&&y.sid===x.sid)||(y.p.birth===x.profile.birth&&y.p.name.trim().toLowerCase()===x.profile.name.trim().toLowerCase()));
    const add=sw.filter(x=>!isHere(x));
    if(!add.length){$('e-tmfile').textContent=`${andList(sw.map(x=>isHere(x).p.name))} ${sw.length>1?'are':'is'} already on this device. To load their changes, open Sync.`;return}
    if(F.dev&&F.dev!==DEV.id){const p=DEV.peers[F.dev]||{};DEV.peers[F.dev]={...p,name:F.who||'Another device',got:Math.max(p.got||0,F.sent||Date.now()),mergedAt:Date.now(),ver:F.ver||0,ack:F.got&&F.got[DEV.id]?+F.got[DEV.id]:(p.ack||0),sids:sw.map(x=>x.sid).filter(Boolean)};saveDev()}
    // SYNC-08: the only way a file brings new swimmers onto a phone that already has one; each comes with their meets
    add.forEach(x=>{const doc={v:1,sid:x.sid||newSid(),profile:x.profile,rows:x.rows,goals:x.goals,dismissed:x.dismissed,tomb:x.tomb,pdel:x.pdel,lastBackup:null,dirty:0};
      const ms=F.schedule.filter(m=>!m.who||m.who.includes(x.sid));if(!addSwimmer(doc,ms))throw new Error();arrDoc({...doc,schedule:ms})});   // SYNC-29
    TMOPEN=false;const n=add.reduce((k,x)=>k+x.rows.length,0);toast(`Added ${andList(add.map(x=>x.profile.name))} with ${n} swim${n===1?'':'s'}.`)}
  catch(x){$('e-tmfile').textContent=x&&x.message==='newer'?NEWER_MSG:'That file isn’t a Shark Chase backup or changes file.'}});
$('a-who').addEventListener('change',()=>{const sid=$('a-who').value;if(switchTo(sid,'add'))toast(`Adding times for ${P().name}.`)});
$('m-team').addEventListener('change',()=>{const t=teamGet();t.name=$('m-team').value.trim().slice(0,40);teamSave(t);toast(t.name?`Team name saved: ${t.name}.`:'Team name cleared.')});

// ----- grown-up Team: plain stats across the team (TEAM-07, TEAM-08) -----
// Every number is worked out the same way as that swimmer's own grown-up Home (HOME-31): S is pointed at each swimmer
// in turn (read only, nothing saved) so target(), statusOf() and sharkNow() see their profile and goals.
let TMEV='',TMSORT='close';
function teamStats(){const keep=S,o=othersGet(),out=[];
  try{roster().forEach(x=>{S=x.open?keep:{...o[x.sid],schedule:keep.schedule||[]};const rows=D(),cut=T-365*DAY,ev={};
    evsWith(rows).forEach(e=>{const a=good(rows,e),l=latestOf(a);if(l.d.t<cut)return;const b=bestOf(a);ev[e]={b,l,x:statusOf(e,b),g:goalFor(e),sn:sharkNow(e)}});
    const L=Object.entries(ev),withG=L.filter(([,v])=>v.g),open=k=>([,v])=>k(v)&&v.x.k!=='goat'&&v.x.k!=='none';
    const pick=a=>a.reduce((m,c)=>!m||c[1].x.pct<m[1].x.pct?c:m,null);
    const cl=pick(L.filter(open(v=>v.g)))||pick(L.filter(open(v=>!v.g)));
    const ind=rows.filter(r=>!r.relay&&r.s!=null&&r.d),lt=ind.length?latestOf(ind):null;
    out.push({sid:x.sid,col:x.col,open:x.open,name:P().name,age:ageNow(),ag:agNow(),sex:P().sex,ev,
      goals:withG.length,made:withG.filter(([,v])=>v.x.k==='goat').length,
      close:cl?{ev:cl[0],gap:cl[1].x.gap,pct:cl[1].x.pct,nog:!cl[1].g}:null,last:lt?{meet:lt.meet,t:lt.d.t}:null})})}
  finally{S=keep}return out}
const togo=(gap,pct)=>`${(Math.round(gap*100)/100).toFixed(2)}<small>${(Math.round(pct*10)/10).toFixed(1)}%</small>`;
function renderTeamCmp(){const box=$('tm-cmp'),r=roster(),show=PAR()&&r.length>1;box.hidden=!show;$('v-team').classList.toggle('cmp',show);if(!show)return;
  const st=teamStats(),evs=ORDER.filter(e=>st.some(s=>s.ev[e])).concat([...new Set(st.flatMap(s=>Object.keys(s.ev)))].filter(e=>!ORDER.includes(e)));
  if(TMEV&&!evs.includes(TMEV))TMEV='';
  $('tm-ev').innerHTML=`<option value="">All events</option>`+evs.map(e=>`<option${e===TMEV?' selected':''}>${esc(e)}</option>`).join('');
  box.querySelector('.tm-sort').hidden=!TMEV;box.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sort===TMSORT));
  const who=s=>`<th scope="row"><span class="tc-n">${tav(s.name,s.col)}<span>${esc(s.name)}<small>${s.age} · ${esc(s.sex)}</small></span></span></th>`;
  let html;
  if(!TMEV){const L=[...st].sort((a,b)=>(a.close?a.close.pct:1e9)-(b.close?b.close.pct:1e9));   // TEAM-08: closest to their own goal first
    html=`<table class="ph-tab tc-tab"><thead><tr><th scope="col">Swimmer</th><th scope="col">Goals</th><th scope="col">Closest goal</th><th scope="col">Last meet</th></tr></thead><tbody>${L.map(s=>`<tr data-sid="${esc(s.sid)}">${who(s)}
      <td class="n">${s.goals} set<small>${s.made} made</small></td>
      <td class="n${s.close&&s.close.nog?' nogc':''}">${s.close?`${esc(s.close.ev)}<small>${(Math.round(s.close.gap*100)/100).toFixed(2)} to go${s.close.nog?' · no goal yet':''}</small>`:s.goals&&s.made===s.goals?'<span class="ok">✓ all made</span>':'—'}</td>
      <td>${s.last?`${esc(s.last.meet||'—')}<small>${esc(shortDate(s.last.t))}</small>`:'No races yet'}</td></tr>`).join('')}</tbody></table>
      <p class="ph-foot">Closest goal is each swimmer's own goal with the least to go, in %. Pick an event to compare times.</p>`}
  else{const L=st.filter(s=>s.ev[TMEV]),out=st.length-L.length,v=s=>s.ev[TMEV];
    L.sort(TMSORT==='fast'?(a,b)=>v(a).b.s-v(b).b.s:(a,b)=>(v(a).x.k==='none'?1e9:v(a).x.pct)-(v(b).x.k==='none'?1e9:v(b).x.pct));
    html=`<table class="ph-tab tc-tab"><thead><tr><th scope="col">Swimmer</th><th scope="col">PR</th><th scope="col">Goal</th><th scope="col">To go</th><th scope="col">By</th></tr></thead><tbody>${L.map(s=>{const e=v(s),made=e.x.k==='goat';
      return`<tr data-sid="${esc(s.sid)}" class="${e.g?'':'nog'}${made?' made':''}">${who(s)}<td class="n">${esc(fmt(e.b.s))}<small>last ${esc(shortDate(e.l.d.t))}</small></td>
      <td class="n">${e.sn?`${esc(e.sn.t)}<small>${esc(srcName(e.sn.label))}${e.g?'':' · no goal yet'}</small>`:'—'}</td>
      <td class="n">${e.x.k==='none'?'—':made?'<span class="ok">✓ made</span>':`<span class="gap">${togo(e.x.gap,e.x.pct)}</span>`}</td><td>${e.g&&e.g.by?esc(shortDate(Date.parse(e.g.by))):'—'}</td></tr>`}).join('')}</tbody></table>
      <p class="ph-foot">${TMSORT==='fast'?'Fastest first.':'Closest to their own goal first, in %, so ages and boys and girls compare fairly.'}${out?` ${out} swimmer${out>1?'s haven’t':' hasn’t'} swum it in the last year.`:''}</p>`}
  $('tm-tab').innerHTML=html}
$('tm-ev').addEventListener('change',()=>{TMEV=$('tm-ev').value;renderTeamCmp()});
$('tm-cmp').querySelector('.tm-sort').addEventListener('click',e=>{const b=e.target.closest('[data-sort]');if(!b)return;TMSORT=b.dataset.sort;renderTeamCmp()});
// a row opens that swimmer: their event page for one event, else their Home
$('tm-tab').addEventListener('click',e=>{const tr=e.target.closest('tr[data-sid]');if(!tr)return;const sid=tr.dataset.sid,ev=TMEV;
  if(sid!==S.sid){switchTo(sid,'home');toast(`Now showing ${P().name}.`)}location.hash=ev?evHash(ev).slice(1):'home'});
// NAV-07: the name chip switches swimmers from a short menu; the Swimmers tab is where you see and manage everyone
function abMenu(open){const m=$('ab-menu'),b=$('ab-team');if(open==null)open=m.hidden;
  // TEAM-20: the open swimmer's row carries the age group; one swimmer gets "Swimmer details ›", a family "All swimmers ›"; "+ Add a swimmer" on Full access
  if(open){const r=roster(),one=r.length<2;m.innerHTML=r.map(x=>`<button type="button" role="menuitem" data-sid="${esc(x.sid)}"${x.open?' aria-current="true"':''}>${tav(x.p.name,x.col)}<span>${esc(x.p.name)}${x.open?`<small class="ab-mag">${x.p.bguess?'':esc(agNow())+' '}${esc(x.p.sex||'')}</small>`:''}</span>${x.open&&!one?'<b aria-hidden="true">✓</b>':''}</button>`).join('')
      +`<a role="menuitem" href="#team">${one?'Swimmer details':'All swimmers'} ›</a>`+(DEV.access==='full'?'<a role="menuitem" class="ab-madd tm-addlink" href="#team">+ Add a swimmer</a>':'')
      +`<a role="menuitem" href="#sync" class="ab-vdev ab-mdev"><small>This device</small><span>${DEV.name?esc(DEV.name):'Name this device'} ›</span></a>`;   // DESK-04: shown on a computer only (CSS); the phone has it in the view menu
    m.style.top=(b.offsetTop+b.offsetHeight+6)+'px';vMenu(false)}   // one menu at a time (VIEW-41)
  m.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open){const box=m.offsetParent||document.body,max=box.clientWidth-m.offsetWidth-8;m.style.left=Math.max(4,Math.min(b.offsetLeft,max))+'px'}}
$('ab-team').addEventListener('click',e=>{e.stopPropagation();abMenu();if(!$('ab-menu').hidden&&e.detail===0)$('ab-menu').querySelector('[role=menuitem]').focus()});   // keyboard opens land on the first name
$('ab-menu').addEventListener('click',e=>{const x=e.target.closest('[data-sid]');abMenu(false);if(e.target.closest('.ab-mdev')){e.preventDefault();goDev()}if(x&&!x.hasAttribute('aria-current'))switchTo(x.dataset.sid)});   // "+ Add a swimmer" is a .tm-addlink: opens Swimmers' form
document.addEventListener('click',e=>{if(!$('ab-menu').hidden&&!e.target.closest('#ab-menu,#ab-team'))abMenu(false)});
document.addEventListener('keydown',e=>{const m=$('ab-menu');if(m.hidden)return;if(e.key==='Escape'){abMenu(false);$('ab-team').focus();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const it=[...m.querySelectorAll('[role=menuitem]')].filter(x=>x.offsetParent),i=it.indexOf(document.activeElement);it[(i+(e.key==='ArrowDown'?1:it.length-1))%it.length].focus()}});
window.addEventListener('hashchange',()=>abMenu(false));
