// ================= Swimmer view and parent view (VIEW-01–24) =================
// Each phone picks a view (DEV.view: 'swimmer' | 'parent', per phone, never synced, TECH-08). Parent view keeps the
// same data and the same buttons but drops the game: a plain Home, plain results, a plain event page and goal sheet.
// Access levels (SYNC-02) stay separate (VIEW-03). Swimmer view is the app as it was.
function PAR(){return typeof DEV!=='undefined'&&DEV.view==='parent'}
function W(sw,par){return PAR()?par:sw}                       // swimmer words, parent words (VIEW-20)
const poss=n=>`${n}'s`;                                       // VIEW-21: parent view names the swimmer
const srcName=l=>l==='Your own time'?'Own time':l;            // VIEW-35: where a goal comes from
// VIEW-23: the swim-parent joke. A heat sheet with one line highlighted, and the highlighter. No ids (it repeats).
const HEAT='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="17" height="23" rx="1.5" fill="#fff" stroke="#06090f" stroke-width="2"/><path d="M8 9h11M8 13h11M8 21h11" stroke="#9aa6b2" stroke-width="1.6"/><rect x="7" y="15.3" width="13" height="3.4" fill="#f7f13a"/><path d="M8 17h11" stroke="#06090f" stroke-width="1.6"/><g transform="rotate(35 24 18)"><rect x="21" y="8" width="6" height="16" rx="1" fill="#f7f13a" stroke="#06090f" stroke-width="2"/><path d="M21 24l1.5 4h3l1.5-4" fill="#d8d000" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="8" width="6" height="4" fill="#06090f"/></g></svg>';
document.querySelectorAll('.heat-ic').forEach(i=>i.innerHTML=HEAT);
// VIEW-37: the swimmer-view icon, a freestyle swimmer (cap, goggles, arm over the water). No ids (it repeats).
const SWIMI='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 22.5c2.4-2 4.6-2 7 0s4.6 2 7 0 4.6-2 7 0 4.6 2 7 0V30H2z" fill="#5fc4ff" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 17.5C15 9 22 4.5 28 8.5" fill="none" stroke="#06090f" stroke-width="6" stroke-linecap="round"/><path d="M13.5 17.5C15 9 22 4.5 28 8.5" fill="none" stroke="#f6c89c" stroke-width="2.6" stroke-linecap="round"/><circle cx="10.5" cy="18" r="5.6" fill="#f6c89c" stroke="#06090f" stroke-width="2"/><path d="M4.9 18a5.6 5.6 0 0 1 11.2 0z" fill="#ff6b3d" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><rect x="9.6" y="17.6" width="5.6" height="3.2" rx="1.4" fill="#1b2a3a" stroke="#06090f" stroke-width="1.4"/><path d="M2 22.5c2.4-2 4.6-2 7 0s4.6 2 7 0 4.6-2 7 0 4.6 2 7 0" fill="none" stroke="#06090f" stroke-width="2"/></svg>';
const SYNCI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v13M3.5 13.5 7 17l3.5-3.5M17 20V7M13.5 10.5 17 7l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // SYNC-26: the view menu's Sync item
document.querySelectorAll('.sw-ic').forEach(i=>i.innerHTML=SWIMI);

