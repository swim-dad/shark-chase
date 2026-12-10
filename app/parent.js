// ================= Plain view and the Plain / Arcade switch (VIEW-42–50) =================
// Each phone picks a view (DEV.view: 'swimmer' | 'parent', per phone, never synced, TECH-08). Parent view keeps the
// same data and the same buttons but drops the game: a plain Home, plain results, a plain event page and goal sheet.
// Access levels (SYNC-02) stay separate (VIEW-03). Swimmer view is the app as it was.
function PAR(){return typeof DEV!=='undefined'&&DEV.view==='parent'}
function W(sw,par){return PAR()?par:sw}                       // swimmer words, parent words (VIEW-43)
const poss=n=>`${n}'s`;                                       // VIEW-21: parent view names the swimmer
const srcName=l=>l==='Your own time'?'Own time':l;            // HOME-31: where a goal comes from
// VIEW-23: the swim-parent joke. A heat sheet with one line highlighted, and the highlighter. No ids (it repeats).
const HEAT='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="17" height="23" rx="1.5" fill="#fff" stroke="#06090f" stroke-width="2"/><path d="M8 9h11M8 13h11M8 21h11" stroke="#9aa6b2" stroke-width="1.6"/><rect x="7" y="15.3" width="13" height="3.4" fill="#f7f13a"/><path d="M8 17h11" stroke="#06090f" stroke-width="1.6"/><g transform="rotate(35 24 18)"><rect x="21" y="8" width="6" height="16" rx="1" fill="#f7f13a" stroke="#06090f" stroke-width="2"/><path d="M21 24l1.5 4h3l1.5-4" fill="#d8d000" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="8" width="6" height="4" fill="#06090f"/></g></svg>';
document.querySelectorAll('.heat-ic').forEach(i=>i.innerHTML=HEAT);
// NAV-10: the swimmer-view icon, a freestyle swimmer (cap, goggles, arm over the water). No ids (it repeats).
const SWIMI='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 22.5c2.4-2 4.6-2 7 0s4.6 2 7 0 4.6-2 7 0 4.6 2 7 0V30H2z" fill="#5fc4ff" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 17.5C15 9 22 4.5 28 8.5" fill="none" stroke="#06090f" stroke-width="6" stroke-linecap="round"/><path d="M13.5 17.5C15 9 22 4.5 28 8.5" fill="none" stroke="#f6c89c" stroke-width="2.6" stroke-linecap="round"/><circle cx="10.5" cy="18" r="5.6" fill="#f6c89c" stroke="#06090f" stroke-width="2"/><path d="M4.9 18a5.6 5.6 0 0 1 11.2 0z" fill="#ff6b3d" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><rect x="9.6" y="17.6" width="5.6" height="3.2" rx="1.4" fill="#1b2a3a" stroke="#06090f" stroke-width="1.4"/><path d="M2 22.5c2.4-2 4.6-2 7 0s4.6 2 7 0 4.6-2 7 0 4.6 2 7 0" fill="none" stroke="#06090f" stroke-width="2"/></svg>';
const SYNCI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v13M3.5 13.5 7 17l3.5-3.5M17 20V7M13.5 10.5 17 7l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // NAV-10: the view menu's Sync item
document.querySelectorAll('.sw-ic').forEach(i=>i.innerHTML=SWIMI);

