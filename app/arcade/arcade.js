
// ---------- Arcade (VIEW-42, VIEW-45–50, LOOK-26): the swimmer view as a pixel game. In code arcade is !PAR() ----------
// The same screens and data as plain; arcade swaps the goals list for pixel pool lanes, the event page's chart for a big lane
// and HIGH SCORES, and the results screen for NEW RECORD! / STAGE CLEAR.
const PX=__PXART__;   // sprite name -> SVG text (app/arcade/gen_px.py)
// a sprite as an <img> (data URI, so copies never share ids); the swimmer's red cap takes the swimmer's chip color (VIEW-46)
function pxSrc(k,cap){let s=PX[k]||'';if(cap)s=s.split('#d82800').join(cap);return'data:image/svg+xml,'+encodeURIComponent(s)}
function px(k,cls,cap){return`<img class="px px-${k}${cls?' '+cls:''}" src="${pxSrc(k,cap)}" alt="">`}
function capCol(){const me=roster().find(x=>x.open);return me?me.col:'#d82800'}
// the swimmer before beast mode: two stroke frames that take turns (VIEW-46)
let CAP='';   // the cap color, worked out once per Home render (roster() reads storage)
const pxSwimmer=cls=>{const c=CAP||capCol();return`<span class="px-swimmer${cls?' '+cls:''}">${px('swim1','f1',c)}${px('swim2','f2',c)}</span>`};
// HOME-32: arcade's tag; far behind with no new best this season shows no tag
function arcTag(o){if(o.x.k==='goat')return['goat','GOAT!'];if(o.x.k==='beast')return['beast','BEAST MODE'];return seasonPBs(o.a)?['power','POWER UP']:null}
// VIEW-45–47: one pool lane. The hero moves up the lane as the gap closes; in beast mode the beast lunges at a dodging shark,
// which sweats inside a third of the beast %. A GOAT rests over the flipped shark; a new GOAT plays the K.O. once (GOAT-09).
function arcLane(o,opt={}){const k=o.x.k,p=pctFor(o.ev),t=arcTag(o),fresh=opt.fresh;
  const gap=k==='goat'?'MADE IT':k==='none'?'NO SHARK YET':`${gapS(o.x.gap)} TO GO <small class="al-pct">${pctTxt(o.x.pct)}</small>`;   // none: no cut for this age group
  const near=k==='goat'?1:k==='none'?0:Math.max(0,Math.min(1,1-o.x.pct/12));   // 12% behind or more starts at the wall
  const hero=k==='goat'?px('goat','al-hero'):k==='beast'?px(beastFor(o.ev),'al-hero al-beast'):pxSwimmer('al-hero');
  const shark=k==='goat'?px('shark','al-shark al-ko'):k==='none'?'':px(k==='beast'&&o.x.pct<=p/3?'sweat':'shark','al-shark');
  const heroAt=k==='goat'?66:Math.round(4+near*44),pool=`<span class="al-pool${k==='beast'?' al-fx':''}${fresh?' al-new':''}" style="--hx:${heroAt}%">${k==='goat'?'<i class="al-kotxt">K.O.</i>':''}${shark}${hero}${fresh?'<i class="al-conf" aria-hidden="true"></i><b class="al-goat">GOAT!</b>':''}</span>`;
  const top=`<span class="al-top"><b class="al-ev">${esc(o.ev)}</b>${t?`<i class="pl-chip pc-${t[0]}">${t[1]}</i>`:''}<b class="al-gap">${gap}</b></span>`;
  return opt.big?`<div class="al al-big al-${k}">${top}${pool}</div>`:`<li><a class="al al-${k}" data-ev="${esc(o.ev)}" href="${evHash(o.ev)}">${top}${pool}</a></li>`}
// arcade Home's lanes, in event order (HOME-30); a new GOAT plays once on this device (GOAT-09) and is then remembered
function arcLanes(list){goatNotice(list);const fresh=new Set(NEWGOATS.map(o=>o.ev));CAP=capCol();
  const html=`<ul class="al-list">${list.map(o=>arcLane(o,{fresh:fresh.has(o.ev)})).join('')}</ul>`;
  CAP='';if(fresh.size)goatsDone();return html}
