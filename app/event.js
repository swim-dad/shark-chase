// ================= event detail, goals, big goal, shark chase lanes, meets, data checks =================
let EV=null,GSEL=null,GSHARK=null,GFOCUS='';
const evHash=ev=>'#event/'+encodeURIComponent(ev);

// ----- event detail -----
function renderEvent(){const ev=EV,rows=D(),a=good(rows,ev),b=bestOf(a);if(ev!==ECHEV){ECHEV=ev;ECHART=false}   // each event opens on List (GOAL-22)
  $('h-event').textContent=ev;
  {const f=isFav(ev),el=$('e-fav');el.hidden=DEV.access==='view';el.setAttribute('aria-pressed',f);el.innerHTML=STAR(f)+`<span>${f?'Favorite':'Add to favorites'}</span>`}
  if(!b){$('e-best').textContent='No times yet in this event.';$('e-status').textContent='';$('e-list').innerHTML='<p class="hint">Add a race in this event and it will show up here.</p>';$('e-goalbox').hidden=true;$('e-plm').innerHTML='';$('e-list').hidden=false;if(PAR())$('e-chart').hidden=true;return}
  $('e-goalbox').hidden=false;
  const x=statusOf(ev,b),lv=levelOf(ev,b.s);
  $('e-best').innerHTML=`<b>${fmt(b.s)}</b><span>PR · ${esc(b.date)} · ${esc(b.meet)}${lv?` · USA ${lv} time`:''}</span>`;
  // LOOK-09: the shark carries its event's name
  const sh=x.t?`the ${ev} shark (${x.t.label} ${fmt(x.t.s)})`:'',gl=x.t?`the goal (${x.t.label} ${fmt(x.t.s)})`:'';
  $('e-status').textContent=PAR()?(x.k==='goat'?`Made ${gl}, by ${gapTxt(x.gap)}.`:x.k==='none'?'No cut for this event in this age group.':`${gapTxt(x.gap)} to go to ${gl}. That's ${x.pct.toFixed(1)}%.`):x.k==='goat'?`You're ahead of ${sh} by ${gapTxt(x.gap)}. GOAT.`:x.k==='beast'?`Beast mode: ${gapTxt(x.gap)} to catch ${sh}.`:x.k==='shark'?`${gapTxt(x.gap)} behind ${sh}. That's ${x.pct.toFixed(1)}%.`:'No shark time for this event in this age group.';
  if(!PAR())arcEvent(ev,a,b,x);   // GOAL-22: arcade's big lane (arcade has no chart)
  if(PAR()){const o={ev,b,x,a},[k,word]=plainStatus(o);$('e-plm').innerHTML=x.t?`<p class="e-plt"><i class="pl-chip pc-${k}">${esc(word)}</i>${x.k==='beast'||x.k==='goat'?'':`<span>Beast mode ${gapS(Math.max(0,x.gap-x.t.s*pctFor(ev)/100))} away</span>`}</p>${meter(meterN(o),k)}`:'';
    $('e-chome').appendChild($('e-chart'));$('e-chart').hidden=!ECHART;$('e-list').hidden=ECHART;$('e-lcl').setAttribute('aria-pressed',String(!ECHART));$('e-lcc').setAttribute('aria-pressed',String(ECHART))}
  else $('e-list').hidden=false;
  if(PAR()&&ECHART)drawChart();
  renderGoal(a,b);
  const list=a.concat(rows.filter(r=>r.event===ev&&r.s==null)).sort((p,q)=>(q.d?q.d.t:0)-(p.d?p.d.t:0));
  $('e-swh').textContent=W('High scores','All swims');   // VIEW-49
  if(!PAR()){$('e-list').innerHTML=arcScores(list,b);return}
  $('e-list').innerHTML=list.map(r=>`<button type="button" class="race" data-id="${r.id}"><span class="ev">${esc(r.meet)}<span class="nt">${esc(r.date)}${r.note?' · '+esc(r.note):''}</span></span>${r===b?'<span class="tag">PR</span>':''}<span class="tm">${esc(r.time)}</span></button>`).join('')}