// ----- switching (NAV-10, VIEW-42) -----
function applyView(){const par=PAR();if($('main').hidden)delete document.body.dataset.view;else document.body.dataset.view=par?'parent':'swimmer';   // setup keeps its own look
  $('mv-sw').setAttribute('aria-pressed',!par);$('mv-par').setAttribute('aria-pressed',par);
  document.querySelectorAll('input[name=dview]').forEach(r=>r.checked=r.value===(par?'parent':'swimmer'));
  $('d-view').textContent=`This device: ${par?'Plain':'Arcade'} view. Views don't affect syncing.`;   // VIEW-07
  $('ab-view').setAttribute('aria-label',par?'Arcade mode: off. Turn it on':'Arcade mode: on. Switch to plain');$('ab-view').removeAttribute('aria-haspopup');$('ab-view').setAttribute('aria-pressed',String(!par));   // NAV-10: the Arcade switch, one tap
  const tl=(v,t)=>{const e=document.querySelector(`.tabbar a[data-v=${v}] .tl`);if(e)e.textContent=t};tl('home','Goals');
  // VIEW-49: arcade names for the screens
  [['h-races','Meets','Level select'],['h-meets','Meets','Level select'],['h-more','Settings','Options'],['h-sync','Sync','Link phones'],['rv-h','Check the changes','Pick the winners']].forEach(([id,pl,ar])=>{const e=$(id);if(e)e.textContent=par?pl:ar});tl('add',par?'+ Add time':'+ Time');   // NAV-09
  document.querySelectorAll('.ab-vseg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(par?'parent':'swimmer'))));devLine();
  $('sb-view').textContent=par?'Try arcade mode':'Try plain view';                                   // VIEW-19
  if(par)stopPool()}
function setView(v,quiet){v=v==='parent'?'parent':'swimmer';if(v===(DEV.view||'swimmer')){applyView();return}
  DEV.view=v;saveDev();applyView();renderAll();   // no one-time line any more (VIEW-42); the toast says how to switch back
  if(!quiet)toast(v==='parent'?`Plain view is on. Switch back ${switchWhere()}.`:'Arcade mode is on.')}
const switchWhere=()=>matchMedia('(min-width:1024px)').matches?'with the swimmer icon at the top':'with the gamepad at the top';
$('mv-sw').addEventListener('click',()=>setView('swimmer'));
$('mv-par').addEventListener('click',()=>setView('parent'));
document.addEventListener('change',e=>{if(e.target.name==='dview')setView(e.target.value)});
$('sb-view').addEventListener('click',()=>{setView(PAR()?'swimmer':'parent');location.hash='home'});
// NAV-10: the view button in the app bar shows the view this device is in; its menu switches and names the device.
// On a computer the top bar has the two views as icons instead (DESK-04), and the chip menu names the device.
function vMenu(open){const m=$('ab-vmenu'),b=$('ab-view');if(open==null)open=m.hidden;
  if(open){const par=PAR(),it=(v,ic,t)=>{const on=(v==='parent')===par;return`<button type="button" role="menuitemradio" aria-checked="${on}" data-v="${v}"><i class="${v==='parent'?'heat-ic':'sw-ic'}">${ic}</i><span>${t}</span>${on?'<b aria-hidden="true">✓</b>':''}</button>`};
    m.innerHTML=it('swimmer',SWIMI,'Swimmer view')+it('parent',HEAT,'Plain view')+`<a role="menuitem" href="#sync" class="ab-vsync">${SYNCI}<span>Sync</span><i class="ab-dot"${$('ab-setdot').hidden?' hidden':''}></i><b aria-hidden="true">›</b></a><a role="menuitem" href="#sync" class="ab-vdev"><small>This device</small><span>${DEV.name?esc(DEV.name):'Name this device'} ›</span></a>`;
    m.style.top=(b.offsetTop+b.offsetHeight+6)+'px';abMenu(false)}   // one menu at a time
  m.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open){const box=m.offsetParent||document.body,max=box.clientWidth-m.offsetWidth-8;m.style.left=Math.max(4,Math.min(b.offsetLeft+b.offsetWidth-m.offsetWidth,max))+'px'}}
$('ab-view').addEventListener('click',e=>{e.stopPropagation();setView(PAR()?'swimmer':'parent')});   // NAV-10: one tap, no menu
$('ab-vmenu').addEventListener('click',e=>{const x=e.target.closest('[data-v]'),d=e.target.closest('.ab-vdev');vMenu(false);if(x)setView(x.dataset.v);
  if(d){e.preventDefault();goDev()}});