// ----- switching (VIEW-05, VIEW-06) -----
function applyView(){const par=PAR();document.body.dataset.view=par?'parent':'swimmer';
  $('mv-sw').setAttribute('aria-pressed',!par);$('mv-par').setAttribute('aria-pressed',par);
  document.querySelectorAll('input[name=dview]').forEach(r=>r.checked=r.value===(par?'parent':'swimmer'));
  $('d-view').textContent=`This device: ${par?'Grown-up':'Swimmer'} view. Views don't affect syncing.`;   // VIEW-07
  $('ab-view').setAttribute('aria-label',`View: ${par?'grown-up':'swimmer'}. Change view`);   // VIEW-37
  document.querySelectorAll('.ab-vseg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(par?'parent':'swimmer'))));devLine();
  $('sb-view').textContent=par?'Try swimmer view':'Try grown-up view';                                   // VIEW-19
  if(par){clearInterval(HTIMER);stopPool()}}
function setView(v,quiet){v=v==='parent'?'parent':'swimmer';if(v===(DEV.view||'swimmer')){applyView();return}
  DEV.view=v;if(v==='parent'&&!DEV.parIntro)DEV.parIntro=1;saveDev();applyView();renderAll();   // 1: show the one-time line (VIEW-06)
  if(!quiet)toast(v==='parent'?`Grown-up view is on. Switch back ${switchWhere()}.`:'Swimmer view is on.')}
const switchWhere=()=>matchMedia('(min-width:1024px)').matches?'at the top of the sidebar':'with the heat sheet at the top';
$('mv-sw').addEventListener('click',()=>setView('swimmer'));
$('mv-par').addEventListener('click',()=>setView('parent'));
document.addEventListener('change',e=>{if(e.target.name==='dview')setView(e.target.value)});
$('sb-view').addEventListener('click',()=>{setView(PAR()?'swimmer':'parent');location.hash='home'});
// VIEW-37: the view button in the app bar shows the view this device is in; its menu switches and names the device.
// On a computer the sidebar has the two views written out instead, and the device's name under them.
function vMenu(open){const m=$('ab-vmenu'),b=$('ab-view');if(open==null)open=m.hidden;
  if(open){const par=PAR(),it=(v,ic,t)=>{const on=(v==='parent')===par;return`<button type="button" role="menuitemradio" aria-checked="${on}" data-v="${v}"><i class="${v==='parent'?'heat-ic':'sw-ic'}">${ic}</i><span>${t}</span>${on?'<b aria-hidden="true">✓</b>':''}</button>`};
    m.innerHTML=it('swimmer',SWIMI,'Swimmer view')+it('parent',HEAT,'Grown-up view')+`<a role="menuitem" href="#sync" class="ab-vsync">${SYNCI}<span>Sync</span><i class="ab-dot"${$('ab-setdot').hidden?' hidden':''}></i><b aria-hidden="true">›</b></a><a role="menuitem" href="#sync" class="ab-vdev"><small>This device</small><span>${DEV.name?esc(DEV.name):'Name this device'} ›</span></a>`;
    m.style.top=(b.offsetTop+b.offsetHeight+6)+'px';abMenu(false)}   // one menu at a time
  m.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open){const box=m.offsetParent||document.body,max=box.clientWidth-m.offsetWidth-8;m.style.left=Math.max(4,Math.min(b.offsetLeft+b.offsetWidth-m.offsetWidth,max))+'px'}}
$('ab-view').addEventListener('click',e=>{e.stopPropagation();vMenu();if(!$('ab-vmenu').hidden&&e.detail===0)$('ab-vmenu').querySelector('[aria-checked=true]').focus()});
$('ab-vmenu').addEventListener('click',e=>{const x=e.target.closest('[data-v]'),d=e.target.closest('.ab-vdev');vMenu(false);if(x)setView(x.dataset.v);
  if(d){e.preventDefault();goDev()}});