let ECHART=false,ECHEV=null;   // GOAL-22: plain's List | Chart switch on the event page, back to List for each new event
[['e-lcl',false],['e-lcc',true]].forEach(([id,v])=>$(id).addEventListener('click',()=>{ECHART=v;renderEvent()}));
function drawChart(){const svg=$('e-svg'),tip=$('e-tip'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const ev=EV,pts=good(D(),ev).sort((a,b)=>a.d.t-b.d.t),best=bestOf(pts),t=target(ev),narrow=W<520,M={l:narrow?50:60,r:narrow?16:110,t:20,b:34};
  const gs=(S.goals||[]).filter(g=>g.event===ev).map(g=>({s:secs(g.target),t:Date.parse(g.by)})).filter(g=>g.s&&g.t);
  if(!pts.length){svg.innerHTML='';return}
  let lo=Math.min(...pts.map(p=>p.s)),hi=Math.max(...pts.map(p=>p.s));const span0=Math.max(hi-lo,1);gs.forEach(g=>lo=Math.min(lo,g.s));
  let far=null;if(t){if(t.s>=lo-span0*.7)lo=Math.min(lo,t.s);else far=t}
  const pad=(hi-lo||1)*.1;lo-=pad*(far?2.2:1);hi+=pad;
  let x0=Math.min(...pts.map(p=>p.d.t),...gs.map(g=>g.t)),x1=Math.max(...pts.map(p=>p.d.t),...gs.map(g=>g.t));if(x1-x0<30*DAY){x0-=20*DAY;x1+=20*DAY}const xp=(x1-x0)*.05;x0-=xp;x1+=xp;
  const X=v=>M.l+(v-x0)/(x1-x0)*(W-M.l-M.r),Y=s=>M.t+(s-lo)/(hi-lo)*(H-M.t-M.b);
  let g='';const step=[0.5,1,2,5,10,15,30,60].find(s=>(hi-lo)/s<=(narrow?5:7))||60;
  for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)g+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${M.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${fmt(v)}</text>`;
  const ticks=[];for(let y=new Date(x0).getUTCFullYear();y<=new Date(x1).getUTCFullYear()+1;y++)for(const m of(x1-x0>500*DAY?[0]:x1-x0>150*DAY?[0,3,6,9]:[0,1,2,3,4,5,6,7,8,9,10,11])){const v=Date.UTC(y,m,1);if(v>=x0&&v<=x1)ticks.push(v)}
  ticks.forEach(v=>{const d=new Date(v);const lab=x1-x0>500*DAY?d.getUTCFullYear():MN[d.getUTCMonth()]+(narrow?" '"+String(d.getUTCFullYear()).slice(2):' '+d.getUTCFullYear());g+=`<text x="${X(v)}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--mute)">${lab}</text>`});
  g+=`<text x="${M.l}" y="13" font-size="12" fill="var(--mute)">▲ faster</text>`;
  if(t&&!far&&PAR()){const y0=Y(Math.max(lo,t.s)),y1=Y(Math.min(hi,t.s*(1+pctFor(ev)/100)));   // GOAL-22: the beast mode zone, the beast % above the goal
    if(y1>y0)g+=`<rect x="${M.l}" y="${y0}" width="${W-M.l-M.r}" height="${y1-y0}" fill="#fcd840" opacity=".35"/><text x="${M.l+6}" y="${y1-5}" font-size="11" font-weight="700" fill="#8a6d00">Beast mode zone</text>`}
  if(t&&!far){const y=Y(t.s);g+=`<line x1="${M.l}" x2="${W-M.r}" y1="${y}" y2="${y}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${narrow?W-M.r:W-M.r+6}" y="${narrow?y-6:y+4}" text-anchor="${narrow?'end':'start'}" font-size="12" fill="var(--mute)">${PAR()?(pickOf(EV)?'':'Default cut '+fmt(t.s)):'Shark '+fmt(t.s)}</text>`}
  if(far)g+=`<text x="${W-M.r}" y="${M.t+12}" text-anchor="end" font-size="12" fill="var(--mute)">${PAR()?'Goal':'Shark'} ${fmt(far.s)}: off the top of the chart</text>`;
  if(pts.length>1)g+=`<polyline fill="none" stroke="var(--blue)" stroke-opacity=".35" stroke-width="2" points="${pts.map(p=>X(p.d.t)+','+Y(p.s)).join(' ')}"/>`;
  gs.forEach(q=>{const x=X(q.t),y=Y(q.s);g+=`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="3 2"/><text x="${Math.min(x,W-8)}" y="${y-14}" text-anchor="${x>W-50?'end':'middle'}" font-size="12" font-weight="700" fill="var(--gold)">Goal ${fmt(q.s)}</text>`;
    if(best)g+=`<line x1="${X(best.d.t)}" y1="${Y(best.s)}" x2="${x}" y2="${y}" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="2 4"/>`});
  pts.forEach((p,k)=>{const x=X(p.d.t),y=Y(p.s);g+=`<circle cx="${x}" cy="${y}" r="5.5" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="14" fill="transparent" data-k="${k}" style="cursor:pointer"/>`});
  if(best){const x=X(best.d.t),y=Y(best.s),r=x<W-M.r-90;
    g+=`<path transform="translate(${x-11} ${y-11}) scale(1.22)" d="M9 1l2.4 5 5.4.6-4 3.7 1.1 5.3L9 13l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" fill="var(--pr,var(--gold))" stroke="var(--card)" stroke-width="1" pointer-events="none"/><text x="${r?x+15:x-15}" y="${y+5}" text-anchor="${r?'start':'end'}" font-size="14" font-weight="700" fill="var(--pr,var(--gold))" pointer-events="none">PR ${esc(best.time)}</text>`}
  svg.innerHTML=g;
  svg.querySelectorAll('[data-k]').forEach(c=>{const p=pts[+c.dataset.k];const show=()=>{
    tip.innerHTML=`<b>${esc(p.time)}</b><br>${esc(p.meet)}<br>${esc(p.date)}${p===best?'<br><b>★ PR</b>':''}`;
    const bx=+c.getAttribute('cx'),by=+c.getAttribute('cy');tip.style.opacity=1;const tw=tip.offsetWidth,th=tip.offsetHeight;
    tip.style.left=Math.max(4,Math.min(W-tw-4,bx-tw/2))+'px';tip.style.top=(by-th-14<0?by+16:by-th-14)+'px'};
    c.addEventListener('mouseenter',show);c.addEventListener('click',show);c.addEventListener('mouseleave',()=>tip.style.opacity=0)});
  $('e-chart-note').textContent=pts.length<2?'One swim so far. The line appears after the next one.':''}

// ----- goals -----
const AGERATE=a=>a<=13?6:a<=14?5:a<=15?4:a<=16?3:a<=17?2:a<=18?1.5:1;
function ownRate(a){if(a.length<2)return null;const s=a.slice().sort((p,q)=>p.d.t-q.d.t),f=s[0],p=bestOf(a);if(f.s<=p.s)return null;const yrs=(p.d.t-f.d.t)/(365*DAY);return yrs<.25?null:(f.s-p.s)/f.s/yrs*100}
function plan(a,byT){const p=bestOf(a);if(!p)return null;const own=ownRate(a),base=AGERATE(ageNow()),real=own&&own>base?(base+Math.min(own,12))/2:base;
  const rates=[real*.5,real,real*1.6],floors=[.5,1,1.5],months=Math.min(18,Math.max(0,(byT-T)/(30.44*DAY)));
  const pct=rates.map((r,i)=>Math.max(r*months/12,floors[i]));return{p,own,months,pct,times:pct.map(x=>p.s*(1-x/100))}}
const RN=['Comfortable','Realistic','Stretch','Very ambitious'];
// ----- your goal: the shark ladder (GOAL-07–17). The shark is the goal; "goal" on paper, "shark" in the water (LOOK-08). -----
const goalFor=ev=>pickOf(ev);  // a goal the family picked; events without one chase the default shark
function goalProgress(g,b){const s0=secs(g.start),st=(target(g.event)?.s)||secs(g.target),now=b?b.s:s0;
  return{now,st,prog:Math.max(0,Math.min(1,(s0-now)/((s0-st)||1))),hit:now<=st,days:g.by&&Date.parse(g.by)?Math.round((Date.parse(g.by)-T)/DAY):null}}
const daysTxt=d=>d===0?'today':d===1?'1 day':`${d} days`;
// "Champs" when a scheduled meet is on the goal date, else "Feb 14"
function byName(g){if(!g.by)return'';const m=meetsSorted().find(x=>isoOf(x.t)===g.by);return m?m.meet:shortDate(Date.parse(g.by))}
// the cut the Pick button starts on (GOAL-10, GOAL-12): on a default shark not caught yet, the next cut faster than it;
// otherwise the closest cut faster than your best; your own time when there's none
function pickKey(ev){const b=bestOf(good(D(),ev));if(!b)return'time';const sn=sharkNow(ev),x=statusOf(ev,b);
  if(x.k!=='goat'&&sn&&!sn.picked){const f=sharkOpts(ev).filter(o=>o.s<sn.s-.004).sort((a,c)=>c.s-a.s)[0];if(f)return f.key}
  const n=nextShark(ev,b.s);return n?n.key:'time'}
// when the dream could happen, from the projection of past times (the dream rung, GOAL-26; the dream mapper is parked, GOAL-L04)
function dreamWhen(a,s){const{paths}=project(a),r=paths[1].find(x=>x.s<=s)||paths[2].find(x=>x.s<=s);return r?`around ${MN[new Date(r.t).getUTCMonth()]} ${new Date(r.t).getUTCFullYear()}`:'a long way off'}
let LALL=false,LADD=false,LEV=null;
function renderGoal(a,b){if(LEV!==EV){LEV=EV;LALL=false;LADD=false}const ev=EV,sn=sharkNow(ev),x=statusOf(ev,b),g=goalOf(ev),pk=pickOf(ev),can=DEV.access!=='view',caught=x.k==='goat';
  const par=PAR(),nm=P().name;$('e-gh').textContent=par?`${poss(nm)} ${ev} goal`:'Pick your shark';/* VIEW-49 */$('e-bridge').hidden=par;
  $('e-bridge').textContent=`Your goal is the ${ev} shark. Catch it and you're the GOAT.`;  // GOAL-24
  // the card above the ladder: default (GOAL-12), picked (date, progress, back to the default), caught (GOAL-13)
  let m;
  if(par)m=parGoalCard(ev,sn,x,b,can);
  else if(!sn)m=`<p class="gm-copy">There's no cut for the ${esc(ev)} in this age group yet.${can?' Pick your own time as your shark.':''}</p>${can?`<button type="button" class="btn pri gm-pick" data-pick="time">Pick your shark</button>`:''}`;
  else if(caught){const n=nextShark(ev,b.s);m=`<div class="gm-caught"><p><b>You caught the ${esc(ev)} shark</b> · You're the GOAT</p></div>${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(n?n.key:'time')}">Pick your next shark ›</button>`:''}${n?`<p class="gm-small">Next up: ${esc(n.label)} ${esc(n.t)} · ${gapTxt(b.s-n.s)} to go</p>`:''}`}
  else if(!sn.picked){const f=sharkOpts(ev).filter(o=>o.s<sn.s-.004).sort((p,q)=>q.s-p.s)[0];
    m=`<p class="gm-copy">${esc(sn.label)} is your starting ${esc(ev)} shark. ${f?`Ready for a faster one? ${esc(f.label)} is ${gapTxt(b.s-f.s)} away.`:'Ready to pick your own?'}</p>${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(pickKey(ev))}">Pick your shark</button>`:''}`}
  else{const q=goalProgress(pk,b),late=q.days!=null&&q.days<0;
    m=(q.days!=null&&!late?`<p class="gm-by"><b>by ${esc(byName(pk))}</b> · ${daysTxt(q.days)}</p>`:'')
      +(late?`<p class="gm-late">The date passed. Every race still counts.${can?` <label>New date? <input type="date" id="e-newby" aria-label="New goal date"></label>`:''}</p>`:'')
      +`<div class="gbar" aria-hidden="true"><i style="width:${Math.round(q.prog*100)}%"></i></div><p class="gm-small">From ${esc(pk.start||fmt(q.now))}${pk.created?` on ${esc(shortDate(Date.parse(pk.created)))}`:''}</p>`;
    // GOAL-15: a picked USA shark just after moving up an age group
    if(LEVELS.includes(pk.shark)&&agFor(ageAt(P().birth,T-30*DAY))!==agNow()){const u=sharkTime(ev,pk.shark);if(u)m+=`<p class="gm-age">New age group: USA ${esc(pk.shark)} is now ${esc(u.t)}</p>`}
    if(can){const dk=defKey(ev),d=sharkTime(ev,dk);m+=`<p class="gm-btns"><button type="button" class="linkbtn" data-pick="${esc(sn.key)}">⚙ Change</button>${d?`<button type="button" class="linkbtn" id="e-gdef">Back to the default (${esc(d.label)} ${esc(d.t)})</button>`:''}</p>`}}
  $('e-gmeta').innerHTML=m;
  if($('e-newby'))$('e-newby').onchange=e=>{const v=e.target.value;if(!v||Date.parse(v)<=T){toast('Pick a date in the future.');return}commit(()=>{pk.by=v},`New ${ev} goal date: ${normDate(v)}.`,true)};
  if($('e-gdef'))$('e-gdef').onclick=()=>{const d=sharkTime(ev,defKey(ev));
    commit(()=>{const r=goalOf(ev);if(r&&r.dream)Object.assign(r,{shark:'def',sharkLabel:'',target:'',by:'',start:'',focus:''});else S.goals=S.goals.filter(z=>z.event!==ev)},`Back to the default ${ev} ${W('shark','cut')}: ${d.label} ${d.t}.`,true)};
  // the ladder (GOAL-09): + Add a shark, the dream, the next faster cuts, the shark, you, the caught cuts folded
  const opts=sharkOpts(ev).map(o=>({...o}));if(sn&&sn.key==='time')opts.push({key:'time',s:sn.s,t:sn.t,label:'Your own time'});
  const isSh=o=>sn&&o.key===sn.key,done=o=>o.s>=b.s-.004,asc=(p,q)=>p.s-q.s;
  const faster=opts.filter(o=>!done(o)).sort(asc),beaten=opts.filter(done).sort(asc);
  let showF=LALL?faster:faster.slice(-3);const shF=faster.find(isSh);if(shF&&!showF.includes(shF))showF=[shF,...showF];
  const shB=beaten.find(isSh),showB=LALL?beaten:shB?[shB]:[],fold=beaten.length-showB.length,more=faster.length-showF.length;
  const tag=(el,cls,inner,attrs='')=>can&&el==='button'?`<button type="button" class="${cls}" ${attrs}>${inner}</button>`:`<div class="${cls}">${inner}</div>`;
  const rung=o=>{const sh=isSh(o),dn=done(o);
    return tag('button',`rung${sh?' sh':''}${dn?' done':''}`,`<span class="dot" aria-hidden="true"></span><span class="rl">${dn?'✓ ':''}${esc(o.label)}${sh&&!sn.picked?' <i class="tag">default</i>':''}${sh?`<small> · ${dn?(par?'made':'caught'):gapTxt(b.s-o.s)+' to go'}</small>`:''}</span><b class="rt">${esc(o.t)}</b>`,
      `data-key="${esc(o.key)}"${sh?' aria-current="true"':''} aria-label="${esc(o.label)} ${esc(o.t)}${sh?(par?', the goal':', your shark'):''}"`)};
  let L='';
  if(can)L+=`<button type="button" class="rung add" id="e-ladd" aria-expanded="${LADD}"><span class="dot" aria-hidden="true">+</span><span class="rl">${par?'Add a goal':'Add a shark'}</span></button>`
    +(LADD?`<div class="rung-add"><button type="button" class="btn" data-pick="time">My own time</button><button type="button" class="btn" id="e-acut">Cuts from a club or state</button></div>`:'');
  if(g&&g.dream){const ds=secs(g.dream),dn=ds&&b.s<=ds;L+=tag('div',`rung dream${dn?' done':''}`,`<span class="dot" aria-hidden="true"></span><span class="rl">${dn?'✓ ':''}Dream<small> · ${dn?'caught':esc(dreamWhen(a,ds))}</small></span><b class="rt">${esc(g.dream)}</b>`)}
  L+=showF.map(rung).join('')+`<div class="rung you"><span class="dot" aria-hidden="true"></span><span class="rl">${par?'PR':`You · PR${caught?' · GOAT':''}`}</span><b class="rt">${esc(fmt(b.s))}</b></div>`
    +showB.map(rung).join('');
  if(fold)L+=`<button type="button" class="rung fold" data-all="1">✓ ${fold} ${par?'made':'caught'} · show</button>`;
  else if(more)L+=`<button type="button" class="linkbtn rung-all" data-all="1">Show all cuts</button>`;
  else if(LALL&&faster.length+beaten.length>4)L+=`<button type="button" class="linkbtn rung-all" data-all="0">Show fewer</button>`;
  // GOAL-29: an event with a road gets the Ladder | Road switch; the Ladder side ends on the next meet's time
  const r=roadOf(ev),rd=roadOn(r);$('e-gsw').hidden=!r;
  if(r){$('e-gswl').textContent=par?'Ladder':'LADDER';$('e-gswr').textContent=par?`Road · ${r.steps.length} meet${r.steps.length>1?'s':''}`:'ROAD MAP';
    $('e-gswl').setAttribute('aria-pressed',String(!rd));$('e-gswr').setAttribute('aria-pressed',String(rd));if(!rd)L+=roadNext(r)}
  $('e-ladder').innerHTML=L;$('e-ladder').hidden=rd;$('e-rd').hidden=!rd;if(rd)renderRoad(r);
  if($('e-rnext'))$('e-rnext').onclick=()=>{setGview('road');$('e-gswr').focus()};
  // no road for a picked goal yet: say how to get one (GOAL-29)
  if(!r&&pk&&!caught&&b){const by=pk.by&&Date.parse(pk.by),t0=Date.parse(isoToday());const why=!pk.by?'Give this goal a date on one of your meets to see the road: a time to aim for at each meet.'
      :by>=t0&&!meetsSorted().some(m=>m.t>=t0&&m.t<=by)?'Add your meets before the goal date to see the road: a time to aim for at each meet.':'';
    if(why)$('e-ladder').insertAdjacentHTML('beforeend',`<p class="fine rd-why" id="e-rdwhy">${why}</p>`)}
  // coming from the GOAT celebration or a Home card: open the sheet on that shark (GOAL-10)
  if(NEXT&&NEXT.ev===ev&&!NEXT.set){NEXT.set=1;const k=NEXT.key;setTimeout(()=>openSheet(k),80)}}

// the sheet: "Make USA A (51.99) your 100 Free goal?" with an optional goal date (GOAL-10, GOAL-25)
function openSheet(key,pre={}){if(DEV.access==='view')return;LADD=false;const ev=EV,pk=pickOf(ev),o=key==='time'?null:sharkOpts(ev).find(x=>x.key===key);if(key!=='time'&&!o)key='time';
  GSHARK=key;GSEL=pre.s!=null?pre.s:o?o.s:pk&&(pk.shark||'time')==='time'?secs(pk.target):null;
  $('e-gtime').value=key==='time'&&GSEL?fmt(GSEL):'';GFOCUS=pk?.focus||'';
  $('e-by').value=pre.by!=null?pre.by:pk&&pk.by&&Date.parse(pk.by)>T?pk.by:'';
  setAvatar(beastFor(ev));parSheet(ev);$('e-gbp').value=String(pctFor(ev));$('f-avatar').dataset.ev=ev;beastHint();$('e-more').open=false;$('e-gs').textContent='';
  sheet();$('gs').showModal();$('gs-h').focus()}
function sheet(){const ev=EV,a=good(D(),ev),b=bestOf(a),pk=pickOf(ev),o=GSHARK==='time'?null:sharkOpts(ev).find(x=>x.key===GSHARK);
  const n=normTime($('e-gtime').value);if(GSHARK==='time')GSEL=n.ok&&n.t?secs(n.t):null;
  const yr=PAR()?`${poss(P().name)} ${ev} goal`:`your ${ev} goal`;$('gs-h').textContent=o?`Make ${o.label} (${o.t}) ${yr}?`:`Make ${GSEL?fmt(GSEL):W('your own time','an own time')} ${yr}?`;
  const s=o?o.s:GSEL,cur=sharkNow(ev),same=cur&&cur.picked&&cur.key===GSHARK&&(GSHARK!=='time'||Math.abs(cur.s-(s||0))<.006);
  $('gs-sub').textContent=`PR now: ${fmt(b.s)}.`+(s?s<b.s-.004?` That's ${gapTxt(b.s-s)} to cut.`:' You\'ve already beaten that time.':'')
    +(cur&&!same?` This replaces your ${cur.picked?'':'default '}${cur.label==='Your own time'?'own time':cur.label} (${cur.t}).`:'');
  $('e-own').hidden=GSHARK!=='time';
  const opts=[['No date',''],['4 weeks',isoOf(T+28*DAY)],['8 weeks',isoOf(T+56*DAY)],['12 weeks',isoOf(T+84*DAY)]];
  upcomingMeets().filter(m=>m.t>T+6*DAY).slice(0,4).forEach(m=>opts.push([`${m.meet} · ${shortDate(m.t)}`,isoOf(m.t)]));
  const by=$('e-by').value;$('e-dates').innerHTML=opts.map(([l,v])=>`<button type="button" class="chip pick-date" data-v="${v}" aria-pressed="${by===v}">${esc(l)}</button>`).join('');
  const byT=by?Date.parse(by):0,pl=plan(a,byT>T?byT:T+56*DAY);
  if(GSHARK==='time'){const picks=pl.times.map((x,i)=>({label:RN[i],s:x}));
    $('e-picks').innerHTML=picks.map((q,i)=>`<button type="button" class="pick" data-s="${Math.round(q.s*100)/100}" aria-pressed="${GSEL!=null&&Math.abs(GSEL-q.s)<.006}"><span>${esc(q.label)}</span><b>${fmt(q.s)}</b><span>cut ${gapTxt(b.s-q.s)}</span></button>`).join('')}}
function saveSheet(){const ev=EV,b=bestOf(good(D(),ev)),by=$('e-by').value,o=GSHARK==='time'?null:sharkOpts(ev).find(x=>x.key===GSHARK);
  const n=normTime($('e-gtime').value),t=o?o.t:n.ok&&n.t?n.t:'';
  if(!t){$('e-gs').textContent='Type your own time or pick a suggested one.';$('e-gtime').focus();return}
  if(by&&Date.parse(by)<=T){$('e-gs').textContent='Pick a date in the future, or No date.';return}
  const sk=o?GSHARK:'time',lab=o?o.label:'Your own time',old=goalOf(ev),cur=pickOf(ev),same=cur&&(cur.shark||'time')===sk&&cur.target===t;
  $('gs').close();NEXT=null;
  commit(()=>{S.goals=(S.goals||[]).filter(g=>g.event!==ev);
    S.goals.push({id:uid(),event:ev,shark:sk,sharkLabel:lab,target:t,by,start:same?cur.start:fmt(b.s),focus:GFOCUS,...beastRec(ev,$('f-avatar').value),beastPct:+$('e-gbp').value,created:same?cur.created:isoToday(),...(old&&old.dream?{dream:old.dream}:{})})},
    same?W(`Saved your ${ev} goal.`,`Saved the ${ev} goal.`):`New ${ev} ${W('shark','goal')}: ${o?lab+' '+t:W('your own time ','own time ')+t}.`,true)}
function openCuts(){$('ac-name').value='';$('ac-paste').value='';$('ac-msg').textContent='';$('e-ac').textContent='';$('acut').showModal();$('acut-h').focus()}

// ----- big goal (long-term) -----
function project(a){const p=bestOf(a),own=ownRate(a),out=[[],[],[]];
  [.5,1,1.6].forEach((mu,k)=>{let t=p.s;for(let m=0;m<=72;m++){const tm=T+m*30.44*DAY,am=ageAt(P().birth,tm);out[k].push({m,t:tm,age:am,s:t});let base=AGERATE(am);if(m<12&&own&&own>base)base=(base+Math.min(own,12))/2;t*=1-base*mu/1200}});
  return{p,paths:out}}

// ----- meets -----
function meetsSorted(){return(S.schedule||[]).filter(meetFor).map(m=>({...m,t:pdate(m.date)?.t})).filter(m=>m.t!=null).sort((a,b)=>a.t-b.t)}
const upcomingMeets=()=>meetsSorted().filter(m=>m.t>=T);
// MEETS-03, MEETS-08, MEETS-09: the intro is full until there are meets, then one line; the goal card waits (dashed, no Print)
// until there's a meet and a race; the list and its heading show once there are meets.
const MT_INTRO='Add your season’s meets. Each one becomes a goal date, a one-tap pick when you add times, and a reminder on Home to add times after it. Your goal card is built from them too.';
const MT_LINE='Your meets set goal dates and fill your goal card.';
function renderMeets(){const all=meetsSorted(),past=$('mt-past').checked,list=all.filter(m=>past||m.t>=T),any=all.length>0,races=evsWith(D()).length>0;
  $('mt-intro').textContent=any?MT_LINE:MT_INTRO;
  $('mt-sheet').classList.toggle('wait',!(any&&races));
  $('mt-sheet-t').textContent=!any?'Add a meet and your goal card will be ready here: every event, your PR, the shark to beat, and space to write times at each meet. Print it for the pool deck.'
    :!races?'Add some races and your goal card will be ready here: every event, your PR, the shark to beat, and space to write times at each meet.'
    :'Every event, your PR, the shark to beat, and space to write times at each meet.';
  $('mt-lh').hidden=$('mt-pastbox').hidden=!any;$('mt-lh').textContent=past?'All meets':'Upcoming meets';
  $('mt-list').innerHTML=list.length?list.map(m=>{const d=Math.round((m.t-T)/DAY);return`<div class="mt${m.t<T?' past':''}"><div class="mt-d"><b>${MN[new Date(m.t).getUTCMonth()]}</b>${new Date(m.t).getUTCDate()}</div>${DEV.access==='full'?`<button type="button" class="mt-b mt-e" data-id="${esc(m.id)}" aria-label="Edit ${esc(m.meet)}">`:'<div class="mt-b">'}<b>${esc(m.meet)}${PAR()?'':arcMeetTag(m)}</b><span>${esc(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(m.t).getUTCDay()])}${m.start?' · '+esc(m.start):''}${m.where?' · '+esc(m.where):''}${esc(whoLine(m))}${d>=0?` · ${d===0?'today':d===1?'tomorrow':'in '+d+' days'}`:''}</span>${DEV.access==='full'?'</button>':'</div>'}<button type="button" class="mt-x full-only" data-id="${esc(m.id)}" aria-label="Remove ${esc(m.meet)}">✕</button></div>`}).join('')
    :any?'<p class="hint mt-none">No upcoming meets. Turn on Show past meets to see earlier ones.</p>':'';
  $('mt-tip').hidden=!list.length}
// the Add meet form opens in place under the button (MEETS-03)
function mtForm(open,tab){$('mt-form').hidden=!open;$('mt-open').hidden=open;$('mt-open').setAttribute('aria-expanded',open);
  if(tab!=null){[1,2].forEach(i=>{$('mt-t'+i).setAttribute('aria-selected',i===tab);$('mt-p'+i).hidden=i!==tab})}
  if(open)$('mt-fh').focus();else $('mt-open').focus()}
function icsParse(text){const lines=text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),out=[];let e=null;const un=v=>v.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim();
  for(const l of lines){if(l==='BEGIN:VEVENT'){e={};continue}if(l==='END:VEVENT'){if(e)out.push(e);e=null;continue}if(!e)continue;const i=l.indexOf(':');if(i<0)continue;const k=l.slice(0,i).split(';')[0].toUpperCase(),v=l.slice(i+1);e[k]=k==='DTSTART'?v:un(v)}
  return out.map(ev=>{const m=String(ev.DTSTART||'').match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);if(!m)return null;const hh=m[4]?+m[4]:0,mm=m[5]||'00';
    return{id:'ics-'+String(ev.UID||(m[0]+ev.SUMMARY)).slice(-50).replace(/[^A-Za-z0-9_.:@+~-]/g,'_'),date:`${MN[+m[2]-1]} ${+m[3]}, ${m[1]}`,start:m[4]&&!(hh===0&&mm==='00')?`${hh%12||12}:${mm} ${hh<12?'AM':'PM'}`:'',meet:(ev.SUMMARY||'Meet').slice(0,80),where:(ev.LOCATION||'').slice(0,80)}}).filter(Boolean)}
