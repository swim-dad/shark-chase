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
  const gs=(S.goals||[]).filter(g=>g.event===ev).map(g=>({s:secs(g.target),t:Date.parse(gBy(g))})).filter(g=>g.s&&g.t);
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
  return{now,st,prog:Math.max(0,Math.min(1,(s0-now)/((s0-st)||1))),hit:now<=st,days:gBy(g)&&Date.parse(gBy(g))?Math.round((Date.parse(gBy(g))-T)/DAY):null}}
const daysTxt=d=>d===0?'today':d===1?'1 day':`${d} days`;
// "Champs" when a scheduled meet is on the goal date, else "Feb 14"
function byName(g){const by=gBy(g);if(!by)return'';const m=goalMeet(g);return m?m.meet:shortDate(Date.parse(by))}
// the cut the Pick button starts on (GOAL-10, GOAL-36): on a default shark not caught yet, the next cut faster than it;
// otherwise the closest cut faster than your best; your own time when there's none
function pickKey(ev){const b=bestOf(good(D(),ev));if(!b)return'time';const sn=sharkNow(ev),x=statusOf(ev,b);
  if(x.k!=='goat'&&sn&&!sn.picked){const f=sharkOpts(ev).filter(o=>o.s<sn.s-.004).sort((a,c)=>c.s-a.s)[0];if(f)return f.key}
  const n=nextShark(ev,b.s);return n?n.key:'time'}
// when the dream could happen, from the projection of past times (the dream rung, GOAL-26; the dream mapper is parked, GOAL-L04)
function dreamWhen(a,s){const{paths}=project(a),r=paths[1].find(x=>x.s<=s)||paths[2].find(x=>x.s<=s);return r?`around ${MN[new Date(r.t).getUTCMonth()]} ${new Date(r.t).getUTCFullYear()}`:'a long way off'}
let LALL=false,LADD=false,LEV=null,GMID='',GBYD=false,GCUTSW='',GPRE=null;   // the sheet's ladder (show all, + add) and its goal meet or date (GOAL-38)
// the goal panel (GOAL-31): a short card on top (the goal and its progress, or the GOAT), then the road, then Change goal
function renderGoal(a,b){if(LEV!==EV){LEV=EV;LALL=false;LADD=false}const ev=EV,sn=sharkNow(ev),x=statusOf(ev,b),pk=pickOf(ev),can=DEV.access!=='view',caught=x.k==='goat';
  const par=PAR(),nm=P().name;$('e-gh').textContent=par?`${poss(nm)} ${ev} goal`:'Pick your shark';/* VIEW-49 */$('e-gh').hidden=!par;$('e-bridge').hidden=par;
  $('e-bridge').textContent=`Your goal is the ${ev} shark. Catch it and you're the GOAT.`;  // GOAL-24
  const r=roadOf(ev),gm=r&&r.gm,mid=caught&&gm&&gm.t>=Date.parse(isoToday())?gm.id:'';   // GOAL-34: the next shark keeps the meet
  let m;
  if(par)m=parGoalCard(ev,sn,x,b,can,mid);
  else if(!sn)m=`<p class="gm-copy">There's no cut for the ${esc(ev)} in this age group yet.${can?' Pick your own time as your shark.':''}</p>${can?`<button type="button" class="btn pri gm-pick" data-pick="time">Pick your shark</button>`:''}`;
  else if(caught){const n=nextShark(ev,b.s);m=`<div class="gm-caught"><p><b>You caught the ${esc(ev)} shark</b> · You're the GOAT</p></div>${can?`<button type="button" class="btn pri gm-pick" data-pick="${esc(n?n.key:'time')}" data-mid="${esc(mid)}">Pick your next shark ›</button>`:''}${n?`<p class="gm-small">Next up: ${esc(n.label)} ${esc(n.t)} · ${gapTxt(b.s-n.s)} to go</p>`:''}`}
  else if(!pk||!gBy(pk))m='';   // the road's card says it (GOAL-36)
  else{const q=goalProgress(pk,b),late=q.days!=null&&q.days<0;
    m=(q.days!=null&&!late?`<p class="gm-by"><b>by ${esc(byName(pk))}</b> · ${daysTxt(q.days)}</p>`:'')
      +`<div class="gbar" aria-hidden="true"><i style="width:${Math.round(q.prog*100)}%"></i></div><p class="gm-small">From ${esc(pk.start||fmt(q.now))}${pk.created?` on ${esc(shortDate(Date.parse(pk.created)))}`:''}</p>`;
    // GOAL-15: a picked USA shark just after moving up an age group
    if(LEVELS.includes(pk.shark)&&agFor(ageAt(P().birth,T-30*DAY))!==agNow()){const u=sharkTime(ev,pk.shark);if(u)m+=`<p class="gm-age">New age group: USA ${esc(pk.shark)} is now ${esc(u.t)}</p>`}
    if(can){const d=sharkTime(ev,defKey(ev));if(d)m+=`<p class="gm-btns"><button type="button" class="linkbtn" id="e-gdef">Back to the default (${esc(d.label)} ${esc(d.t)})</button></p>`}}
  $('e-gmeta').innerHTML=m;
  if($('e-gdef'))$('e-gdef').onclick=()=>{const d=sharkTime(ev,defKey(ev));
    commit(()=>{const g=goalOf(ev);if(g&&g.dream)Object.assign(g,{shark:'def',sharkLabel:'',target:'',by:'',start:'',focus:''});else S.goals=S.goals.filter(z=>z.event!==ev);const o=goalOf(ev);if(o)delete o.mid},`Back to the default ${ev} ${W('shark','cut')}: ${d.label} ${d.t}.`,true)};
  // the road (GOAL-31), and under it Change goal (PICK YOUR SHARK ▶ in arcade), unless the road's card already asks
  $('e-rd').hidden=!r;if(r)renderRoad(r);
  const chg=$('e-chg');chg.hidden=!r||!can||caught||r.k==='nodate'||r.k==='late';chg.textContent=par?'Change goal':'PICK YOUR SHARK ▶';if(sn)chg.dataset.pick=pk?sn.key:pickKey(ev);
  // coming from the GOAT celebration or a Home card: open the sheet on that shark (GOAL-10)
  if(NEXT&&NEXT.ev===ev&&!NEXT.set){NEXT.set=1;const k=NEXT.key,nm2=NEXT.mid;setTimeout(()=>openSheet(k,nm2?{mid:nm2}:{}),80)}}