// the score row under the lanes
function arcScore(list){const n=k=>list.filter(o=>o.x.k===k).length,pw=list.filter(o=>o.x.k==='shark'&&seasonPBs(o.a)).length;
  return`<p class="al-score"><span><b>${n('goat')}</b> GOAT${n('goat')===1?'':'S'}</span><span><b>${n('beast')}</b> BEAST MODE</span><span><b>${pw}</b> POWER UP</span></p>`}

// ----- the event page in arcade: a big lane and HIGH SCORES (GOAL-22, VIEW-49) -----
function arcEvent(ev,a,b,x){$('e-plm').innerHTML=x.t?arcLane({ev,a,b,x},{big:true}):''}
// HIGH SCORES: the swims fastest first, numbered; times with no result (DQ, no time) at the end
function arcScores(list,best){const ok=list.filter(r=>r.s!=null).sort((p,q)=>p.s-q.s),rest=list.filter(r=>r.s==null);
  return ok.concat(rest).map((r,i)=>`<button type="button" class="race" data-id="${r.id}"><span class="hs-n">${r.s!=null?i+1:'–'}</span><span class="ev">${esc(r.meet)}<span class="nt">${esc(r.date)}${r.note?' · '+esc(r.note):''}</span></span>${r===best?'<span class="tag">HI</span>':''}<span class="tm">${esc(r.time)}</span></button>`).join('')}

let RESNEXT=null;   // STAGE CLEAR's NEXT SHARK button: {ev,key}
// ----- NEW RECORD! and STAGE CLEAR (VIEW-48, GOAT-09): the results screen in arcade -----
function arcResults(ids){const rows=D(),set=new Set(ids),added=rows.filter(r=>set.has(r.id));if(!added.length)return;
  const seen=goatsSeen(),evs=[...new Set(added.map(r=>r.event))].sort((p,q)=>evRank(p)-evRank(q));
  const st=evs.map(ev=>{const a=good(rows,ev),b=bestOf(a);return{ev,a,b,x:b&&!isRelay(ev)?statusOf(ev,b):{k:'none'},mine:b&&set.has(b.id)}});
  const goats=st.filter(o=>o.mine&&o.x.k==='goat'&&o.x.t&&seen[o.ev]!==o.x.t.s),pbs=added.filter(r=>!r.relay&&r.s!=null&&swimTags(r,rows).some(t=>t[0]==='pb'));
  const res=$('res');res.classList.add('plain','arc');res.classList.toggle('arc-clear',!!goats.length);
  const meets=[...new Set(added.map(r=>r.meet))];$('res-k').textContent=meets.length===1?`${meets[0]} · ${added[0].date}`:'';
  $('res-h').textContent=goats.length?'STAGE CLEAR!':pbs.length?'NEW RECORD!':`${added.length} SWIM${added.length>1?'S':''} ADDED`;
  if(goats.length){const g=goats[0],n=nextShark(g.ev,g.b.s);
    $('res-drop').innerHTML=`<span class="sc-art">${px('shark','sc-ko')}${px('goat','sc-goat')}<i class="sc-kotxt">K.O.</i></span><span class="sc-tally"><span>YOUR TIME <b>${esc(fmt(g.b.s))}</b></span><span>THE SHARK <b>${esc(fmt(g.x.t.s))}</b></span><span>BEAT IT BY <b>${esc(gapS(Math.abs(g.x.gap)))}</b></span></span>`;
    $('res-goals').textContent=n?`NEXT SHARK: ${n.label} ►`:'PICK THE NEXT SHARK ►';$('res-goals').hidden=DEV.access==='view';
    RESNEXT={ev:g.ev,key:n?n.key:'time'}}
  else{$('res-drop').textContent=pbs.length?`${pbs.length} PR${pbs.length>1?'S':''}`:'';$('res-goals').hidden=true;RESNEXT=null}
  // each swim: its time, NEW PR, and under a PR the event's tag, meter and the next step (VIEW-48)
  const pw=st.filter(o=>o.mine&&o.x.k==='shark').map(o=>o.ev);
  $('res-list').innerHTML=added.map(r=>{const tags=r.relay||r.s==null?[]:swimTags(r,rows),pb=tags.some(t=>t[0]==='pb'),bk=beastFor(r.event);
    const hero=pb&&pw.includes(r.event)?`<span class="rs-pw">${px(bk,'rs-beast')}<b>${esc(AV[bk]?AV[bk].name.toUpperCase():'BEAST')} POWER UP!</b></span>`:'';
    return`<li class="rs${tags.length?' hit':''}"><span class="rs-ev">${esc(r.event)}</span><b class="rs-t">${esc(r.time)}</b>${tags.length?`<span class="rs-tags">${tags.map(([k,t])=>`<i class="pt pt-${k}">${esc(k==='pb'?'NEW PR':t)}</i>`).join('')}</span>`:''}${hero}${pb?resNext(r.event,rows):''}</li>`}).join('');
  const u=unsent();$('res-sync').hidden=!u;if(u)$('res-sync-t').textContent=unsentTxt(u)+' Send them so the devices match.';
  $('res-ok').textContent='DONE';$('res-more').hidden=DEV.access!=='full';if(goats.length){const s2=goatsSeen();s2[goats[0].ev]=goats[0].x.t.s;   // only the one STAGE CLEAR showed; the others play their K.O. on Home (GOAT-09)
    try{localStorage.setItem(GKEY,JSON.stringify(s2))}catch(x){}}
  res.showModal();$('res-h').focus()}