document.addEventListener('click',e=>{if(!$('ab-vmenu').hidden&&!e.target.closest('#ab-vmenu,#ab-view'))vMenu(false)});
document.addEventListener('keydown',e=>{const m=$('ab-vmenu');if(m.hidden)return;if(e.key==='Escape'){vMenu(false);$('ab-view').focus();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const it=[...m.querySelectorAll('[role^=menuitem]')],i=it.indexOf(document.activeElement);it[i<0?(e.key==='ArrowDown'?0:it.length-1):(i+(e.key==='ArrowDown'?1:it.length-1))%it.length].focus()}});
window.addEventListener('hashchange',()=>vMenu(false));
document.querySelectorAll('.ab-vseg button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.v)));
// SYNC-22: the device's name in the sidebar, and at the top of Sync with its view and access level
function devLine(){$('ab-dev').innerHTML=DEV.name?`This device: <b>${esc(DEV.name)}</b>`:'Name this device ›';
  $('s-me-n').textContent=DEV.name?`This device: ${DEV.name}`:'This device has no name yet';$('s-me-e').textContent=DEV.name?'Edit':'Name it';
  $('s-me-d').textContent=`${DEV.view==='parent'?'Grown-up':'Swimmer'} view · ${ACC[DEV.access]||'Everything'}`}
$('s-me').addEventListener('click',()=>{$('m-device').scrollIntoView({block:'center'});$('d-name').focus({preventScroll:true})});
// setup and "Joining from another phone?" ask who uses the phone (VIEW-04); nothing is pre-selected
const whoOf=n=>(document.querySelector(`input[name=${n}]:checked`)||{}).value||'';
function joinWho(e){const w=whoOf('jwho');$('e-jwho').textContent=w?'':'Pick Swimmer or Grown-up first.';if(!w){e.preventDefault();e.stopImmediatePropagation();return}
  DEV.view=w;const dn=$('f-jdev').value.trim().slice(0,24);if(dn)DEV.name=dn;saveDev()}   // SYNC-21
$('f-joinfile').addEventListener('click',joinWho);$('f-joingo').addEventListener('click',joinWho,true);

// ----- parent Home (VIEW-32–36, VIEW-12, VIEW-13, VIEW-25) -----
// Three parts, each with a big heading: Coming up (next meet, birthday, To do), Last meet (swims, new cuts), This season's goals.
const PARSTR={open:false};   // .open: Strengths; .nog: the "no goal yet" list (stays open until reload)
// VIEW-35: what kind of goal it is, from the shark's key: a USA standard, Sectionals or a state cut, your own cuts, your own time
const goalKind=k=>/^c:/.test(k)?'club':k==='sect'||k==='state'?'sect':k==='time'?'own':'usa';
const KINDS=[['usa','USA standard'],['sect','Sectionals / state'],['club','Your own cuts'],['own','Own time']];
const gapS=g=>(Math.round(g*100)/100).toFixed(2);
function renderParHome(){const rows=D(),p=P(),evs=evsWith(rows),box=$('par-home'),can=DEV.access!=='view',full=DEV.access==='full';
  clearInterval(HTIMER);stopPool();box.hidden=false;
  $('h-home').textContent=`${poss(p.name)} swimming`;
  const st=evs.map(ev=>{const a=good(rows,ev);return{ev,a,b:bestOf(a),l:latestOf(a)}}).map(o=>({...o,x:statusOf(o.ev,o.b)}));
  const cutoff=T-365*DAY,live=st.filter(o=>o.l.d.t>=cutoff);
  if(!evs.length){box.innerHTML=`<div class="empty"><p><b>No races yet.</b> Add ${esc(poss(p.name))} times and every event shows up here with its goal.</p>${full?'<a class="btn pri" href="#add">Add race times</a>':''}</div>`;return}
  // To do: things to act on, each with its button and its way out (VIEW-39, VIEW-25)
  const td=[];const item=(k,html,act,x)=>td.push({k,html,act,x});
  const mq=meetDue();if(mq)item('meet',`Add times from <b>${esc(mq.meet)}</b>`,'Add','Not this one');
  backupNotice();if(!$('home-bk').hidden)item('bk',S.lastBackup?`Time for a backup: ${S.dirty||0} change${S.dirty===1?'':'s'} since the last one.`:`Save a backup. Everything lives only on this ${/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'device'}.`,'Back up','Next week');
  const ck=checks().length;if(ck)item('chk',`Check ${ck} result${ck>1?'s':''}`,'Review');
  const ng=live.filter(o=>!goalFor(o.ev));if(ng.length&&can)item('goals',`Set goals for ${ng.length} event${ng.length>1?'s':''}`,'Set goals');
  const nq=parNews();   // What's new: its own small line at the bottom of Home (VIEW-13)
  const wn=nq?`<p class="ph-wn"><span><b>New in Shark Chase${nq.length>1?'':` (Version ${nq[0].v})`}:</b> ${nq.flatMap(e=>e.app).slice(0,4).map(esc).join(' ')}</span><button type="button" class="ph-go" data-go="news">See all ›</button><button type="button" class="ph-x" data-x="news" aria-label="Close">×</button></p>`:'';
  if(nq)parNewsShown(nq);
  const intro=DEV.parIntro===1?`<p class="ph-intro"><i class="heat-ic">${HEAT}</i><span><b>This is grown-up view: the same app without the chase. Switch back ${switchWhere()}.</b> Hours in the stands, waiting for the events you highlighted on a heat sheet you printed from a water-stained photo your kid took of the coach's copy. You've earned this.</span><button type="button" class="ph-x" data-x="intro" aria-label="Close">×</button></p>`:'';
  // ---- Coming up (VIEW-32, VIEW-39): the next meet, the birthday, then the to-dos ----
  const m=upcomingMeets()[0];let meet='';
  if(m){const d=Math.round((m.t-T)/DAY),wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(m.t).getUTCDay()];
    meet=`<a class="ph-meet" href="#meets"><span class="ph-when">${esc(`${wd} ${shortDate(m.t)} · ${d<=0?'today':d===1?'tomorrow':`in ${d} days`}`)}</span><b>${esc(m.meet)}</b><span>${[m.type,m.start,m.home===true?'home':m.home===false?'away':''].filter(Boolean).map(esc).join(' · ')}</span></a>`}
  else meet=`<a class="ph-meet ph-nomeet" href="#meets"><b>No meet on the schedule</b><span>${full?'Add one in Meets ›':'Meets ›'}</span></a>`;
  const nb=nextBday(p.birth),na=ageAt(p.birth,nb),days=Math.round((nb-T)/DAY);
  const bday=agFor(na)!==agNow()&&days<=120?`<p class="ph-bday">${esc(p.name)} turns ${na} in ${MN[new Date(nb).getUTCMonth()]} and moves up to ${agFor(na)}. USA cuts get faster then.</p>`:'';
  const nTd=td.length?`${td.length} thing${td.length>1?'s':''} to do`:'nothing right now';   // "Before then" only when every to-do can be done before the next meet
  const tdh=m&&!mq?`Before then <span>· ${nTd}</span>`:`To do <span>· ${nTd}</span>`;
  const todo=`<h4 class="ph-tdh">${tdh}</h4>${td.length?`<ul class="ph-todo" id="ph-td">${td.map(t=>`<li><span class="ph-box" aria-hidden="true"></span><span class="ph-tx">${t.html}</span>${t.x?`<button type="button" class="ph-x${t.x==='×'?'':' ph-xt'}" data-x="${t.k}">${esc(t.x)}</button>`:''}<button type="button" class="ph-go" data-go="${t.k}">${t.act}</button></li>`).join('')}</ul>`:''}`;
  const up=`<section class="ph-part ph-up" id="ph-up" aria-labelledby="ph-up-h"><h3 class="ph-sh" id="ph-up-h">Coming up</h3>${meet}${bday}${todo}</section>`;
  // ---- Last meet (VIEW-34): every swim with its tags, a summary, then cuts made (VIEW-12) ----
  const ind=rows.filter(r=>!r.relay&&r.s!=null&&r.d),lt=ind.reduce((a,r)=>r.d.t>a.d.t?r:a,ind[0]),lt0=lt;let last='';   // a cut made at another meet names it (VIEW-34)
  const pg=DEV.parGoat||{},made=live.filter(o=>o.x.k==='goat'&&goatsSeen()[o.ev]!==o.x.t.s&&pg[o.ev]!==o.x.t.s);   // VIEW-12: never marks them celebrated
  const cuts=made.length?`<div class="ph-made" id="ph-made"><p><b>New ${made.length>1?'cuts':'cut'} made ✓</b><span>${made.map(o=>esc(`${o.ev} ${srcName(o.x.t.label)}${o.b.meet&&(!lt0||o.b.meet!==lt0.meet)?` at ${o.b.meet}`:''}`)).join(' · ')}</span></p><button type="button" class="ph-x" data-x="made" aria-label="Close">×</button></div>`:'';
  if(lt){const list=ind.filter(r=>r.meet===lt.meet&&r.d.t>lt.d.t-4*DAY&&r.d.t<=lt.d.t).sort((a,b)=>(ORDER.indexOf(a.event)+1||99)-(ORDER.indexOf(b.event)+1||99)).map(r=>[r,swimTags(r,rows)]);
    const npb=list.filter(([,t])=>t.some(x=>x[0]==='pb')).length,nmade=list.filter(([,t])=>t.some(x=>x[0]==='made')).length;
    const chips=[`${list.length} swim${list.length>1?'s':''}`,npb&&`${npb} new best${npb>1?'s':''}`,nmade&&`${nmade} cut${nmade>1?'s':''} made`].filter(Boolean);
    last=`<section class="ph-part" id="ph-last" aria-labelledby="ph-last-h"><h3 class="ph-sh" id="ph-last-h">Last meet</h3><p class="ph-sub">${esc(lt.meet)} · ${esc(lt.date)}</p>
      <p class="ph-chips">${chips.map((c,i)=>`<span class="${i?'good':''}">${esc(c)}</span>`).join('')}</p>
      <ul class="ph-swims">${list.map(([r,tg])=>`<li><a href="${evHash(r.event)}"><span class="ps-ev">${esc(r.event)}</span><b class="ps-t">${esc(r.time)}</b><span class="ps-tg">${tg.map(([k,t])=>`<i class="pt pt-${k}">${esc(t)}</i>`).join('')}</span></a></li>`).join('')}</ul>
      <a class="ph-more" href="#races">All results ›</a>${cuts}</section>`}
  else last=cuts;
  // ---- This season's goals (VIEW-35): closest first, a tag for the kind of goal, made ones last, then events with no goal ----
  const gl0=live.filter(o=>goalFor(o.ev)).map(o=>({...o,sn:sharkNow(o.ev),g:goalFor(o.ev)}));
  const gl=gl0.filter(o=>o.sn&&o.x.k!=='none'),notime=gl0.filter(o=>!o.sn||o.x.k==='none');   // a goal with no time now (e.g. not in this age group) still shows
  const todoG=gl.filter(o=>o.x.k!=='goat').sort((a,b)=>a.x.pct-b.x.pct),doneG=gl.filter(o=>o.x.k==='goat').sort((a,b)=>ORDER.indexOf(a.ev)-ORDER.indexOf(b.ev));
  const tag=sn=>`<i class="pk pk-${goalKind(sn.key)}">${esc(srcName(sn.label))}</i>`;
  const grow=o=>{const q=goalProgress(o.g,o.b),by=o.g.by?`<span>by ${esc(byName(o.g))}</span>`:'';
    return`<li><a class="ph-g" data-ev="${esc(o.ev)}" href="${evHash(o.ev)}"><span class="pg-top"><b class="pg-ev">${esc(o.ev)}</b>${tag(o.sn)}<b class="pg-gap">${gapS(o.x.gap)} to go</b></span>
      <span class="gbar"><i style="width:${Math.round(q.prog*100)}%"></i></span><span class="pg-bot"><span>Best <b>${esc(fmt(o.b.s))}</b> · goal <b>${esc(o.sn.t)}</b></span>${by}</span></a></li>`};
  const mrow=o=>`<li><a class="ph-g ph-gmade" data-ev="${esc(o.ev)}" href="${evHash(o.ev)}"><span class="pg-top"><b class="pg-ev">${esc(o.ev)}</b>${tag(o.sn)}<span class="pg-best">${esc(fmt(o.b.s))}</span><b class="ok">✓ Made</b></span></a></li>`;
  const nrow=o=>`<li><a class="ph-g ph-gnot" data-ev="${esc(o.ev)}" href="${evHash(o.ev)}"><span class="pg-top"><b class="pg-ev">${esc(o.ev)}</b><span class="pg-best">No goal time for ${esc(agNow())} · tap to change it</span></span></a></li>`;
  const kinds=KINDS.filter(([k])=>gl.some(o=>goalKind(o.sn.key)===k));
  const key=kinds.length?`<p class="ph-key" aria-label="Kinds of goal">${kinds.map(([k,n])=>`<i class="pk pk-${k}">${n}</i>`).join('')}</p>`:'';
  let nog='';
  if(ng.length){const dl=[...new Set(ng.map(o=>{const s=sharkNow(o.ev);return s?srcName(s.label):''}).filter(Boolean))];
    nog=`<details class="ph-nog" id="ph-nog"${PARSTR.nog?' open':''}><summary><span>${ng.length} event${ng.length>1?'s':''} with no goal yet<small>${dl.length===1?`Measured against ${esc(dl[0])} for now`:'Measured against the default cuts for now'} · Show</small></span><i class="ph-chev" aria-hidden="true">›</i></summary>
      <ul>${ng.sort((a,b)=>ORDER.indexOf(a.ev)-ORDER.indexOf(b.ev)).map(o=>{const s=sharkNow(o.ev);return`<li><a href="${evHash(o.ev)}"><b>${esc(o.ev)}</b><span>${esc(fmt(o.b.s))}${s?` · ${esc(srcName(s.label))} ${esc(s.t)}`:''}</span>${o.x.k==='none'?'':o.x.k==='goat'?'<b class="ok">✓</b>':`<b class="pg-gap">${gapS(o.x.gap)}</b>`}</a></li>`}).join('')}</ul>
      ${can?'<button type="button" class="ph-go" data-go="goals">Set goals ›</button>':''}</details>`}
  const old=st.length-live.length;
  const goals=`<section class="ph-part" id="ph-goals" aria-labelledby="ph-goals-h"><h3 class="ph-sh" id="ph-goals-h">This season's goals</h3>
    <p class="ph-sub">${gl0.length?`${gl0.length} set · closest first. The colored tag is the kind of goal.`:`No goals set yet.${can?' Pick one for each event, from a USA standard to a time you choose.':''}`}</p>${key}
    ${gl0.length?`<ul class="ph-gl">${todoG.map(grow).join('')}${doneG.map(mrow).join('')}${notime.map(nrow).join('')}</ul>`:''}${nog}
    ${old?`<p class="ph-foot">${old} event${old>1?'s':''} not swum in the last year ${old>1?'are':'is'} in Results.</p>`:''}
    <details class="ph-str" id="ph-str"${PARSTR.open?' open':''}><summary>Strengths: which strokes are strongest ›</summary><div id="ph-str-in"></div></details></section>`;
  box.innerHTML=intro+`<div class="ph-cols"><div class="ph-l">${up}${last}</div><div class="ph-r">${goals}</div></div>`+wn;
  if(PARSTR.open)renderStrengths(rows,st,$('ph-str-in'));
  $('ph-str').addEventListener('toggle',()=>{PARSTR.open=$('ph-str').open;if(PARSTR.open)renderStrengths(rows,st,$('ph-str-in'))});
  const ngd=$('ph-nog');if(ngd)ngd.addEventListener('toggle',()=>PARSTR.nog=ngd.open);
  box.onclick=e=>{const go=e.target.closest('[data-go]'),x=e.target.closest('[data-x]');
    if(go){const k=go.dataset.go;
      if(k==='meet'){useMeet(mq);location.hash='add'}else if(k==='news'){newsDone();location.hash='news'}
      else if(k==='bk')$('m-export').click();else if(k==='chk')location.hash='races';else if(k==='goals')openSeason()}
    else if(x){const k=x.dataset.x;
      if(k==='intro'){DEV.parIntro=2;saveDev();renderHome()}
      else if(k==='made'){DEV.parGoat={...(DEV.parGoat||{})};made.forEach(o=>DEV.parGoat[o.ev]=o.x.t.s);saveDev();renderHome()}
      else if(k==='news'){newsDone();renderHome()}
      else if(k==='bk')$('home-bk-later').click(),renderHome();
      else if(k==='meet'){MEETQ=mq;$('home-meet-x').click()}}}}