function buildSheet(){const p=P(),rows=D(),evs=evsWith(rows),meets=upcomingMeets().slice(0,6),ag=agNow();
  const cols=meets.length?meets:[{meet:'',t:null},{meet:'',t:null},{meet:'',t:null},{meet:'',t:null}];
  const head=`<tr><th>Event</th><th>PR</th><th>Date</th>${cols.map(m=>`<th>${m.t?`${esc(m.meet)}<br><small>${shortDate(m.t)}</small>`:'Meet:<br><small>&nbsp;</small>'}</th>`).join('')}<th>Shark</th></tr>`;
  const body=evs.map(ev=>{const b=bestOf(good(rows,ev)),t=target(ev);return`<tr><td><b>${esc(ev)}</b></td><td>${fmt(b.s)}</td><td>${esc(shortDate(b.d.t))} '${String(new Date(b.d.t).getUTCFullYear()).slice(2)}</td>${cols.map(()=>'<td class="w"></td>').join('')}<td>${t?fmt(t.s):'—'}</td></tr>`}).join('')+[1,2].map(()=>`<tr><td class="w"></td><td></td><td></td>${cols.map(()=>'<td class="w"></td>').join('')}<td></td></tr>`).join('');
  $('print-sheet').innerHTML=`<h1>${esc(p.name)}'s goal card</h1><p>${esc(ag)} ${esc(p.sex)} · Shark = each event's goal (${esc(SHARKFALL(p))} without one) · Printed ${MN[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}</p><table>${head}${body}</table><p class="ps">Write your time in the box after each race. Circle it if you PR’d!</p>`}

