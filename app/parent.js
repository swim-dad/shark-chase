// ================= Swimmer view and parent view (VIEW-01–24) =================
// Each phone picks a view (DEV.view: 'swimmer' | 'parent', per phone, never synced, TECH-08). Parent view keeps the
// same data and the same buttons but drops the game: a plain Home, plain results, a plain event page and goal sheet.
// Access levels (SYNC-02) stay separate (VIEW-03). Swimmer view is the app as it was.
function PAR(){return typeof DEV!=='undefined'&&DEV.view==='parent'}
function W(sw,par){return PAR()?par:sw}                       // swimmer words, parent words (VIEW-20)
const poss=n=>`${n}'s`;                                       // VIEW-21: parent view names the swimmer
const srcName=l=>l==='Your own time'?'Own time':l;            // VIEW-10: where a goal comes from
// VIEW-22/23: the swim-parent joke. A heat sheet with one line highlighted, and the highlighter. No ids (it repeats).
const HEAT='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="17" height="23" rx="1.5" fill="#fff" stroke="#06090f" stroke-width="2"/><path d="M8 9h11M8 13h11M8 21h11" stroke="#9aa6b2" stroke-width="1.6"/><rect x="7" y="15.3" width="13" height="3.4" fill="#f7f13a"/><path d="M8 17h11" stroke="#06090f" stroke-width="1.6"/><g transform="rotate(35 24 18)"><rect x="21" y="8" width="6" height="16" rx="1" fill="#f7f13a" stroke="#06090f" stroke-width="2"/><path d="M21 24l1.5 4h3l1.5-4" fill="#d8d000" stroke="#06090f" stroke-width="2" stroke-linejoin="round"/><rect x="21" y="8" width="6" height="4" fill="#06090f"/></g></svg>';
document.querySelectorAll('.heat-ic').forEach(i=>i.innerHTML=HEAT);

// ----- switching (VIEW-05, VIEW-06) -----
function applyView(){const par=PAR();document.body.dataset.view=par?'parent':'swimmer';
  $('mv-sw').setAttribute('aria-pressed',!par);$('mv-par').setAttribute('aria-pressed',par);
  document.querySelectorAll('input[name=dview]').forEach(r=>r.checked=r.value===(par?'parent':'swimmer'));
  $('d-view').textContent=`This phone: ${par?'Grown-up':'Swimmer'} view. Views don't affect syncing.`;   // VIEW-07
  $('sb-view').textContent=par?'Try swimmer view':'Try grown-up view';                                   // VIEW-19
  if(par){clearInterval(HTIMER);stopPool()}}
function setView(v,quiet){v=v==='parent'?'parent':'swimmer';if(v===(DEV.view||'swimmer')){applyView();return}
  DEV.view=v;if(v==='parent'&&!DEV.parIntro)DEV.parIntro=1;saveDev();applyView();renderAll();   // 1: show the one-time line (VIEW-06)
  if(!quiet)toast(v==='parent'?'Grown-up view is on. Switch back in Settings (⚙).':'Swimmer view is on.')}
$('mv-sw').addEventListener('click',()=>setView('swimmer'));
$('mv-par').addEventListener('click',()=>setView('parent'));
document.addEventListener('change',e=>{if(e.target.name==='dview')setView(e.target.value)});
$('sb-view').addEventListener('click',()=>{setView(PAR()?'swimmer':'parent');location.hash='home'});
// the pill opens the switch in More (VIEW-22)
$('ab-par').addEventListener('click',e=>{e.preventDefault();if(location.hash!=='#more')location.hash='more';setTimeout(()=>{$('m-view').scrollIntoView({block:'center'});$(PAR()?'mv-sw':'mv-par').focus({preventScroll:true})},60)});
// setup and "Joining from another phone?" ask who uses the phone (VIEW-04); nothing is pre-selected
const whoOf=n=>(document.querySelector(`input[name=${n}]:checked`)||{}).value||'';
function joinWho(e){const w=whoOf('jwho');$('e-jwho').textContent=w?'':'Pick Swimmer or Grown-up first.';if(!w){e.preventDefault();e.stopImmediatePropagation();return}DEV.view=w;saveDev()}
$('f-joinfile').addEventListener('click',joinWho);$('f-joingo').addEventListener('click',joinWho,true);