// the goal sheet (GOAL-10, GOAL-38): "Make USA A (51.99) your 100 Free goal?", the ladder of cuts, and a goal meet or date
function openSheet(key,pre={}){if(DEV.access==='view')return;LADD=false;LALL=false;GCUTSW='';GPRE=null;const ev=EV,pk=pickOf(ev),o=key==='time'?null:sharkOpts(ev).find(x=>x.key===key);if(key!=='time'&&!o)key='time';
  GSHARK=key;GSEL=pre.s!=null?pre.s:o?o.s:pk&&(pk.shark||'time')==='time'?secs(pk.target):null;
  $('e-gtime').value=key==='time'&&GSEL?fmt(GSEL):'';GFOCUS=pk?.focus||'';
  // starts on the goal's meet or date while it's still ahead, else nothing (Save waits for one)
  const t0=Date.parse(isoToday()),rg=pk&&!pk.mid&&roadOf(ev),gm=pre.mid?allMeets().find(m=>m.id===pre.mid):rg&&rg.gm&&rg.dl?rg.gm:pk&&gBy(pk)&&Date.parse(gBy(pk))>=t0?goalMeet(pk):null,by=pk&&gBy(pk)&&Date.parse(gBy(pk))>=t0?gBy(pk):'';
  GMID=gm&&gm.t>=t0?gm.id:'';GBYD=!GMID&&!!by;$('e-by').value=GBYD?by:'';
  // GOAL-38: every upcoming meet this swimmer swims the event at, soonest first, then Pick a date
  const gl=goalMeets(ev),cur=GMID&&!gl.some(m=>m.id===GMID)&&allMeets().find(m=>m.id===GMID);if(cur)gl.push(cur);gl.sort((p,q)=>p.t-q.t);   // the goal's own meet always shows
  $('e-gm').innerHTML=`<option value="">Choose a meet…</option>`+gl.map(m=>`<option value="${esc(m.id)}">${esc(m.meet)} · ${esc(shortDate(m.t))}${meetCut(m)?' · cut':''}</option>`).join('')+`<option value="date">Pick a date…</option>`;
  setAvatar(beastFor(ev));parSheet(ev);$('e-gbp').value=String(pctFor(ev));$('f-avatar').dataset.ev=ev;beastHint();$('e-more').open=false;$('e-gs').textContent='';
  sheet();$('gs').showModal();$('gs-h').focus()}
// the goal meets on offer: upcoming meets this swimmer swims the event at (MEETS-15)
const goalMeets=ev=>meetsSorted().filter(m=>m.t>=Date.parse(isoToday())&&swimsAt(m,ev));
// the cut a goal meet needs for this event: {s,t,label,key,dl} or null (MEETS-16)
function meetNeeds(m,ev){const k=m&&meetCut(m),c=k&&sharkTime(ev,k),dl=c&&cutDeadline(m);return dl?{...c,key:k,dl}:null}
function sheet(){const ev=EV,a=good(D(),ev),b=bestOf(a);
  // another meet or a date after the switch to a cut: back to what was picked before it (GOAL-38)
  if(GPRE&&GCUTSW&&GCUTSW!==GMID){GSHARK=GPRE.k;GSEL=GPRE.s;$('e-gtime').value=GPRE.v;GCUTSW='';GPRE=null}
  const n=normTime($('e-gtime').value);if(GSHARK==='time')GSEL=n.ok&&n.t?secs(n.t):null;
  // GOAL-38: a goal slower than the goal meet's cut becomes the cut
  const gm=GMID&&allMeets().find(m=>m.id===GMID),need=gm&&meetNeeds(gm,ev);let o=GSHARK==='time'?null:sharkOpts(ev).find(x=>x.key===GSHARK);
  if(need){const s0=o?o.s:GSEL;if(s0!=null&&s0>need.s+.004&&sharkOpts(ev).some(x=>x.key===need.key)){GPRE={k:GSHARK,s:GSEL,v:$('e-gtime').value};GSHARK=need.key;o=sharkOpts(ev).find(x=>x.key===need.key);GSEL=o.s;$('e-gtime').value='';GCUTSW=gm.id}}
  const yr=PAR()?`${poss(P().name)} ${ev} goal`:`your ${ev} goal`;$('gs-h').textContent=o?`Make ${o.label} (${o.t}) ${yr}?`:`Make ${GSEL?fmt(GSEL):W('your own time','an own time')} ${yr}?`;
  const s=o?o.s:GSEL,cur=sharkNow(ev),same=cur&&cur.picked&&cur.key===GSHARK&&(GSHARK!=='time'||Math.abs(cur.s-(s||0))<.006);
  $('gs-sub').textContent=`PR now: ${fmt(b.s)}.`+(s?s<b.s-.004?` That's ${gapTxt(b.s-s)} to cut.`:' You\'ve already beaten that time.':'')
    +(cur&&!same?` This replaces your ${cur.picked?'':'default '}${cur.label==='Your own time'?'own time':cur.label} (${cur.t}).`:'');
  $('e-own').hidden=GSHARK!=='time';
  gsLadder(ev,a,b,s);
  // the goal meet or date (GOAL-38): the dropdown shows the pick; Pick a date opens the date box
  $('e-gm').value=GMID||(GBYD?'date':'');
  $('e-by').hidden=!GBYD;
  $('gs-cut').hidden=!need;if(need)$('gs-cut').textContent=GCUTSW===GMID&&Math.abs((s||0)-need.s)<.006?`${gm.meet} needs ${need.t} to get in, so that's the goal.`
    :`${gm.meet} needs a cut to get in: ${need.t} by ${need.dl.m?`${need.dl.m.meet} (${shortDate(need.dl.t)})`:shortDate(need.dl.t)}.`;
  const byT=GBYD&&$('e-by').value?Date.parse($('e-by').value):gm?gm.t:0,pl=plan(a,byT>T?byT:T+56*DAY);
  if(GSHARK==='time'){const picks=pl.times.map((x,i)=>({label:RN[i],s:x}));
    $('e-picks').innerHTML=picks.map((q,i)=>`<button type="button" class="pick" data-s="${Math.round(q.s*100)/100}" aria-pressed="${GSEL!=null&&Math.abs(GSEL-q.s)<.006}"><span>${esc(q.label)}</span><b>${fmt(q.s)}</b><span>cut ${gapTxt(b.s-q.s)}</span></button>`).join('')}}