// ----- data checks -----
function checks(){const rows=D(),out=[],dis=new Set(S.dismissed||[]);
  rows.forEach(r=>{const key=r.id;if(dis.has(key))return;
    if(!r.d)out.push({r,why:'The date isn\'t readable. Tap to fix it.'});
    if(!isEvent(r.event))out.push({r,why:'Unknown event name.'});
    if(r.s==null&&!/^(DQ|NS|DNF|SCR)$/.test(r.time))out.push({r,why:'The time isn\'t readable.'});
    if(r.s!=null&&r.d&&!r.relay){const dup=rows.find(o=>o!==r&&o.event===r.event&&o.time===r.time&&o.d&&o.d.lo<=r.d.hi&&r.d.lo<=o.d.hi&&rows.indexOf(o)<rows.indexOf(r));if(dup)out.push({r,why:`Same event, time and date as another race (${dup.meet}). Possible duplicate.`});
      const prev=bestOf(good(rows,r.event).filter(o=>o.d.t<r.d.t));if(prev&&(prev.s-r.s)/prev.s>.1&&r.d.t-prev.d.t<400*DAY)out.push({r,why:`More than 10% faster than the PR before it (${fmt(prev.s)}). Double-check the time.`});
      const aaaa=usaCut(P().sex,agFor(ageAt(P().birth,r.d.t)),r.event,'AAAA');if(aaaa&&r.s<secs(aaaa)*.97)out.push({r,why:'Faster than a USA AAAA time. Could be a typo.'})}
    if(/confirm|typo|changed to/i.test(r.note||''))out.push({r,why:'Has a note to confirm.'})});
  return out}