// a swim's plain tags: new best and a cut it made (VIEW-14, VIEW-34)
function swimTags(r,rows){const prior=bestOf(good(rows,r.event).filter(o=>o.id!==r.id&&o.d.t<r.d.lo)),t=target(r.event),out=[];
  if(!prior)out.push(['first','First swim']);else if(r.s<prior.s-.004)out.push(['pb',`New best −${(Math.round((prior.s-r.s)*100)/100).toFixed(2)}`]);
  if(t&&r.s<=t.s+.004&&(!prior||prior.s>t.s+.004))out.push(['made',`Made ${t.label==='Your own time'?'the goal':t.label}`]);
  return out}
// What's new in parent view is a News item, never the big page (VIEW-13); it goes after 7 days like the card (REL-09)
function parNews(){const u=unseen();if(!u.length)return null;const n=newsGet()||{};if(n.first&&n.firstFor===u[0].v&&Date.now()-n.first>7*DAY){newsDone();return null}return u}
function parNewsShown(u){const n=newsGet()||{};if(n.firstFor!==u[0].v){n.first=Date.now();n.firstFor=u[0].v;newsSet(n)}}

// ----- plain results screen (VIEW-14): what was added, drops and cuts, no art or confetti -----
function parResults(ids){const rows=D(),set=new Set(ids),added=rows.filter(r=>set.has(r.id));if(!added.length)return;
  const out=added.map(r=>({r,tags:r.relay||r.s==null?[]:swimTags(r,rows)})).sort((a,b)=>b.tags.length-a.tags.length||(ORDER.indexOf(a.r.event)+1||99)-(ORDER.indexOf(b.r.event)+1||99));
  const pbs=out.filter(o=>o.tags.some(t=>t[0]==='pb')).length,cuts=out.filter(o=>o.tags.some(t=>t[0]==='made')).length,meets=[...new Set(added.map(r=>r.meet))];
  $('res').classList.add('plain');$('res-hero').hidden=$('res-meter').hidden=true;
  $('res-k').textContent=meets.length===1?`${meets[0]} · ${added[0].date}`:'';
  $('res-h').textContent=`${added.length} swim${added.length>1?'s':''} added`;
  $('res-drop').textContent=[pbs?`${pbs} new best${pbs>1?'s':''}`:'',cuts?`${cuts} cut${cuts>1?'s':''} made`:''].filter(Boolean).join(' · ');
  $('res-list').innerHTML=out.map(({r,tags})=>`<li class="rs${tags.length?' hit':''}"><span class="rs-ev">${esc(r.event)}</span><b class="rs-t">${esc(r.time)}</b>${tags.length?`<span class="rs-tags">${tags.map(([k,t])=>`<i class="pt pt-${k}">${esc(t)}</i>`).join('')}</span>`:''}</li>`).join('');
  const u=unsent();$('res-sync').hidden=!u;if(u)$('res-sync-t').textContent=unsentTxt(u)+' Send them so the devices match.';
  RESGOATS=[];$('res-goat').hidden=true;$('res-goals').textContent='Set next goals';
  $('res-goals').hidden=DEV.access==='view'||!pbs&&!cuts;
  $('res').showModal();$('res-h').focus()}