// PICK YOUR BEAST (GOAL-38): pixel sprites on the goal sheet's beast cards, shown in arcade only (arcade.css)
document.querySelectorAll('#gs .avcard').forEach(c=>c.insertAdjacentHTML('afterbegin',px(c.dataset.av,'avpx')));

// LEVEL SELECT (VIEW-49): Sectionals is the BOSS; a past meet is CLEAR with a star per PR swum there
// swims at a meet: same name, or dates that overlap the meet's (day 2, or a pasted name that differs), as meetDue() matches
function atMeet(m,rows){const d=pdate(m.date);return rows.filter(r=>r.d&&(r.meet===m.meet||d&&r.d.lo<=d.hi&&d.lo<=r.d.hi))}
function meetPRs(m,at){const rows=D();return(at||atMeet(m,rows)).filter(r=>r.s!=null&&!r.relay).filter(r=>!good(rows,r.event).some(o=>o.id!==r.id&&o.d.t<r.d.t&&o.s<=r.s)).length}
// CLEAR only once the swimmer has times there; an upcoming (or today's, not yet swum) meet that needs a cut is the BOSS
function arcMeetTag(m){const at=atMeet(m,D());if(!at.length)return isoOf(m.t)>=isoToday()&&meetCut(m)?' <i class="mt-tag mt-boss">BOSS</i>':'';   // MEETS-16: a meet that needs a cut
  const n=meetPRs(m,at);return` <i class="mt-tag mt-clear">CLEAR${n?` <b>${'★'.repeat(Math.min(n,5))}</b>`:''}</i>`}

// ----- HOW TO PLAY (ONB-26): How it works, screen 1. First run: after an arcade device's setup (Next → Get started → PRESS START → Home);
// Settings › How it works opens it in either mode (Done). PICK YOUR BEAST saves the swimmer's beast (CHASE-14). -----
// ONB-26: then Get started (#htp-p2): add a meet, pick a goal, add a time, each a button that closes the screen and goes there.
// A View only device stops after How to play; a new plain device opens straight on Get started (page 2, no Back).
let HTP_FIRST=false,HTP_GO='';
function htpOpen(first,page){const can=DEV.access!=='view';if(page===2&&!can)return;HTP_FIRST=!!first;HTP_GO='';
  const mine=myBeast()||(first?'bear':null),p=(S.profile&&S.profile.beastPct)||3;
  $('htp-pct').textContent=`Within ${p}% you go beast mode.`;
  document.querySelectorAll('#htp .htp-art').forEach(a=>{const k=a.dataset.px;a.innerHTML=k==='swim'?pxSwimmer():px(k==='beast'?(mine||'bear'):k)});
  $('htp-pick').hidden=!can;
  $('htp-beasts').innerHTML=BEASTS.map(k=>`<button type="button" role="radio" data-hb="${k}" aria-checked="${k===mine}">${px(k)}<b>${AV[k].name}</b></button>`).join('');
  htpLine(mine);const end=first?'Press start':'Done';$('htp-go').textContent=can?'Next ›':end;$('htp-end').textContent=end;
  if(first&&can&&page!==2&&!myBeast())setMyBeast('bear');   // the Grizzly until they pick (arcade's first run)
  htpSteps();const d=$('htp');if(!d.open)d.showModal();htpPage(page===2?2:1,page===2)}