let CHKONLY=false;

// ----- wiring -----
$('e-list').addEventListener('click',e=>{const b=e.target.closest('.race');if(b)openEdit(b.dataset.id)});
$('e-dates').addEventListener('click',e=>{const b=e.target.closest('.pick-date');if(!b)return;$('e-by').value=b.dataset.v;sheet()});
$('e-by').addEventListener('change',sheet);$('e-gtime').addEventListener('input',sheet);
$('e-gtime').addEventListener('blur',()=>{const n=normTime($('e-gtime').value);if(n.ok&&n.t)$('e-gtime').value=n.t});
$('e-picks').addEventListener('click',e=>{const b=e.target.closest('.pick');if(!b)return;$('e-gtime').value=fmt(+b.dataset.s);sheet()});
$('e-gsave').addEventListener('click',saveSheet);
$('gs').addEventListener('close',()=>{NEXT=null});
// the goal panel: pick buttons, ladder rungs, + Add a shark, show all
$('e-goalbox').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||DEV.access==='view')return;
  if(t.dataset.pick)openSheet(t.dataset.pick);
  else if(t.dataset.key)openSheet(t.dataset.key);
  else if(t.dataset.all){LALL=t.dataset.all==='1';renderEvent()}
  else if(t.id==='e-ladd'){LADD=!LADD;renderEvent();$('e-ladd').focus()}
  else if(t.id==='e-acut')openCuts();
});
// GOAL-16: a set of cuts pasted from the ladder joins the profile's own cuts (same reader as setup)
$('ac-paste').addEventListener('input',()=>{const r=csParse($('ac-paste').value),n=Object.keys(r.cuts).length;$('ac-msg').textContent=n?`Found ${n} event${n>1?'s':''}${r.cuts[EV]?`, including the ${EV} (${r.cuts[EV]})`:''}.`:''});
$('ac-save').addEventListener('click',()=>{const label=$('ac-name').value.trim(),r=csParse($('ac-paste').value),n=Object.keys(r.cuts).length;
  if(!label){$('e-ac').textContent='Give these cuts a name.';$('ac-name').focus();return}if(!n){$('e-ac').textContent='No times found. Try one event per line, like "50 Free 23.19".';return}
  $('acut').close();const id=uid();S.profile.sharks=[...(S.profile.sharks||[]),{id,label,cuts:r.cuts}];S.profile.u=Date.now();LADD=false;
  commit(()=>{},`Added ${label}: ${n} event${n>1?'s':''}.${r.cuts[EV]?'':` No ${EV} cut in it.`}`)});