// the sheet's ladder (GOAL-38, once on the page): + Your own time or cuts, the dream, the cuts faster than the PR,
// the picked one, You · PR, the made cuts folded. A tap picks a rung.
function gsLadder(ev,a,b,s){const par=PAR(),g=goalOf(ev),opts=sharkOpts(ev).map(o=>({...o}));if(GSHARK==='time'&&GSEL)opts.push({key:'time',s:GSEL,t:fmt(GSEL),label:'Your own time'});
  const isSh=o=>o.key===GSHARK,done=o=>o.s>=b.s-.004,asc=(p,q)=>p.s-q.s,dk=!pickOf(ev)&&defKey(ev);
  const faster=opts.filter(o=>!done(o)).sort(asc),beaten=opts.filter(done).sort(asc);
  let showF=LALL?faster:faster.slice(-3);const shF=faster.find(isSh);if(shF&&!showF.includes(shF))showF=[shF,...showF];
  const shB=beaten.find(isSh),showB=LALL?beaten:shB?[shB]:[],fold=beaten.length-showB.length,more=faster.length-showF.length;
  const rung=o=>{const sh=isSh(o),dn=done(o);
    return`<button type="button" class="rung${sh?' sh':''}${dn?' done':''}" data-gk="${esc(o.key)}" aria-pressed="${sh}" aria-label="${esc(o.label)} ${esc(o.t)}"><span class="dot" aria-hidden="true"></span><span class="rl">${dn?'✓ ':''}${esc(o.label)}${o.key===dk?' <i class="tag">default</i>':''}${sh&&!dn?`<small> · ${gapTxt(b.s-o.s)} to go</small>`:''}</span><b class="rt">${esc(o.t)}</b></button>`};
  let L=`<button type="button" class="rung add" id="e-ladd" aria-expanded="${LADD}"><span class="dot" aria-hidden="true">+</span><span class="rl">Your own time or cuts</span></button>`
    +(LADD?`<div class="rung-add"><button type="button" class="btn" data-gk="time">My own time</button><button type="button" class="btn" id="e-acut">Cuts from a club or state</button></div>`:'');
  if(g&&g.dream){const ds=secs(g.dream),dn=ds&&b.s<=ds;L+=`<div class="rung dream${dn?' done':''}"><span class="dot" aria-hidden="true"></span><span class="rl">${dn?'✓ ':''}Dream<small> · ${dn?'caught':esc(dreamWhen(a,ds))}</small></span><b class="rt">${esc(g.dream)}</b></div>`}
  L+=showF.map(rung).join('')+`<div class="rung you"><span class="dot" aria-hidden="true"></span><span class="rl">${par?'PR':'You · PR'}</span><b class="rt">${esc(fmt(b.s))}</b></div>`+showB.map(rung).join('');
  if(fold)L+=`<button type="button" class="rung fold" data-all="1">✓ ${fold} ${par?'made':'caught'} · show</button>`;
  else if(more)L+=`<button type="button" class="linkbtn rung-all" data-all="1">Show all cuts</button>`;
  else if(LALL&&faster.length+beaten.length>4)L+=`<button type="button" class="linkbtn rung-all" data-all="0">Show fewer</button>`;
  $('gs-ladder').innerHTML=L}
function saveSheet(){const ev=EV,b=bestOf(good(D(),ev)),gm=GMID&&allMeets().find(m=>m.id===GMID),by=gm?isoOf(gm.t):GBYD?$('e-by').value:'',o=GSHARK==='time'?null:sharkOpts(ev).find(x=>x.key===GSHARK);
  const n=normTime($('e-gtime').value),t=o?o.t:n.ok&&n.t?n.t:'';
  if(!t){$('e-gs').textContent='Type your own time or pick a suggested one.';$('e-gtime').focus();return}
  if(!by){$('e-gs').textContent='Pick a goal meet or a date.';return}   // GOAL-38
  if(!gm&&Date.parse(by)<=T){$('e-gs').textContent='Pick a date in the future.';return}
  const sk=o?GSHARK:'time',lab=o?o.label:'Your own time',old=goalOf(ev),cur=pickOf(ev),same=cur&&(cur.shark||'time')===sk&&cur.target===t;
  $('gs').close();NEXT=null;
  commit(()=>{S.goals=(S.goals||[]).filter(g=>g.event!==ev);
    S.goals.push({id:uid(),event:ev,shark:sk,sharkLabel:lab,target:t,by,...(gm?{mid:gm.id}:{}),start:same?cur.start:fmt(b.s),focus:GFOCUS,...beastRec(ev,$('f-avatar').value),beastPct:+$('e-gbp').value,created:same?cur.created:isoToday(),...(old&&old.dream?{dream:old.dream}:{})})},
    same?W(`Saved your ${ev} goal.`,`Saved the ${ev} goal.`):`New ${ev} ${W('shark','goal')}: ${o?lab+' '+t:W('your own time ','own time ')+t}.`,true)}
function openCuts(){$('ac-name').value='';$('ac-paste').value='';$('ac-msg').textContent='';$('e-ac').textContent='';$('acut').showModal();$('acut-h').focus()}

// ----- big goal (long-term) -----
function project(a){const p=bestOf(a),own=ownRate(a),out=[[],[],[]];
  [.5,1,1.6].forEach((mu,k)=>{let t=p.s;for(let m=0;m<=72;m++){const tm=T+m*30.44*DAY,am=ageAt(P().birth,tm);out[k].push({m,t:tm,age:am,s:t});let base=AGERATE(am);if(m<12&&own&&own>base)base=(base+Math.min(own,12))/2;t*=1-base*mu/1200}});
  return{p,paths:out}}