document.addEventListener('click',e=>{if(!$('ab-vmenu').hidden&&!e.target.closest('#ab-vmenu,#ab-view'))vMenu(false)});
document.addEventListener('keydown',e=>{const m=$('ab-vmenu');if(m.hidden)return;if(e.key==='Escape'){vMenu(false);$('ab-view').focus();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const it=[...m.querySelectorAll('[role^=menuitem]')],i=it.indexOf(document.activeElement);it[i<0?(e.key==='ArrowDown'?0:it.length-1):(i+(e.key==='ArrowDown'?1:it.length-1))%it.length].focus()}});
window.addEventListener('hashchange',()=>vMenu(false));
document.querySelectorAll('.ab-vseg button').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.v)));
// SYNC-22: the device's name at the top of Sync with its view and access level (on a computer the chip menu names it too, DESK-04)
function devLine(){$('s-me-n').textContent=DEV.name?`This device: ${DEV.name}`:'This device has no name yet';$('s-me-e').textContent=DEV.name?'Edit':'Name it';
  $('s-me-d').textContent=`${DEV.view==='parent'?'Plain':'Arcade'} · ${ACC[DEV.access]||'Everything'}`}
$('s-me').addEventListener('click',()=>{$('m-device').scrollIntoView({block:'center'});$('d-name').focus({preventScroll:true})});
// setup and "Joining from another phone?" ask for a view (SETUP-11); Arcade is picked to start
const whoOf=n=>(document.querySelector(`input[name=${n}]:checked`)||{}).value||'';
function joinWho(e){const w=whoOf('jwho');$('e-jwho').textContent=w?'':'Pick Arcade or Plain first.';if(!w){e.preventDefault();e.stopImmediatePropagation();return}
  DEV.view=w;const dn=$('f-jdev').value.trim().slice(0,24);if(dn)DEV.name=dn;saveDev()}   // SYNC-21
$('f-joinfile').addEventListener('click',joinWho);$('f-joingo').addEventListener('click',joinWho,true);

// HOME-31: what kind of goal it is, from the shark's key: a USA standard, Sectionals or a state cut, your own cuts, your own time
const gapS=g=>(Math.round(g*100)/100).toFixed(2);
// ----- Plain Home (HOME-29–HOME-33, VIEW-43): the next meet, one notice, then a row per event swum -----
// HOME-30: the 8 high school events in meet order, then the rest in stroke order (Settings › Event order, per device)
const evRank=ev=>{const i=ORDER.indexOf(ev);if(DEV.evOrder==='hs'){const h=HS_EVENTS.indexOf(ev);return h>=0?h:100+(i<0?99:i)}return i<0?99:i};
// HOME-32: one status per event, the same colors as arcade's tags. Power up = a new best this season, not in beast mode yet.
function plainStatus(o){if(o.x.k==='goat')return['goat','GOAT!'];if(o.x.k==='beast')return['beast','Beast mode'];
  return seasonPBs(o.a)?['power','Power up']:['chase','Chasing']}