$('mt-past').addEventListener('change',renderMeets);
$('mt-open').addEventListener('click',()=>{$('e-ics').textContent='';mtForm(true,1)});$('mt-close').addEventListener('click',()=>mtForm(false));
$('mt-t1').addEventListener('click',()=>mtForm(true,1));$('mt-t2').addEventListener('click',()=>mtForm(true,2));
$('mt-list').addEventListener('click',e=>{const ed=e.target.closest('.mt-e');if(ed){openMeet(ed.dataset.id);return}const b=e.target.closest('.mt-x');if(!b)return;const m=(S.schedule||[]).find(x=>x.id===b.dataset.id);commit(()=>{S.schedule=S.schedule.filter(x=>x!==m)},`Removed ${m.meet}.`,true)});
$('mt-add').addEventListener('click',()=>{const d=$('mt-date').value,n=$('mt-name').value.trim();if(!d||!n){toast('Add a date and a meet name.');return}
  const w=whoPicked('mt-who');if(!w.ok){toast('Tick at least one swimmer.');return}   // MEETS-07
  commit(()=>{(S.schedule=S.schedule||[]).push({id:uid(),date:normDate(d),meet:n,where:$('mt-where').value.trim(),start:'',...(w.who?{who:w.who}:{})})},`Added ${n}.`,true);$('mt-date').value=$('mt-name').value=$('mt-where').value='';whoBoxes();mtForm(false)});