// ----- meets -----
function meetsSorted(){return(S.schedule||[]).filter(meetFor).map(m=>({...m,t:pdate(m.date)?.t})).filter(m=>m.t!=null).sort((a,b)=>a.t-b.t)}
const upcomingMeets=()=>meetsSorted().filter(m=>m.t>=T);
// every meet on the list with its time, whoever swims it (cut deadlines, MEETS-16)
const allMeets=()=>(S.schedule||[]).map(m=>({...m,t:pdate(m.date)?.t})).filter(m=>m.t!=null).sort((a,b)=>a.t-b.t);
// MEETS-15: the events a swimmer swims at a meet (m.evs = {sid: [events]}); none picked = every event counts
const meetEvs=(m,sid=S.sid)=>(m.evs&&m.evs[sid])||[];
const swimsAt=(m,ev,sid=S.sid)=>{const e=meetEvs(m,sid);return!e.length||e.includes(ev)};
// MEETS-16: the cuts a meet needs to get in ('' = none). Meets saved before keep the name guess until edited.
const cutGuess=n=>/sectional/i.test(n||'')?'sect':/\bstates?\b/i.test(n||'')?'state':'';
const meetCut=m=>m.cut!=null?m.cut:/sectional|state champ/i.test(m.meet||'')?cutGuess(m.meet):'';
const CUTNAME={sect:'Sectionals cuts',state:'State cuts'};
const cutName=k=>CUTNAME[k]||(LEVELS.includes(k)?`USA ${k}`:/^c:/.test(k)?(csFind(P().sharks,k)||{}).label||'Your own cuts':'');
// the meet or date a meet's cut must be made by: its cutBy (a meet id or a date), else the last meet before it
function cutDeadline(m){const all=allMeets(),mt=m.t??pdate(m.date)?.t,x=m.cutBy&&all.find(o=>o.id===m.cutBy);if(x)return{t:x.t,m:x};
  if(/^\d{4}-\d{2}-\d{2}$/.test(m.cutBy||''))return{t:Date.parse(m.cutBy),m:all.find(o=>isoOf(o.t)===m.cutBy)||null};
  const prev=all.filter(o=>o.t<mt&&o.id!==m.id).pop();return prev?{t:prev.t,m:prev}:null}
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
  $('mt-list').innerHTML=list.length?list.map(m=>{const d=Math.round((m.t-T)/DAY);return`<div class="mt${m.t<T?' past':''}"><div class="mt-d"><b>${MN[new Date(m.t).getUTCMonth()]}</b>${new Date(m.t).getUTCDate()}</div>${DEV.access==='full'?`<button type="button" class="mt-b mt-e" data-id="${esc(m.id)}" aria-label="Edit ${esc(m.meet)}">`:'<div class="mt-b">'}<b>${esc(m.meet)}${PAR()?'':arcMeetTag(m)}</b><span>${esc(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(m.t).getUTCDay()])}${m.start?' · '+esc(m.start):''}${m.where?' · '+esc(m.where):''}${esc(whoLine(m))}${d>=0?` · ${d===0?'today':d===1?'tomorrow':'in '+d+' days'}`:''}</span>${mtExtra(m)}${DEV.access==='full'?'</button>':'</div>'}<button type="button" class="mt-x full-only" data-id="${esc(m.id)}" aria-label="Remove ${esc(m.meet)}">✕</button></div>`}).join('')
    :any?'<p class="hint mt-none">No upcoming meets. Turn on Show past meets to see earlier ones.</p>':'';
  $('mt-tip').hidden=!list.length}
// MEETS-15, MEETS-16: the list's extra lines: the events each swimmer swims there, and the cut's deadline
function mtExtra(m){const r=multi()?roster().filter(x=>!m.who||m.who.includes(x.sid)):[{sid:S.sid,p:P()}],ev=r.filter(x=>meetEvs(m,x.sid).length);
  const evl=!ev.length?'':multi()?ev.map(x=>`${x.p.name}: ${meetEvs(m,x.sid).join(', ')}`).join(' · '):meetEvs(m).join(' · ');
  const k=meetCut(m),dl=k&&cutDeadline(m);
  return(evl?`<span class="mt-evl">${esc(evl)}</span>`:'')+(dl?`<span class="mt-cutl">Cut by ${esc(dl.m?`${dl.m.meet}, ${shortDate(dl.t)}`:shortDate(dl.t))}</span>`:'')}
// the meet forms' events, cut and deadline (Add: pfx 'mt', Edit: pfx 'mted'). MTX[pfx] = {evs:{sid:[...]}, more:{sid:1}, cut, by, touched}
const MTX={};
const docOf=sid=>sid===S.sid?S:othersGet()[sid]||{rows:[],goals:[]};
const evsOfDoc=d=>ORDER.filter(e=>(d.rows||[]).some(r=>r.event===e)||(d.goals||[]).some(g=>g.event===e&&g.shark!=='def'));
function mtxOpen(pfx,m){const x=MTX[pfx]={evs:JSON.parse(JSON.stringify((m&&m.evs)||{})),more:{},cut:m?meetCut(m):'',by:m&&m.cutBy||'',touched:!!(m&&m.cut!=null),id:m&&m.id};$(pfx+'-by').value=/^\d{4}-\d{2}-\d{2}$/.test(x.by)?x.by:'';mtxDraw(pfx)}
function mtxDraw(pfx){const x=MTX[pfx];if(!x)return;const multiSw=multi(),r=multiSw?roster():[{sid:S.sid,p:P()}];
  $(pfx+'-evs').innerHTML=r.map(w=>{const on=x.evs[w.sid]||[],base=evsOfDoc(docOf(w.sid)),list=x.more[w.sid]?ORDER:ORDER.filter(e=>base.includes(e)||on.includes(e));
    return`<div class="mt-evg">${multiSw?`<b class="mt-evn">${esc(w.p.name)}</b>`:''}<div class="chips">${list.map(e=>`<button type="button" class="chip mt-ev" data-sid="${esc(w.sid)}" data-ev="${esc(e)}" aria-pressed="${on.includes(e)}">${esc(e)}</button>`).join('')}${x.more[w.sid]?'':`<button type="button" class="linkbtn mt-more" data-sid="${esc(w.sid)}">+ more events</button>`}</div>`
      +`<p class="hint">${on.length?'Only these events get this meet on their road.':'None picked: every event counts this meet.'}</p></div>`}).join('');
  const p=P(),opts=[['','No cut needed'],...(p.state==='ny'||x.cut==='sect'?[['sect','Sectionals cuts']]:[]),...(p.state!=='none'||x.cut==='state'?[['state','State cuts']]:[]),...LEVELS.map(l=>[l,`USA ${l}`]),...(p.sharks||[]).map(c=>['c:'+c.id,c.label])];
  if(x.cut&&!opts.some(o=>o[0]===x.cut))opts.push([x.cut,cutName(x.cut)]);
  $(pfx+'-cut').innerHTML=opts.map(([v,l])=>`<option value="${esc(v)}"${v===x.cut?' selected':''}>${esc(l)}</option>`).join('');
  $(pfx+'-cuthint').textContent=x.cut&&!x.touched?'Filled in from the meet’s name. Change it if it’s wrong.':'';
  $(pfx+'-bybox').hidden=!x.cut;if(!x.cut)return;
  const d=$(pfx+'-date').value,mt=d?Date.parse(d):Infinity,prev=allMeets().filter(o=>o.t<mt&&o.id!==x.id);
  if(!x.by&&prev.length){x.by=prev[prev.length-1].id;x.autoBy=true}   // starts on the last meet before it (MEETS-16)
  const isDate=x.by==='date'||/^\d{4}-\d{2}-\d{2}$/.test(x.by)||!prev.length;
  $(pfx+'-bys').innerHTML=prev.slice(-3).map(o=>`<button type="button" class="chip mt-byc" data-v="${esc(o.id)}" aria-pressed="${x.by===o.id}">${esc(o.meet)} · ${esc(shortDate(o.t))}</button>`).join('')
    +`<button type="button" class="chip mt-byc" data-v="date" aria-pressed="${isDate}">Pick a date</button>`;
  $(pfx+'-by').hidden=!isDate;if(isDate&&/^\d{4}-\d{2}-\d{2}$/.test(x.by))$(pfx+'-by').value=x.by}