// ----- the goal sheet in parent view: no Grizzly/Orca choice, the beast % stays with a hint (VIEW-16) -----
function parSheet(ev){const par=PAR(),n=P().name;$('e-gsave').textContent=par?'Save goal':'Chase it';
  $('e-more-s').textContent=par?'More options: focus and beast mode':'More options: focus and beast';
  $('e-gbp').querySelectorAll('option').forEach(o=>o.textContent=`${o.value}% of the ${par?'goal':'shark'}`);
  $('gbp-par').textContent=`On ${poss(n)} device, beast mode starts this close to the goal.`}
applyView();

// the plain goal card on the event page (VIEW-15): "Goal 1:00.29 (USA BB) by Jan 14 · 0.51 to go"
function parGoalCard(ev,sn,x,b,can){const pk=pickOf(ev);
  if(!sn)return`<p class="gm-copy">No cut for the ${esc(ev)} in this age group.${can?' Set an own-time goal.':''}</p>${can?'<button type="button" class="btn pri gm-pick" data-pick="time">Set a goal</button>':''}`;
  if(x.k==='goat'){const n=nextShark(ev,b.s);return`<p class="gm-copy"><b class="ok">✓ Made ${esc(sn.label)} ${esc(sn.t)}</b>${pk?'':' (default cut)'}</p>${n?`<p class="gm-small">Next cut: ${esc(n.label)} ${esc(n.t)} · ${gapTxt(b.s-n.s)} to go</p>`:''}${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(n?n.key:'time')}">Set the next goal ›</button>`:''}`}
  const go=gapTxt(b.s-sn.s);
  if(!pk)return`<p class="gm-copy">No goal yet. Default cut: <b>${esc(sn.label)} ${esc(sn.t)}</b> · ${go} to go</p>${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(pickKey(ev))}">Set a goal</button>`:''}`;
  const q=goalProgress(pk,b),late=q.days!=null&&q.days<0,dk=defKey(ev),d=sharkTime(ev,dk);
  return`<p class="gm-copy"><b>Goal ${esc(sn.t)}</b> (${esc(srcName(sn.label))})${pk.by?` by ${esc(byName(pk))}`:''} · ${go} to go</p>`
    +(late?`<p class="gm-late">The goal date passed.${can?` <label>New date? <input type="date" id="e-newby" aria-label="New goal date"></label>`:''}</p>`:'')
    +`<div class="gbar" aria-hidden="true"><i style="width:${Math.round(q.prog*100)}%"></i></div><p class="gm-small">From ${esc(pk.start||fmt(q.now))}${pk.created?` on ${esc(shortDate(Date.parse(pk.created)))}`:''}${q.days!=null&&!late?` · ${daysTxt(q.days)} left`:''}${pk.focus?` · Focus: ${esc(pk.focus)}`:''}</p>`
    +(can?`<p class="gm-btns"><button type="button" class="linkbtn" data-pick="${esc(sn.key)}">⚙ Change</button>${d?`<button type="button" class="linkbtn" id="e-gdef">Back to the default (${esc(d.label)} ${esc(d.t)})</button>`:''}</p>`:'')}