// edit a meet: same pattern as the race dialog. Start times are stored like "4:30 PM".
let MTED=null;
const to24=s=>{const m=String(s||'').match(/^(\d{1,2}):(\d{2})\s*([AP])M$/i);if(!m)return'';const h=+m[1]%12+(/p/i.test(m[3])?12:0);return`${String(h).padStart(2,'0')}:${m[2]}`};
const from24=s=>{const m=String(s||'').match(/^(\d{2}):(\d{2})/);if(!m)return'';const h=+m[1];return`${h%12||12}:${m[2]} ${h<12?'AM':'PM'}`};
function openMeet(id){const m=(S.schedule||[]).find(x=>x.id===id);if(!m||DEV.access!=='full')return;MTED=id;
  $('mted-date').value=txtToIso(m.date);$('mted-start').value=to24(m.start);$('mted-name').value=m.meet;$('mted-where').value=m.where||'';
  whoBoxes(m.who||null);$('e-mted').textContent='';$('mted-ics').hidden=!String(id).startsWith('ics-');$('mted').showModal();$('mted-h').focus()}
$('mted-f').addEventListener('submit',e=>{if(e.submitter&&e.submitter.value!=='save')return;const d=$('mted-date').value,n=$('mted-name').value.trim();
  if(!d||!n){e.preventDefault();$('e-mted').textContent='Date and meet name are needed.';return}
  const id=MTED,st=$('mted-start').value,w=whoPicked('mted-who');if(!w.ok){e.preventDefault();$('e-mted').textContent='Tick at least one swimmer.';return}
  commit(()=>{const m=(S.schedule||[]).find(x=>x.id===id);if(!m)return;
    // keep the original text when a field wasn't changed (date ranges like "Feb 12–14", start times the picker can't show)
    Object.assign(m,{date:d===txtToIso(m.date)?m.date:normDate(d),start:st?(st===to24(m.start)?m.start:from24(st)):(to24(m.start)?'':m.start||''),meet:n,where:$('mted-where').value.trim()});if(multi()){if(w.who)m.who=w.who;else delete m.who}},`Updated ${n}.`,true);
  setTimeout(()=>{const b=document.querySelector(`.mt-e[data-id="${CSS.escape(id)}"]`);if(b)b.focus()},30)});
$('mted-del').addEventListener('click',()=>{const id=MTED,m=(S.schedule||[]).find(x=>x.id===id);$('mted').close();if(!m)return;commit(()=>{S.schedule=S.schedule.filter(x=>x.id!==id)},`Removed ${m.meet}.`,true)});
$('mt-ics').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';$('e-ics').textContent='';if(!f)return;
  try{const evs=icsParse(await f.text());if(!evs.length){$('e-ics').textContent='No events found in that file.';return}const have=new Set((S.schedule||[]).map(x=>x.id)),upd=evs.filter(n=>have.has(n.id)).length,add=evs.length-upd;
    commit(()=>{S.schedule=S.schedule||[];evs.forEach(n=>{const o=S.schedule.find(x=>x.id===n.id);if(o)Object.assign(o,n);else S.schedule.push(n)})},`Calendar imported: ${add} added${upd?`, ${upd} updated`:''}.`,true);mtForm(false)}
  catch(x){$('e-ics').textContent='Couldn\'t read that calendar file.'}});
$('mt-print').addEventListener('click',()=>{if(!evsWith(D()).length){toast('Add some races first.');return}buildSheet();window.print()});
$('r-chk').addEventListener('click',()=>{CHKONLY=!CHKONLY;renderRaces()});

// the line under the beast row (CHASE-14): the swimmer's beast, or one just for this event
function beastHint(){const ev=EV,k=$('f-avatar').value,n=AV[k].name,mine=myBeast();
  $('av-hint').textContent=k===defaultBeast(ev)?`${n} is ${mine?'your beast':`your ${ev} beast`}. Get within ${$('e-gbp').value}% of the ${ev} shark and you turn into ${n}.`
    :`${n} just for the ${ev}.${mine?` Your other events keep ${AV[mine].name}.`:''}`;}
$('e-gbp').addEventListener('change',beastHint);


$('e-fav').addEventListener('click',()=>toggleFav(EV));

// ----- the road to a goal (GOAL-28, GOAL-29, GOAL-30): one step per meet from the PR to the shark, worked out fresh
// each time, shown in the goal panel when its Ladder | Road switch is on Road -----
let RDB=false;   // benchmark times start off each time the app opens (GOAL-28)
// the road for an event, or null: a picked goal with a date from today on, a PR slower than the shark, and a meet by then
function roadOf(ev){const pk=pickOf(ev),sn=sharkNow(ev),b=bestOf(good(D(),ev));
  if(!pk||!pk.by||!sn||!b||b.s<=sn.s)return null;const end=Date.parse(pk.by),t0=Date.parse(isoToday());if(!(end>=t0))return null;
  const ms=meetsSorted().filter(m=>m.t>=t0&&m.t<=end);if(!ms.length)return null;
  const onDay=isoOf(ms[ms.length-1].t)===pk.by,n=ms.length+(onDay?0:1);   // the goal date is a meet, or one more step after the last meet
  const steps=ms.map((m,i)=>({m,s:b.s-(b.s-sn.s)*(i+1)/n,goal:onDay&&i===ms.length-1}));
  const re=sn.key==='sect'?/sectional/i:sn.key==='state'?/\bstates?\b/i:null,boss=re&&meetsSorted().find(m=>m.t>end&&re.test(m.meet));   // the meet the cut is for
  return{ev,pk,sn,b,end,steps,onDay,boss}}
// the goal panel's switch (GOAL-29): Road when the event has one, unless this device last picked Ladder
const roadOn=r=>!!r&&DEV.gview!=='ladder';
function setGview(v){DEV.gview=v;saveDev();renderEvent()}
$('e-gswl').addEventListener('click',()=>setGview('ladder'));$('e-gswr').addEventListener('click',()=>setGview('road'));
// the Ladder side's one line: the next meet and its time (GOAL-29); tapping it opens the road
function roadNext(r){const x=r.steps[0],par=PAR();
  const lv=x.goal?(r.boss?'MINI BOSS':'BOSS FIGHT'):'LEVEL 1';   // arcade names the meet as the road does (GOAL-30)
  return`<button type="button" class="rd-next" id="e-rnext"><span>${par?'<i class="rd-tag nx">Next up</i>':`<i class="rd-tag nx">${lv}</i>`} ${esc(x.m.meet)} · ${esc(shortDate(x.m.t))}</span><span class="rd-aim"><small>${x.goal?(par?'Goal':'BEAT'):(par?'Aim for':'TARGET')}</small><b class="rt">${esc(x.goal?r.sn.t:fmt(x.s))}</b></span></button>`}