// what the form saves: evs (only swimmers with picks; the ticked ones on a multi phone), cut, cutBy
function mtxVals(pfx,who){const x=MTX[pfx],evs={},here=new Set(multi()?roster().map(w=>w.sid):[S.sid]);   // swimmers on other phones keep theirs
  Object.entries(x.evs).forEach(([sid,a])=>{if(a.length&&(!here.has(sid)||!who||who.includes(sid)))evs[sid]=a});
  const by=x.cut?(x.by==='date'?'':x.by):'';return{evs,cut:x.cut,cutBy:by,auto:!x.touched,autoBy:!!x.autoBy}}
['mt','mted'].forEach(pfx=>{
  $(pfx+'-evs').addEventListener('click',e=>{const x=MTX[pfx],b=e.target.closest('button');if(!x||!b)return;const sid=b.dataset.sid;
    if(b.classList.contains('mt-more')){x.more[sid]=1;mtxDraw(pfx);return}
    const a=x.evs[sid]=x.evs[sid]||[],ev=b.dataset.ev,i=a.indexOf(ev);if(i<0)a.push(ev);else a.splice(i,1);x.evs[sid]=ORDER.filter(o=>a.includes(o));mtxDraw(pfx);
    const f=$(pfx+'-evs').querySelector(`[data-sid="${CSS.escape(sid)}"][data-ev="${CSS.escape(ev)}"]`);if(f)f.focus()});
  $(pfx+'-cut').addEventListener('change',e=>{const x=MTX[pfx];x.cut=e.target.value;x.touched=true;mtxDraw(pfx)});
  $(pfx+'-bys').addEventListener('click',e=>{const x=MTX[pfx],b=e.target.closest('.mt-byc');if(!x||!b)return;x.by=b.dataset.v==='date'?($(pfx+'-by').value||'date'):b.dataset.v;x.autoBy=false;mtxDraw(pfx);if(b.dataset.v==='date')$(pfx+'-by').focus()});
  $(pfx+'-by').addEventListener('change',e=>{const x=MTX[pfx];if(x){x.by=e.target.value||'date';x.autoBy=false;mtxDraw(pfx)}});
  $(pfx+'-date').addEventListener('change',()=>{const x=MTX[pfx];if(x&&!/^\d{4}-\d{2}-\d{2}$/.test(x.by))x.by='';mtxDraw(pfx)})});
// a new meet's name fills in its cuts until the cut is picked by hand (MEETS-16)
$('mt-name').addEventListener('input',e=>{const x=MTX.mt;if(x&&!x.touched){x.cut=cutGuess(e.target.value);mtxDraw('mt')}});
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
$('e-gm').addEventListener('change',e=>{const v=e.target.value;GBYD=v==='date';GMID=GBYD?'':v;sheet()});   // the date box shows; focus stays on the dropdown (arrow keys fire change)
$('e-by').addEventListener('change',sheet);$('e-gtime').addEventListener('input',sheet);
$('e-gtime').addEventListener('blur',()=>{const n=normTime($('e-gtime').value);if(n.ok&&n.t)$('e-gtime').value=n.t});
$('e-picks').addEventListener('click',e=>{const b=e.target.closest('.pick');if(!b)return;$('e-gtime').value=fmt(+b.dataset.s);sheet()});
$('e-gsave').addEventListener('click',saveSheet);
$('gs').addEventListener('close',()=>{NEXT=null});
// the goal panel: the GOAT's next shark, the road's card and Change goal open the sheet (GOAL-10)
$('e-goalbox').addEventListener('click',e=>{const t=e.target.closest('button[data-pick]');if(!t||DEV.access==='view')return;openSheet(t.dataset.pick,t.dataset.mid?{mid:t.dataset.mid}:{})});
// the sheet's ladder: tap a rung, + Your own time or cuts, show all (GOAL-38)
$('gs-ladder').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.gk){const was=GSHARK;GSHARK=t.dataset.gk;GCUTSW='';GPRE=null;const o=sharkOpts(EV).find(x=>x.key===GSHARK);GSEL=o?o.s:null;if(GSHARK==='time'){LADD=false;if(was!=='time'||t.closest('.rung-add')){GSEL=null;$('e-gtime').value=''}}sheet();if(GSHARK==='time')$('e-gtime').focus();else{const f=$('gs-ladder').querySelector(`[data-gk="${CSS.escape(GSHARK)}"]`);if(f)f.focus()}}
  else if(t.dataset.all){LALL=t.dataset.all==='1';sheet()}
  else if(t.id==='e-ladd'){LADD=!LADD;sheet();$('e-ladd').focus()}
  else if(t.id==='e-acut')openCuts()});