// ----- parent Home (VIEW-09, VIEW-10, VIEW-12, VIEW-13, VIEW-17, VIEW-24, VIEW-30, VIEW-31) -----
const PARSTR={open:false},PROGK=new Set(['made','pb','bday']);   // the swimmer's progress items (VIEW-30); PARSTR.td/.pr: which buttons are open (VIEW-31)
function renderParHome(){const rows=D(),p=P(),evs=evsWith(rows),box=$('par-home'),can=DEV.access!=='view',full=DEV.access==='full';
  clearInterval(HTIMER);stopPool();box.hidden=false;
  $('h-home').textContent=`${poss(p.name)} swimming`;
  const st=evs.map(ev=>{const a=good(rows,ev);return{ev,a,b:bestOf(a),l:latestOf(a)}}).map(o=>({...o,x:statusOf(o.ev,o.b)}));
  const cutoff=T-365*DAY,live=st.filter(o=>o.l.d.t>=cutoff);
  if(!evs.length){box.innerHTML=`<div class="empty"><p><b>No races yet.</b> Add ${esc(poss(p.name))} times and every event shows up here with its goal.</p>${full?'<a class="btn pri" href="#add">Add race times</a>':''}</div>`;return}
  // every notice at once, split in two (VIEW-30): To do (things to act on) and <name>'s progress (only when there is some)
  const td=[],pr=[];const item=(k,html,act,x)=>(PROGK.has(k)?pr:td).push({k,html,act,x});
  const mq=meetDue();if(mq)item('meet',`Add times from <b>${esc(mq.meet)}</b>`,'Add ›','Not this one');
  const pg=DEV.parGoat||{},made=live.filter(o=>o.x.k==='goat'&&goatsSeen()[o.ev]!==o.x.t.s&&pg[o.ev]!==o.x.t.s);   // VIEW-12: never marks them celebrated
  if(made.length)item('made',`Made ${made.length>1?made.length+' cuts':'a cut'}: ${made.map(o=>`<b>${esc(o.ev)} ${esc(o.x.t.label)}</b>`).join(', ')} <span class="ok">✓</span>`,'','×');
  // new bests at the latest meet (VIEW-30); × hides them until the next meet, per swimmer (teammates share meets)
  const pi=rows.filter(r=>!r.relay&&r.s!=null&&r.d),pl=pi.reduce((m,r)=>r.d.t>m.d.t?r:m,pi[0]);
  const pb0=pl?pi.filter(r=>r.meet===pl.meet&&r.d.t>pl.d.t-4*DAY&&r.d.t<=pl.d.t).map(r=>[r,swimTags(r,rows).find(t=>t[0]==='pb')]).filter(x=>x[1]):[];
  const pkey=pb0.map(([r])=>r.id).join(','),pbs=(DEV.parPb||{})[S.sid]===pkey?[]:pb0;   // the key is the bests themselves, so a late one shows again
  if(pbs.length)item('pb',`${pbs.length>1?pbs.length+' new bests':'New best'} at ${esc(pl.meet)}: ${pbs.map(([r,t])=>`<b>${esc(r.event)} ${esc(r.time)}</b> (${esc(t[1].replace('New best ',''))})`).join(', ')}`,'','×');
  const nq=parNews();   // What's new: its own small line at the bottom of Home, not part of the progress (VIEW-13, VIEW-30)
  const wn=nq?`<p class="ph-wn"><span><b>New in Shark Chase${nq.length>1?'':` (Version ${nq[0].v})`}:</b> ${nq.flatMap(e=>e.app).slice(0,4).map(esc).join(' ')}</span><button type="button" class="ph-go" data-go="news">See all ›</button><button type="button" class="ph-x" data-x="news" aria-label="Close">×</button></p>`:'';
  const u=unsent(),snz=DEV.syncSnooze&&DEV.syncSnooze>Date.now();if(u&&!snz&&DEV.access!=='view')item('sync',esc(unsentTxt(u)),'Send ›','Later');
  backupNotice();if(!$('home-bk').hidden)item('bk',S.lastBackup?`Time for a backup: ${S.dirty||0} change${S.dirty===1?'':'s'} since the last one.`:`Save a backup. Everything lives only on this ${/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'device'}.`,'Back up ›','Next week');
  const ck=checks().length;if(ck)item('chk',`${ck} thing${ck>1?'s':''} to check in the results`,'Review ›');
  const ng=live.filter(o=>!goalFor(o.ev)).length;if(ng&&can)item('goals',`${ng} event${ng>1?'s have':' has'} no goal`,'Set goals ›');
  const nb=nextBday(p.birth),na=ageAt(p.birth,nb),days=Math.round((nb-T)/DAY);
  if(agFor(na)!==agNow()&&days<=120)item('bday',`${esc(p.name)} turns ${na} in ${MN[new Date(nb).getUTCMonth()]} and moves up to ${agFor(na)}. USA cuts get faster then.`);
  const intro=DEV.parIntro===1?`<p class="ph-intro"><i class="heat-ic">${HEAT}</i><span><b>This is grown-up view: the same app without the chase. Switch back in Settings (⚙ at the top).</b> Hours in the stands, waiting for the events you highlighted on a heat sheet you printed from a water-stained photo your kid took of the coach's copy. You've earned this.</span><button type="button" class="ph-x" data-x="intro" aria-label="Close">×</button></p>`:'';
  const list=a=>`<ul class="ph-todo">${a.map(t=>`<li><span class="ph-dot" aria-hidden="true"></span><span class="ph-tx">${t.html}</span>${t.act?`<button type="button" class="ph-go" data-go="${t.k}">${t.act}</button>`:''}${t.x?`<button type="button" class="ph-x${t.x==='×'?'':' ph-xt'}" data-x="${t.k}" aria-label="${t.x==='×'?'Close':esc(t.x)}">${esc(t.x)}</button>`:''}</li>`).join('')}</ul>`;
  // To do and progress are big buttons with a count, closed until tapped (VIEW-31)
  const fold=(id,name,a,none)=>a.length?`<details class="ph-card ph-fold ph-f-${id}" id="ph-${id}"${PARSTR[id]?' open':''}><summary><span class="ph-fn">${name}</span><b class="ph-cnt">${a.length}</b><i class="ph-chev" aria-hidden="true">›</i></summary>${list(a)}</details>`
    :none?`<p class="ph-card ph-fold ph-f-${id} ph-f-none"><span class="ph-fn">${name}</span><span class="ph-fz">${none}</span></p>`:'';
  const todo=fold('td','To do',td,'Nothing right now')+fold('pr',`${esc(poss(p.name))} progress`,pr,'');
  if(nq)parNewsShown(nq);
  // next meet
  const m=upcomingMeets()[0];let meet='';
  if(m){const d=Math.round((m.t-T)/DAY),wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(m.t).getUTCDay()];
    meet=`<section class="ph-card ph-meet" aria-labelledby="ph-nm"><h3 class="ph-h" id="ph-nm">Next meet</h3><a href="#meets"><b>${esc(m.meet)} · ${wd} ${esc(shortDate(m.t))}</b><span>${[m.type,m.start,m.home===true?'home':m.home===false?'away':'',d<=0?'today':d===1?'tomorrow':`in ${d} days`].filter(Boolean).map(esc).join(' · ')}</span></a></section>`}
  // recent swims: the latest meet (VIEW-17)
  const ind=rows.filter(r=>!r.relay&&r.s!=null&&r.d),lt=ind.reduce((m,r)=>r.d.t>m.d.t?r:m,ind[0]);let rec='';
  if(lt){const list=ind.filter(r=>r.meet===lt.meet&&r.d.t>lt.d.t-4*DAY&&r.d.t<=lt.d.t).sort((a,b)=>(ORDER.indexOf(a.event)+1||99)-(ORDER.indexOf(b.event)+1||99));
    rec=`<section class="ph-card" aria-labelledby="ph-rs"><h3 class="ph-h" id="ph-rs">Recent swims</h3><p class="ph-sub">${esc(lt.meet)} · ${esc(lt.date)}</p><ul class="ph-swims">${list.map(r=>{const tg=swimTags(r,rows);
      return`<li><a href="${evHash(r.event)}"><span class="ps-ev">${esc(r.event)}</span><b class="ps-t">${esc(r.time)}</b><span class="ps-tg">${tg.map(([k,t])=>`<i class="pt pt-${k}">${esc(t)}</i>`).join('')}</span></a></li>`}).join('')}</ul><a class="ph-more" href="#races">All results ›</a></section>`}
  // the events table: goals first, then the rest on their default cut (VIEW-10)
  const ordr=o=>ORDER.indexOf(o.ev);const withG=live.filter(o=>goalFor(o.ev)).sort((a,b)=>ordr(a)-ordr(b)),noG=live.filter(o=>!goalFor(o.ev)).sort((a,b)=>ordr(a)-ordr(b));
  const tr=o=>{const g=goalFor(o.ev),sn=sharkNow(o.ev),x=o.x,made=x.k==='goat';
    return`<tr class="${g?'':'nog'}${made?' made':''}" data-ev="${esc(o.ev)}"><th scope="row"><a href="${evHash(o.ev)}">${esc(o.ev)}</a></th><td class="n">${esc(fmt(o.b.s))}</td>
      <td class="n">${sn?`${esc(sn.t)}<small>${esc(srcName(sn.label))}${g?'':' · no goal yet'}</small>`:'—'}</td>
      <td class="n">${x.k==='none'?'—':made?'<span class="ok">✓ made</span>':`<span class="gap">${(Math.round(x.gap*100)/100).toFixed(2)}</span>`}</td><td>${g&&g.by?esc(shortDate(Date.parse(g.by))):'—'}</td></tr>`};
  const table=`<section class="ph-card" aria-labelledby="ph-ev"><h3 class="ph-h" id="ph-ev">Events · ${withG.length} goal${withG.length===1?'':'s'} set</h3>
    <table class="ph-tab"><thead><tr><th scope="col">Event</th><th scope="col">Best</th><th scope="col">Goal</th><th scope="col">To go</th><th scope="col">By</th></tr></thead><tbody>${withG.map(tr).join('')}${noG.map(tr).join('')}</tbody></table>
    <p class="ph-foot">Tap an event for its times chart and goal.${st.length>live.length?` ${st.length-live.length} event${st.length-live.length>1?'s':''} not swum in the last year ${st.length-live.length>1?'are':'is'} in Results.`:''}</p></section>`;
  const str=`<details class="ph-card ph-str" id="ph-str"${PARSTR.open?' open':''}><summary class="ph-h">Strengths ›</summary><div id="ph-str-in"></div></details>`;
  box.innerHTML=intro+`<div class="ph-cols"><div class="ph-l">${todo}${meet}${rec}</div><div class="ph-r">${table}${str}</div></div>`+wn;
  if(PARSTR.open)renderStrengths(rows,st,$('ph-str-in'));
  ['td','pr'].forEach(k=>{const d=$('ph-'+k);if(d)d.addEventListener('toggle',()=>PARSTR[k]=d.open)});
  $('ph-str').addEventListener('toggle',()=>{PARSTR.open=$('ph-str').open;if(PARSTR.open)renderStrengths(rows,st,$('ph-str-in'))});
  box.onclick=e=>{const tr=e.target.closest('tr[data-ev]');if(tr&&!e.target.closest('a')){location.hash=evHash(tr.dataset.ev).slice(1);return}
    const go=e.target.closest('[data-go]'),x=e.target.closest('[data-x]');
    if(go){const k=go.dataset.go;
      if(k==='meet'){useMeet(mq);location.hash='add'}else if(k==='news'){newsDone();location.hash='news'}
      else if(k==='sync')$('s-send').click();else if(k==='bk')$('m-export').click();else if(k==='chk')location.hash='races';else if(k==='goals')openSeason()}
    else if(x){const k=x.dataset.x;
      if(k==='intro'){DEV.parIntro=2;saveDev();renderHome()}
      else if(k==='made'){DEV.parGoat={...(DEV.parGoat||{})};made.forEach(o=>DEV.parGoat[o.ev]=o.x.t.s);saveDev();renderHome()}
      else if(k==='news'){newsDone();renderHome()}
      else if(k==='pb'){DEV.parPb={...(DEV.parPb||{}),[S.sid]:pkey};saveDev();renderHome()}
      else if(k==='sync')$('home-sync-x').click();else if(k==='bk')$('home-bk-later').click(),renderHome();
      else if(k==='meet'){MEETQ=mq;$('home-meet-x').click()}}}}
// a swim's plain tags: new best and a cut it made (VIEW-14, VIEW-17)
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
  const u=unsent();$('res-sync').hidden=!u;if(u)$('res-sync-t').textContent=unsentTxt(u)+' Send them so both phones match.';
  RESGOATS=[];$('res-goat').hidden=true;$('res-goals').textContent='Set next goals';
  $('res-goals').hidden=DEV.access==='view'||!pbs&&!cuts;
  $('res').showModal();$('res-h').focus()}

// ----- the goal sheet in parent view: no Grizzly/Orca choice, the beast % stays with a hint (VIEW-16) -----
function parSheet(ev){const par=PAR(),n=P().name;$('e-gsave').textContent=par?'Save goal':'Chase it';
  $('e-more-s').textContent=par?'More options: focus and beast mode':'More options: focus and beast';
  $('e-gbp').querySelectorAll('option').forEach(o=>o.textContent=`${o.value}% of the ${par?'goal':'shark'}`);
  $('gbp-par').textContent=`On ${poss(n)} phone, beast mode starts this close to the goal.`}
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