// HOME-31: the meter fills by how close the best is: 0% at 6% or more behind, half at 3% (the default beast %), full when caught
const meterN=o=>o.x.k==='goat'?10:Math.max(0,Math.min(9,Math.round(10*(1-o.x.pct/6))));
const meter=(n,k)=>`<span class="pm pm-${k}" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i${i<n?' class="on"':''}></i>`).join('')}</span>`;
function renderParHome(){const rows=D(),p=P(),evs=evsWith(rows),box=$('par-home'),can=DEV.access!=='view',full=DEV.access==='full';
  stopPool();box.hidden=false;
  const arc=!PAR();$('h-home').textContent=arc?'Your sharks':'Goals';   // arcade draws the same list as pixel lanes (VIEW-45)
  const st=evs.map(ev=>{const a=good(rows,ev);return{ev,a,b:bestOf(a),l:latestOf(a)}}).map(o=>({...o,x:statusOf(o.ev,o.b)}));
  const cutoff=T-365*DAY,live=st.filter(o=>o.l.d.t>=cutoff),old=st.length-live.length;
  // the next meet, one line (HOME-29)
  const m=upcomingMeets()[0];let meet;
  if(m){const d=Math.round((m.t-T)/DAY),wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(m.t).getUTCDay()];
    meet=`<a class="pl-meet" href="#meets">Next meet <b>${esc(m.meet)}</b> · ${esc(`${wd} ${shortDate(m.t)}`)} · ${d<=0?'today':d===1?'tomorrow':`in ${d} days`}</a>`}
  else meet=`<a class="pl-meet" href="#meets">No meet on the schedule${full?' · <b>Add one ›</b>':''}</a>`;
  // one notice at a time, most important first (HOME-28): the meet just swum, What's new (REL-22), backup, checks, birthday
  const nt=[];const mq=meetDue(),nq=parNews();
  if(mq)nt.push({k:'meet',t:`How did <b>${esc(mq.meet)}</b> go?`,go:'Add times',x:'Not this one'});
  if(nq)nt.push({k:'news',t:`<b>New in Shark Chase${nq.length>1?'':` (Version ${nq[0].v})`}:</b> ${nq.flatMap(e=>e.app).slice(0,3).map(esc).join(' ')}`,go:'See all',x:'×'});
  backupNotice();if(!$('home-bk').hidden)nt.push({k:'bk',t:S.lastBackup?`Time for a backup: ${S.dirty||0} change${S.dirty===1?'':'s'} since the last one.`:`Save a backup. Everything lives only on this ${/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'device'}.`,go:'Back up',x:'Next week'});
  const ck=checks().length;if(ck)nt.push({k:'chk',t:`${ck} result${ck>1?'s':''} to check`,go:'Review'});
  const nb=nextBday(p.birth),na=ageAt(p.birth,nb),days=Math.round((nb-T)/DAY);
  if(agFor(na)!==agNow()&&days<=120)nt.push({k:'bday',t:`${esc(p.name)} turns ${na} in ${MN[new Date(nb).getUTCMonth()]} and moves up to ${agFor(na)}. USA cuts get faster then.`});
  const n0=nt[0];if(n0&&n0.k==='news')parNewsShown(nq);
  const note=n0?`<div class="pl-note" data-k="${n0.k}"><p>${n0.t}</p><span>${n0.go?`<button type="button" class="pl-go" data-go="${n0.k}">${esc(n0.go)}</button>`:''}${n0.x?`<button type="button" class="pl-x" data-x="${n0.k}"${n0.x==='×'?' aria-label="Close"':''}>${esc(n0.x)}</button>`:''}</span></div>`:'';
  // HOME-33: a new plain device starts with Get going; steps tick themselves off, the card goes when they're all done
  const anyGoal=evs.some(ev=>pickOf(ev))||(S.goals||[]).some(g=>g.shark&&g.shark!=='def'),anySwim=!!evs.length;
  const gg=(!anyGoal||!anySwim)&&can&&!arc?`<section class="pl-gg" id="pl-gg"><h3>Get going <small>${1+anyGoal+anySwim} of 3 done</small></h3>
    <p>Each event has a goal. Add times after meets and this screen shows how close ${esc(p.name)} is. That's the whole app.</p>
    <ol><li class="done"><b>Set up ${esc(p.name)}</b></li>
    <li class="${anyGoal?'done':''}"><a href="#goals" data-go="goals"><b>Check the goals</b><span>Every event starts at ${esc((sharkNow('100 Free')||{label:'USA B'}).label)}. Pick harder ones.</span></a></li>
    <li class="${anySwim?'done':''}"><a href="#add"><b>Add a few best times</b><span>Type them, or paste a results page.</span></a></li></ol></section>`:'';
  // the goals: one row per event swum in the last year, its picked goal or the default (HOME-29), in event order (HOME-30)
  const row=o=>{const sn=sharkNow(o.ev),[k,word]=plainStatus(o),made=o.x.k==='goat',pk=pickOf(o.ev);
    if(!sn||o.x.k==='none')return`<li><a class="pl-g pl-gnot" href="${evHash(o.ev)}"><span class="pl-top"><b class="pl-ev">${esc(o.ev)}</b></span><span class="pl-bot">Best ${esc(fmt(o.b.s))} · no goal time for ${esc(agNow())}${can?' · tap to set one':''}</span></a></li>`;
    const kind=pk?srcName(sn.label):`${srcName(sn.label)} · default`,by=pk&&pk.by?`by ${byName(pk)}`:'';
    return`<li><a class="pl-g pl-${k}" data-ev="${esc(o.ev)}" href="${evHash(o.ev)}"><span class="pl-top"><b class="pl-ev">${esc(o.ev)}</b><i class="pl-chip pc-${k}">${esc(word)}</i><b class="pl-gap">${made?'Made it':`${gapS(o.x.gap)} to go`}</b></span>
      ${meter(meterN(o),k)}<span class="pl-bot">Best ${esc(fmt(o.b.s))} · Goal ${esc(sn.t)} · ${esc([kind,by].filter(Boolean).join(' · '))}</span></a></li>`};
  const list=live.slice().sort((a,b)=>evRank(a.ev)-evRank(b.ev));
  const notSwum=ORDER.filter(ev=>!evs.includes(ev)&&sharkNow(ev)).length;
  const goals=evs.length?`${arc?arcLanes(list)+arcScore(list):`<h3 class="pl-h">Goals</h3><ul class="pl-gl">${list.map(row).join('')}</ul>`}
    ${notSwum&&can?`<a class="pl-more" href="#goals" data-go="goals"><span>${notSwum} event${notSwum>1?'s':''} not swum yet</span><b>${W('Pick sharks','Set goals')} ›</b></a>`:''}
    ${old?`<a class="pl-more" href="#races"><span>${old} event${old>1?'s':''} not swum in the last year</span><b>Results ›</b></a>`:''}`
    :`<div class="empty"><p><b>No races yet.</b> Add ${esc(poss(p.name))} times and every event shows up here with its goal.</p>${full?'<a class="btn pri" href="#add">Add race times</a>':''}</div>`;
  box.innerHTML=`${meet}${note}${gg}${goals}`;
  box.onclick=e=>{const go=e.target.closest('[data-go]'),x=e.target.closest('[data-x]');
    if(go){const k=go.dataset.go;
      if(k==='meet'){useMeet(mq);location.hash='add'}else if(k==='news'){newsDone();location.hash='news'}
      else if(k==='bk')$('m-export').click();else if(k==='chk')location.hash='races';else if(k==='goals'){e.preventDefault();openSeason()}}
    else if(x){const k=x.dataset.x;
      if(k==='news'){newsDone();renderHome()}
      else if(k==='bk')$('home-bk-later').click(),renderHome();
      else if(k==='meet'){MEETQ=mq;$('home-meet-x').click()}}}}
// a swim's plain tags: a PR and a cut it made (VIEW-48, HOME-29)
function swimTags(r,rows){const prior=bestOf(good(rows,r.event).filter(o=>o.id!==r.id&&o.d.t<r.d.lo)),t=target(r.event),out=[];
  if(!prior)out.push(['first','First swim']);else if(r.s<prior.s-.004)out.push(['pb',`PR −${(Math.round((prior.s-r.s)*100)/100).toFixed(2)}`]);
  if(t&&r.s<=t.s+.004&&(!prior||prior.s>t.s+.004))out.push(['made',`Made ${t.label==='Your own time'?'the goal':t.label}`]);
  return out}
// What's new in parent view is a News item, never the big page (REL-22); it goes after 7 days like the card (REL-09)
function parNews(){const u=unseen();if(!u.length)return null;const n=newsGet()||{};if(n.first&&n.firstFor===u[0].v&&Date.now()-n.first>7*DAY){newsDone();return null}return u}
function parNewsShown(u){const n=newsGet()||{};if(n.firstFor!==u[0].v){n.first=Date.now();n.firstFor=u[0].v;newsSet(n)}}

// ----- plain results screen (VIEW-48): what was added, drops and cuts, no art or confetti -----
function parResults(ids){const rows=D(),set=new Set(ids),added=rows.filter(r=>set.has(r.id));if(!added.length)return;
  const out=added.map(r=>({r,tags:r.relay||r.s==null?[]:swimTags(r,rows)})).sort((a,b)=>b.tags.length-a.tags.length||(ORDER.indexOf(a.r.event)+1||99)-(ORDER.indexOf(b.r.event)+1||99));
  const pbs=out.filter(o=>o.tags.some(t=>t[0]==='pb')).length,cuts=out.filter(o=>o.tags.some(t=>t[0]==='made')).length,meets=[...new Set(added.map(r=>r.meet))];
  $('res').classList.add('plain');$('res-hero').hidden=$('res-meter').hidden=true;
  $('res-k').textContent=meets.length===1?`${meets[0]} · ${added[0].date}`:'';
  $('res-h').textContent=`${added.length} swim${added.length>1?'s':''} added`;
  $('res-drop').textContent=[pbs?`${pbs} PR${pbs>1?'s':''}`:'',cuts?`${cuts} cut${cuts>1?'s':''} made`:''].filter(Boolean).join(' · ');
  $('res-list').innerHTML=out.map(({r,tags})=>`<li class="rs${tags.length?' hit':''}"><span class="rs-ev">${esc(r.event)}</span><b class="rs-t">${esc(r.time)}</b>${tags.length?`<span class="rs-tags">${tags.map(([k,t])=>`<i class="pt pt-${k}">${esc(k==='pb'?'New PR':t)}</i>`).join('')}</span>`:''}${tags.some(t=>t[0]==='pb')?resNext(r.event,rows):''}</li>`).join('');
  const u=unsent();$('res-sync').hidden=!u;if(u)$('res-sync-t').textContent=unsentTxt(u)+' Send them so the devices match.';
  RESGOATS=[];$('res-goat').hidden=true;$('res-goals').textContent='Set next goals';
  $('res-goals').hidden=DEV.access==='view'||!pbs&&!cuts;
  // GOAT-09: a goal this batch made is a "Goal made" screen: GOAT! chip, the swim and the goal it beat, and the next goal to set
  const rest=rows.filter(r=>!set.has(r.id)),made=[...new Set(added.map(r=>r.event))].map(ev=>{const b=bestOf(good(rows,ev)),x=b&&statusOf(ev,b);
    return x&&x.k==='goat'&&x.t&&statusOf(ev,bestOf(good(rest,ev))).k!=='goat'?{ev,b,x}:null}).filter(Boolean).sort((p,q)=>evRank(p.ev)-evRank(q.ev));
  $('res').classList.toggle('made',!!made.length);
  if(made.length){const g=made[0],n=nextShark(g.ev,g.b.s);
    $('res-h').textContent=made.length>1?`${made.length} goals made`:'Goal made';
    $('res-drop').innerHTML=made.map(o=>`<span class="rs-made"><i class="pl-chip pc-goat">GOAT!</i> ${esc(o.ev)} · <b>${esc(fmt(o.b.s))}</b> beat ${esc(o.x.t.label)} ${esc(fmt(o.x.t.s))}</span>`).join('')+(pbs?`<span>${pbs} PR${pbs>1?'s':''}</span>`:'');
    $('res-goals').textContent=n?`Next ${g.ev} goal: ${n.label} ${fmt(n.s)}`:`Set your next ${g.ev} goal`;$('res-goals').hidden=DEV.access==='view';
    RESNEXT={ev:g.ev,key:n?n.key:'time'}}
  $('res').showModal();$('res-h').focus()}

// VIEW-48: under a new PR, where the event stands now: its chip, the meter and the next step ("4.10 to go · Beast mode 0.17 away")
function resNext(ev,rows){const a=good(rows,ev),b=bestOf(a);if(!b)return'';const x=statusOf(ev,b);if(!x.t||x.k==='none')return'';
  const o={ev,b,x,a},[k,word]=plainStatus(o),bz=Math.max(0,x.gap-x.t.s*pctFor(ev)/100);
  return`<span class="rs-next"><span class="rs-nl"><i class="pl-chip pc-${k}">${esc(word)}</i><span>${x.k==='goat'?`Made ${esc(x.t.label)}`:`${gapS(x.gap)} to go${x.k==='beast'?'':` · Beast mode ${gapS(bz)} away`}`}</span></span>${meter(meterN(o),k)}</span>`}
// ----- the goal sheet in parent view: no Grizzly/Orca choice, the beast % stays with a hint (VIEW-16) -----
function parSheet(ev){const par=PAR(),n=P().name;$('e-gsave').textContent=par?'Save goal':'Start ►';$('l-av').textContent=par?'Beast for this event':'Pick your beast';
  $('e-gbp').querySelectorAll('option').forEach(o=>o.textContent=`${o.value}% of the ${par?'goal':'shark'}`);
  $('gbp-par').textContent=`On ${poss(n)} device, beast mode starts this close to the goal.`}
applyView();

// the plain goal card on the event page (GOAL-22): "Goal 1:00.29 (USA BB) by Jan 14 · 0.51 to go"
function parGoalCard(ev,sn,x,b,can){const pk=pickOf(ev);
  if(!sn)return`<p class="gm-copy">No cut for the ${esc(ev)} in this age group.${can?' Set an own-time goal.':''}</p>${can?'<button type="button" class="btn pri gm-pick" data-pick="time">Set a goal</button>':''}`;
  if(x.k==='goat'){const n=nextShark(ev,b.s);return`<p class="gm-copy"><b class="ok">✓ Made ${esc(sn.label)} ${esc(sn.t)}</b>${pk?'':' (default cut)'}</p>${n?`<p class="gm-small">Next cut: ${esc(n.label)} ${esc(n.t)} · ${gapTxt(b.s-n.s)} to go</p>`:''}${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(n?n.key:'time')}">Set the next goal ›</button>`:''}`}
  const go=gapTxt(b.s-sn.s);
  if(!pk)return`<p class="gm-copy">No goal yet. Default cut: <b>${esc(sn.label)} ${esc(sn.t)}</b> · ${go} to go</p>${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(pickKey(ev))}">Set a goal</button>`:''}`;
  const q=goalProgress(pk,b),late=q.days!=null&&q.days<0,dk=defKey(ev),d=sharkTime(ev,dk);
  return`<p class="gm-copy"><b>Goal ${esc(sn.t)}</b> (${esc(srcName(sn.label))})${pk.by?` by ${esc(byName(pk))}`:''} · ${go} to go</p>`
    +(late?`<p class="gm-late">The goal date passed.${can?` <label>New date? <input type="date" id="e-newby" aria-label="New goal date"></label>`:''}</p>`:'')
    +`<div class="gbar" aria-hidden="true"><i style="width:${Math.round(q.prog*100)}%"></i></div><p class="gm-small">From ${esc(pk.start||fmt(q.now))}${pk.created?` on ${esc(shortDate(Date.parse(pk.created)))}`:''}${q.days!=null&&!late?` · ${daysTxt(q.days)} left`:''}</p>`
    +(can?`<p class="gm-btns"><button type="button" class="linkbtn" data-pick="${esc(sn.key)}">⚙ Change</button>${d?`<button type="button" class="linkbtn" id="e-gdef">Back to the default (${esc(d.label)} ${esc(d.t)})</button>`:''}</p>`:'')}
// HOME-30: Settings › Event order, per device (never synced)
function orderUI(){const hs=DEV.evOrder==='hs';$('mo-std').setAttribute('aria-pressed',String(!hs));$('mo-hs').setAttribute('aria-pressed',String(hs))}
[['mo-std',''],['mo-hs','hs']].forEach(([id,v])=>$(id).addEventListener('click',()=>{if(v)DEV.evOrder=v;else delete DEV.evOrder;saveDev();orderUI()}));
orderUI();