// GOAL-16: a set of cuts pasted from the ladder joins the profile's own cuts (same reader as setup)
$('ac-paste').addEventListener('input',()=>{const r=csParse($('ac-paste').value),n=Object.keys(r.cuts).length;$('ac-msg').textContent=n?`Found ${n} event${n>1?'s':''}${r.cuts[EV]?`, including the ${EV} (${r.cuts[EV]})`:''}.`:''});
$('ac-save').addEventListener('click',()=>{const label=$('ac-name').value.trim(),r=csParse($('ac-paste').value),n=Object.keys(r.cuts).length;
  if(!label){$('e-ac').textContent='Give these cuts a name.';$('ac-name').focus();return}if(!n){$('e-ac').textContent='No times found. Try one event per line, like "50 Free 23.19".';return}
  $('acut').close();const id=uid();S.profile.sharks=[...(S.profile.sharks||[]),{id,label,cuts:r.cuts}];S.profile.u=Date.now();LADD=false;
  commit(()=>{},`Added ${label}: ${n} event${n>1?'s':''}.${r.cuts[EV]?'':` No ${EV} cut in it.`}`);if($('gs').open)sheet()});
$('mt-past').addEventListener('change',renderMeets);
$('mt-open').addEventListener('click',()=>{$('e-ics').textContent='';mtxOpen('mt',null);mtForm(true,1)});$('mt-close').addEventListener('click',()=>mtForm(false));
$('mt-t1').addEventListener('click',()=>mtForm(true,1));$('mt-t2').addEventListener('click',()=>mtForm(true,2));
$('mt-list').addEventListener('click',e=>{const ed=e.target.closest('.mt-e');if(ed){openMeet(ed.dataset.id);return}const b=e.target.closest('.mt-x');if(!b)return;const m=(S.schedule||[]).find(x=>x.id===b.dataset.id);commit(()=>{S.schedule=S.schedule.filter(x=>x!==m)},`Removed ${m.meet}.`,true)});
$('mt-add').addEventListener('click',()=>{const d=$('mt-date').value,n=$('mt-name').value.trim();if(!d||!n){toast('Add a date and a meet name.');return}
  const w=whoPicked('mt-who');if(!w.ok){toast('Tick at least one swimmer.');return}   // MEETS-07
  const v=mtxVals('mt',w.who);if(v.cut&&!v.cutBy){toast('Pick the meet or date to make the cut by.');return}
  commit(()=>{(S.schedule=S.schedule||[]).push({id:uid(),date:normDate(d),meet:n,where:$('mt-where').value.trim(),start:'',...(w.who?{who:w.who}:{}),...(Object.keys(v.evs).length?{evs:v.evs}:{}),cut:v.cut,...(v.cutBy?{cutBy:v.cutBy}:{})})},`Added ${n}.`,true);$('mt-date').value=$('mt-name').value=$('mt-where').value='';whoBoxes();mtxOpen('mt',null);mtForm(false)});
// edit a meet: same pattern as the race dialog. Start times are stored like "4:30 PM".
let MTED=null;
const to24=s=>{const m=String(s||'').match(/^(\d{1,2}):(\d{2})\s*([AP])M$/i);if(!m)return'';const h=+m[1]%12+(/p/i.test(m[3])?12:0);return`${String(h).padStart(2,'0')}:${m[2]}`};
const from24=s=>{const m=String(s||'').match(/^(\d{2}):(\d{2})/);if(!m)return'';const h=+m[1];return`${h%12||12}:${m[2]} ${h<12?'AM':'PM'}`};
function openMeet(id){const m=(S.schedule||[]).find(x=>x.id===id);if(!m||DEV.access!=='full')return;MTED=id;
  $('mted-date').value=txtToIso(m.date);$('mted-start').value=to24(m.start);$('mted-name').value=m.meet;$('mted-where').value=m.where||'';
  whoBoxes(m.who||null);mtxOpen('mted',m);$('e-mted').textContent='';$('mted-ics').hidden=!String(id).startsWith('ics-');$('mted').showModal();$('mted-h').focus()}