const GS_IC={meet:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',goal:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',add:'<path d="M12 5v14M5 12h14"/>'};
function htpSteps(){const evs=new Set((S.rows||[]).map(r=>r.event)),done={meet:!!meetsSorted().length,goal:(S.goals||[]).some(g=>g.shark&&g.shark!=='def'),add:!!evs.size};
  const L=[['meet','Add a meet','Its name, date, and the cut it needs.'],['goal','Pick a goal','Tap an event, pick the shark and the meet.'],['add','Add a time','Type a swim, or paste the results page.']];
  $('htp-steps').innerHTML=L.map(([k,t,s],i)=>`<li><button type="button" data-gs="${k}"${done[k]?' class="done"':''}><span class="htp-art gs-ic"><i>${i+1}</i><svg viewBox="0 0 24 24" aria-hidden="true">${GS_IC[k]}</svg></span><span class="gs-t"><b>${t}</b>${s}</span><span class="gs-chev" aria-hidden="true">${done[k]?'✓':'›'}</span>${done[k]?'<span class="sr"> (done)</span>':''}</button></li>`).join('')}
function htpPage(n,alone){$('htp-p1').hidden=n!==1;$('htp-p2').hidden=n!==2;$('htp-back').hidden=$('htp-n').hidden=!!alone;$('htp-btns').classList.toggle('one',!!alone);
  $('htp').setAttribute('aria-labelledby',n===1?'htp-h':'htp-h2');$(n===1?'htp-h':'htp-h2').focus()}
// a step's button: close, then go there (Meets opens its Add meet form; Goals is Home)
function htpGo(k){if(k==='meet'){location.hash='meets';setTimeout(()=>{if($('mt-form').hidden)$('mt-open').click()},60)}else location.hash=k==='add'?'add':'home';window.scrollTo(0,0)}
$('htp-steps').addEventListener('click',e=>{const b=e.target.closest('[data-gs]');if(!b)return;HTP_GO=b.dataset.gs;$('htp').close()});
$('htp-back').addEventListener('click',()=>htpPage(1));$('htp-end').addEventListener('click',()=>$('htp').close());
function htpLine(k){$('htp-bline').textContent=k?`${AV[k].name}: ${AV[k].kind}. ${AV[k].tag}`:'Your beast shows up in every lane in beast mode.'}
$('htp-beasts').addEventListener('click',e=>{const b=e.target.closest('[data-hb]');if(!b||DEV.access==='view')return;const k=b.dataset.hb;
  $('htp-beasts').querySelectorAll('[data-hb]').forEach(x=>x.setAttribute('aria-checked',x===b));setMyBeast(k);htpLine(k);
  $('htp').querySelector('.htp-fx').innerHTML=px(k)});
$('htp-go').addEventListener('click',()=>{if(DEV.access!=='view')htpPage(2);else $('htp').close()});
$('htp').addEventListener('close',()=>{const g=HTP_GO,first=HTP_FIRST;HTP_GO='';HTP_FIRST=false;if(g)return htpGo(g);
  if(first)location.hash='home';else{const b=$('m-how');b&&b.focus({preventScroll:true})}});
$('m-how').addEventListener('click',()=>htpOpen(false));