// the shark's HP in arcade (GOAL-30): 10 blocks for the seconds left since the goal was set, at least one until it's caught
function sharkHP(r){const s0=secs(r.pk.start)??r.b.s,f=s0>r.sn.s?Math.max(0,Math.min(1,(s0-r.b.s)/(s0-r.sn.s))):0;return Math.max(1,10-Math.floor(f*10))}   // no start time: a full bar
function renderRoad(r){const par=PAR(),{sn,b,steps,boss,onDay,pk}=r,ev=r.ev,tm=s=>esc(fmt(s));
  $('h-road').textContent=sn.key==='time'?'Road to your goal':`Road to ${sn.label}`;
  $('rd-sub').textContent=par?'One step per meet, from your PR up to the goal.':'One level per meet. Beat each target to reach the shark.';
  const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  $('rd-boss').hidden=!boss;$('rd-boss').classList.toggle('rd-bf',!par);
  // arcade (GOAL-30): the meet the cut is for is the BOSS FIGHT, the big shark, locked until the cut is made
  if(boss)$('rd-boss').innerHTML=par?`${lock}<span><b>${esc(boss.meet)} · ${esc(shortDate(boss.t))}</b><small>Make the cut by ${esc(byName(pk))} to swim here</small></span>`
    :`<span class="rd-bh"><b class="rd-bl">BOSS FIGHT</b><small>${esc(shortDate(boss.t))}</small></span><span class="rd-bm">${px('shark','rd-shark rd-big')}<span class="rl"><b>${esc(boss.meet)}</b><small>${lock}LOCKED · BEAT THE MINI BOSS TO GET IN</small></span></span>`;
  // rows top to bottom, fastest first: the goal date (when it isn't a meet), the meets, latest first
  const rows=[];if(!onDay)rows.push({k:'end',s:sn.s});
  steps.slice().reverse().forEach((x,i)=>rows.push({k:'step',s:x.s,x,n:steps.length-i}));
  const opts=sharkOpts(ev).filter(o=>o.key!==sn.key&&Math.abs(o.s-sn.s)>.004);
  if(RDB){const above=opts.filter(o=>o.s<sn.s).sort((p,q)=>q.s-p.s).slice(0,2),mid=opts.filter(o=>o.s>sn.s&&o.s<b.s);
    above.concat(mid).sort((p,q)=>q.s-p.s).forEach(o=>{let at=rows.findIndex(w=>w.s>o.s);if(at<0)at=rows.length;rows.splice(at,0,{k:'bench',s:o.s,o})})}
  const last=boss?'Last chance':'Goal date',tag=(c,w)=>` <i class="rd-tag ${c}">${esc(w)}</i>`,hp=sharkHP(r);
  // arcade: the goal's row is the shark's stage: the MINI BOSS (a smaller shark) before a BOSS FIGHT, else the BOSS FIGHT itself
  const stage=(name,date)=>`<div class="rung rd-step sh rd-stage${boss?' rd-mb':''}"><span class="rd-bh"><b class="rd-bl">${boss?'MINI BOSS':'BOSS FIGHT'}</b><small>${esc(date)}${boss?' · LAST CHANCE':''}</small></span>`
    +`<span class="rd-bm">${px('shark','rd-shark'+(boss?' rd-small':' rd-big'))}<span class="rl"><b>${esc(name)}</b><small>${boss?'MAKE THE CUT':'CATCH THE SHARK'}</small></span><span class="rd-aim"><small>BEAT</small><b class="rt">${esc(sn.t)}</b></span></span>`
    +`<span class="rd-hp"><small>SHARK HP</small><span aria-hidden="true">${'<i></i>'.repeat(hp)}${'<i class="x"></i>'.repeat(10-hp)}</span><small>${esc(gapTxt(b.s-sn.s))}</small></span></div>`;
  let L=rows.map(w=>{
    if(w.k==='bench')return`<div class="rung rd-bench"><span class="dot" aria-hidden="true"></span><span class="rl">${esc(w.o.label)}</span><b class="rt">${esc(w.o.t)}</b></div>`;
    if(w.k==='end')return par?`<div class="rung sh rd-step"><span class="dot" aria-hidden="true"></span><span class="rl"><small>${esc(shortDate(r.end))}</small>${tag('goal','Goal date')}</span><span class="rd-aim"><small>Goal</small><b class="rt">${esc(sn.t)}</b></span></div>`
      :stage('GOAL DATE',shortDate(r.end));
    const x=w.x,nx=w.n===1;
    if(!par)return x.goal?stage(x.m.meet,shortDate(x.m.t))
      :`<div class="rung rd-step rd-lv${nx?' nx':''}"><span class="rl"><b class="rd-bl">LEVEL ${w.n}</b>${nx?' <i class="rd-tag nx">▶ NEXT</i>':''}<small>${esc(x.m.meet)} · ${esc(shortDate(x.m.t))}</small></span><span class="rd-aim"><small>TARGET</small><b class="rt">${tm(x.s)}</b></span></div>`;
    return`<div class="rung rd-step${x.goal?' sh':''}${nx?' nx':''}"><span class="dot" aria-hidden="true">${x.goal?'':w.n}</span><span class="rl"><small>${esc(shortDate(x.m.t))}</small>${esc(x.m.meet)}${x.goal?tag('goal',last):nx?tag('nx','Next up'):''}</span><span class="rd-aim"><small>${x.goal?'Goal':'Aim for'}</small><b class="rt">${x.goal?esc(sn.t):tm(x.s)}</b></span></div>`}).join('');
  L+=par?`<div class="rung you"><span class="dot" aria-hidden="true"></span><span class="rl">PR</span><b class="rt">${tm(b.s)}</b></div>`
    :`<div class="rung you rd-start"><span class="rl">${pxSwimmer('rd-me')}<b class="rd-bl">START · YOU</b></span><b class="rt">${tm(b.s)}</b></div>`;
  const made=RDB&&opts.filter(o=>o.s>=b.s-.004).sort((p,q)=>p.s-q.s)[0];$('rd-made').hidden=!made;if(made)$('rd-made').textContent=`✓ Made: ${made.label} ${made.t}`;
  $('rd-list').innerHTML=L;$('rd-bsw').hidden=!opts.length;$('rd-b').checked=RDB;
  $('rd-note').textContent='The steps are worked out from your PR, so they move after every meet.'+(RDB?' Dashed lines are other cuts, for reference.':'')}
$('rd-b').addEventListener('change',e=>{RDB=e.target.checked;const r=roadOf(EV);if(r)renderRoad(r)});