$('mted-f').addEventListener('submit',e=>{if(e.submitter&&e.submitter.value!=='save')return;const d=$('mted-date').value,n=$('mted-name').value.trim();
  if(!d||!n){e.preventDefault();$('e-mted').textContent='Date and meet name are needed.';return}
  const id=MTED,st=$('mted-start').value,w=whoPicked('mted-who');if(!w.ok){e.preventDefault();$('e-mted').textContent='Tick at least one swimmer.';return}
  const v=mtxVals('mted',multi()?(w.who||roster().map(x=>x.sid)):null);if(v.cut&&!v.cutBy){e.preventDefault();$('e-mted').textContent='Pick the meet or date to make the cut by.';return}
  commit(()=>{const m=(S.schedule||[]).find(x=>x.id===id);if(!m)return;
    // keep the original text when a field wasn't changed (date ranges like "Feb 12–14", start times the picker can't show)
    Object.assign(m,{date:d===txtToIso(m.date)?m.date:normDate(d),start:st?(st===to24(m.start)?m.start:from24(st)):(to24(m.start)?'':m.start||''),meet:n,where:$('mted-where').value.trim()});if(!(v.auto&&m.cut==null))m.cut=v.cut;if(multi()){if(w.who)m.who=w.who;else delete m.who}
    if(Object.keys(v.evs).length)m.evs=v.evs;else delete m.evs;if(v.cutBy&&!(v.autoBy&&m.cutBy==null))m.cutBy=v.cutBy;else if(!v.cutBy)delete m.cutBy},`Updated ${n}.`,true);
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

// ----- the one road (GOAL-28, GOAL-31–36): one row per meet the swimmer swims the event at, from the PR up to the goal,
// worked out fresh each time (never saved or synced). Every event shows it. -----
let RDB=false;   // benchmark times start off each time the app opens (GOAL-28)
// GOAL-35: a goal picked on a meet (mid) follows it; goals saved before find their meet by date
function goalMeet(g){if(!g)return null;const all=allMeets();return(g.mid&&all.find(m=>m.id===g.mid))||(g.by&&all.find(m=>isoOf(m.t)===g.by))||null}
function gBy(g){if(!g)return'';const m=g.mid&&allMeets().find(x=>x.id===g.mid);return m?isoOf(m.t):(g.by||'')}
// k: 'go' (targets per meet), 'nodate' (no goal meet or date yet, GOAL-36), 'late' (the date or cut deadline passed, GOAL-34),
// 'caught'. rows run in time order (the first is next): lv (a meet, s = its aim), mini (the cut deadline), boss (the goal meet or date)
function roadOf(ev){const pk=pickOf(ev),sn=sharkNow(ev),b=bestOf(good(D(),ev));if(!sn||!b)return null;
  const t0=Date.parse(isoToday()),mine=meetsSorted().filter(m=>swimsAt(m,ev)),up=mine.filter(m=>m.t>=t0),by=pk?gBy(pk):'',end=by?Date.parse(by):NaN;
  let gm=pk&&by?goalMeet(pk):null,dl=null,cut=null;
  // an old goal on the cut of a later meet that needs it: that meet is the goal meet and the goal date its deadline (GOAL-35)
  if(pk&&!pk.mid&&by){const lm=mine.find(m=>m.t>end&&meetCut(m)===sn.key);if(lm){dl={t:end,m:gm};gm=lm}}
  const gEnd=gm?gm.t:end;
  if(gm){const c=sharkTime(ev,meetCut(gm));if(c){cut=c;dl=dl||cutDeadline(gm)}if(!dl)cut=null}
  const r={ev,pk,sn,b,gm,cut,dl,end:gEnd,rows:[]};
  if(!pk||!by)return{...r,k:'nodate',rows:up.slice(0,6).map(m=>({k:'lv',m,t:m.t,s:null}))};
  const caught=b.s<=sn.s,sharkCut=cut&&Math.abs(cut.s-sn.s)<.006,made=cut&&b.s<=cut.s;
  const boss={k:'boss',m:gm,t:gEnd,s:sharkCut?null:sn.s,shark:!sharkCut};
  if(caught){r.k='caught';r.rows=cut?[{k:'mini',m:dl.m,t:dl.t,s:cut.s,clear:1},{...boss,open:1,clear:!sharkCut}]:[{...boss,clear:1}];return r}
  if(gEnd<t0||cut&&!made&&dl.t<t0)return{...r,k:'late',cutLate:!!(cut&&!made&&dl.t<t0&&gEnd>=t0),rows:up.slice(0,6).map(m=>({k:'lv',m,t:m.t,s:null}))};
  // even steps from s0 to s1 over the meets ms, ending on the meet `last` if it's among them, else one more step after them
  const spread=(ms,s0,s1,last)=>{const on=!!last&&ms.some(m=>m.id===last.id),rest=on?ms.filter(m=>m.id!==last.id):ms,n=rest.length+1;return{on,lv:rest.map((m,i)=>({k:'lv',m,t:m.t,s:s0-(s0-s1)*(i+1)/n}))}};
  r.k='go';
  if(cut&&!made){const a=spread(up.filter(m=>m.t<=dl.t&&m.id!==gm.id),b.s,cut.s,dl.m),mini={k:'mini',m:dl.m,t:dl.t,s:cut.s,shark:sharkCut};
    const after=sharkCut?[]:spread(up.filter(m=>m.t>dl.t&&m.t<gm.t),cut.s,sn.s,null).lv;
    r.rows=[...a.lv,mini,...after,{...boss,locked:1}]}
  else if(cut){const a=spread(up.filter(m=>m.t<gm.t&&(!dl.m||m.id!==dl.m.id)),b.s,sn.s,null);r.rows=[{k:'mini',m:dl.m,t:dl.t,s:cut.s,clear:1},...a.lv,{...boss,open:1}].sort((p,q)=>p.t-q.t)}   // cut made, a faster goal (GOAL-34)
  else{const a=spread(up.filter(m=>m.t<=gEnd),b.s,sn.s,gm);r.rows=[...a.lv,boss]}
  return r}
// the shark's HP in arcade (GOAL-33): 10 blocks for the seconds left since the goal was set, at least one until it's caught
function sharkHP(r){const s0=secs(r.pk.start)??r.b.s,f=s0>r.sn.s?Math.max(0,Math.min(1,(s0-r.b.s)/(s0-r.sn.s))):0;return Math.max(1,10-Math.floor(f*10))}   // no start time: a full bar
function renderRoad(r){const par=PAR(),{sn,b,pk,ev}=r,tm=s=>esc(fmt(s)),can=DEV.access!=='view',dt=t=>esc(shortDate(t));
  const title=r.k==='nodate'||r.k==='late'?(sn.key==='time'?'your goal':sn.label):r.gm?r.gm.meet:shortDate(r.end);
  $('h-road').textContent=`Road to ${title}`;
  $('rd-sub').hidden=r.k!=='go';$('rd-sub').textContent=par?'One step per meet, from your PR up to the goal.':'One level per meet. Beat each target to reach the shark.';
  const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const tag=(c,w)=>` <i class="rd-tag ${c}">${esc(w)}</i>`,hp=r.k==='go'?sharkHP(r):0,levels=r.rows.filter(x=>x.k==='lv');
  const nm=x=>x.m?x.m.meet:x.k==='mini'?'Cut deadline':'Goal date',deadline=r.dl&&(r.dl.m?r.dl.m.meet:shortDate(r.dl.t));
  // top to bottom: latest first; levels count up from the next meet
  const rows=r.rows.slice().reverse().map(x=>({...x,n:x.k==='lv'?levels.indexOf(x)+1:0}));
  const opts=sharkOpts(ev).filter(o=>o.key!==sn.key&&(!r.cut||Math.abs(o.s-r.cut.s)>.004)&&Math.abs(o.s-sn.s)>.004);
  if(RDB&&r.k==='go'){const above=opts.filter(o=>o.s<sn.s).sort((p,q)=>q.s-p.s).slice(0,2),mid=opts.filter(o=>o.s>sn.s&&o.s<b.s);
    above.concat(mid).sort((p,q)=>q.s-p.s).forEach(o=>{let at=rows.findIndex(w=>w.s!=null&&w.s>o.s);if(at<0)at=rows.length;rows.splice(at,0,{k:'bench',s:o.s,o})})}
  // arcade's boss rows (GOAL-33): the BOSS FIGHT (big shark), the MINI BOSS (small shark); the row that holds the shark has the HP bar
  const stage=x=>{const mini=x.k==='mini',big=!mini,hold=x.shark&&r.k==='go';
    const sub=x.clear?(mini?'CLEAR ★':'CLEAR ★ · GOAT'):x.open?'YOU’RE IN':x.locked?`${lock}LOCKED · BEAT THE MINI BOSS TO GET IN`:mini?'MAKE THE CUT':'CATCH THE SHARK';
    return`<div class="rung rd-step rd-stage${mini?' rd-mb':''}${x.clear||x.open?' rd-clr':''}"><span class="rd-bh"><b class="rd-bl">${mini?'MINI BOSS':'BOSS FIGHT'}</b><small>${dt(x.t)}${mini&&!x.clear?' · LAST CHANCE':''}</small></span>`
      +`<span class="rd-bm">${px('shark','rd-shark'+(big?' rd-big':' rd-small'))}<span class="rl"><b>${esc(nm(x).toUpperCase())}</b><small>${sub}</small></span>${x.s!=null?`<span class="rd-aim"><small>BEAT</small><b class="rt">${tm(x.s)}</b></span>`:''}</span>`
      +(hold?`<span class="rd-hp"><small>SHARK HP</small><span aria-hidden="true">${'<i></i>'.repeat(hp)}${'<i class="x"></i>'.repeat(10-hp)}</span><small>${esc(gapTxt(b.s-sn.s))}</small></span>`:'')+'</div>'};
  // plain's boss rows (GOAL-31): the goal meet (locked until the cut is made), the cut deadline tagged Make the cut
  const prow=x=>{if(x.k==='boss'&&x.locked&&x.s==null)return`<div class="rd-boss">${lock}<span><b>${esc(nm(x))} · ${dt(x.t)}</b><small>Make the cut by ${esc(deadline)} to swim here</small></span></div>`;
    if(x.k==='boss'&&x.open&&x.s==null)return`<div class="rd-boss rd-in"><span><b>${esc(nm(x))} · ${dt(x.t)}</b><small>✓ You're in</small></span></div>`;
    const mini=x.k==='mini',w=mini?(x.clear?'✓ Made the cut':'Make the cut'):x.clear?'✓ Made it':x.m?'Goal meet':'Goal date',aim=mini&&!x.shark?'Cut':'Goal';
    return`<div class="rung rd-step${x.shark||mini&&!x.clear?' sh':''}"><span class="dot" aria-hidden="true">${x.locked?lock:''}</span><span class="rl"><small>${dt(x.t)}</small>${x.m?esc(x.m.meet):''}${tag(x.clear?'ok':'goal',w)}${x.locked?`<small>Make the cut by ${esc(deadline)} to swim here</small>`:''}</span><span class="rd-aim"><small>${aim}</small><b class="rt">${tm(x.s??sn.s)}</b></span></div>`};
  let L='';
  // no goal meet or date yet, or it passed: one card that asks for one (GOAL-36, GOAL-34)
  if(r.k==='late'||r.k==='nodate'&&b.s>sn.s){const why=r.k==='late'?(r.cutLate?'The cut deadline passed.':'The date passed.')+' Every race still counts. Pick a new goal meet or date.'
      :`${pk?'Your goal':'Your starting shark'}: ${sn.label==='Your own time'?'your own time':sn.label} ${sn.t}. Pick a meet or date to get a time for each meet.`;
    L+=`<div class="rd-q">${par?'':`<span class="rd-bm">${px('shark','rd-shark rd-small')}<b class="rd-bl">BOSS ?</b></span>`}<p>${esc(why)}</p>${can?`<button type="button" class="btn pri" id="e-rdq" data-pick="${esc(pk?sn.key:pickKey(ev))}">${par?'Pick a meet or date':'PICK A MEET OR DATE ▶'}</button>`:''}</div>`}
  L+=rows.map(x=>{
    if(x.k==='bench')return`<div class="rung rd-bench"><span class="dot" aria-hidden="true"></span><span class="rl">${esc(x.o.label)}</span><b class="rt">${esc(x.o.t)}</b></div>`;
    if(x.k!=='lv')return par?prow(x):stage(x);
    const nx=x.n===1,aim=x.s==null?(par?'<b class="rt rd-none">–</b>':'<b class="rt rd-none">--.--</b>'):`<b class="rt">${tm(x.s)}</b>`;
    if(!par)return`<div class="rung rd-step rd-lv${nx?' nx':''}"><span class="rl"><b class="rd-bl">LEVEL ${x.n}</b>${nx?' <i class="rd-tag nx">▶ NEXT</i>':''}<small>${esc(x.m.meet)} · ${dt(x.t)}</small></span><span class="rd-aim">${x.s==null?'':'<small>TARGET</small>'}${aim}</span></div>`;
    return`<div class="rung rd-step${nx?' nx':''}"><span class="dot" aria-hidden="true">${x.n}</span><span class="rl"><small>${dt(x.t)}</small>${esc(x.m.meet)}${nx?tag('nx','Next up'):''}</span><span class="rd-aim">${x.s==null?'':'<small>Aim for</small>'}${aim}</span></div>`}).join('');
  L+=par?`<div class="rung you"><span class="dot" aria-hidden="true"></span><span class="rl">PR</span><b class="rt">${tm(b.s)}</b></div>`
    :`<div class="rung you rd-start"><span class="rl">${pxSwimmer('rd-me')}<b class="rd-bl">START · YOU</b></span><b class="rt">${tm(b.s)}</b></div>`;
  const made=RDB&&r.k==='go'&&opts.filter(o=>o.s>=b.s-.004).sort((p,q)=>p.s-q.s)[0];$('rd-made').hidden=!made;if(made)$('rd-made').textContent=`✓ Made: ${made.label} ${made.t}`;
  $('rd-list').innerHTML=L;$('rd-bsw').hidden=r.k!=='go'||!opts.length;$('rd-b').checked=RDB;
  $('rd-note').textContent=r.k!=='go'?'':'The steps are worked out from your PR, so they move after every meet.'+(RDB?' Dashed lines are other cuts, for reference.':'')}
$('rd-b').addEventListener('change',e=>{RDB=e.target.checked;const r=roadOf(EV);if(r)renderRoad(r)});
