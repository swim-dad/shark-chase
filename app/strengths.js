// ================= strengths, backup reminder, install =================
const STROKES=[['Free','Freestyle'],['Back','Backstroke'],['Breast','Breaststroke'],['Fly','Butterfly'],['IM','IM']];
// strokes ranked by how far, on average, their events are from the shark (closest first)
const strokesBy=withT=>STROKES.map(([k,name])=>{const xs=withT.filter(o=>STROKE(o.ev)===k);return xs.length?{k,name,n:xs.length,avg:xs.reduce((s,o)=>s+o.x.pct,0)/xs.length}:null}).filter(Boolean).sort((a,b)=>a.avg-b.avg);
// biggest drops: last year's best vs the best before it, or the first swim of the year vs its best (top 3)
const mostImproved=(st,cut)=>st.map(o=>{const before=bestOf(o.a.filter(r=>r.d.t<cut)),now=bestOf(o.a.filter(r=>r.d.t>=cut));
    if(before&&now&&now.s<before.s)return{ev:o.ev,drop:before.s-now.s,pct:(before.s-now.s)/before.s*100,from:before.s,to:now.s};
    const yr=o.a.filter(r=>r.d.t>=cut).sort((a,b)=>a.d.t-b.d.t);if(yr.length>1){const b=bestOf(yr);if(b.s<yr[0].s)return{ev:o.ev,drop:yr[0].s-b.s,pct:(yr[0].s-b.s)/yr[0].s*100,from:yr[0].s,to:b.s}}return null}).filter(Boolean).sort((a,b)=>b.pct-a.pct).slice(0,3);
// swims since `from` that beat the swimmer's earlier best in that event
const newBests=(rows,from)=>rows.filter(r=>r.s!=null&&r.d&&!r.relay&&r.d.t>=from).filter(r=>{const prior=bestOf(good(rows,r.event).filter(o=>o.d.t<r.d.t));return prior&&r.s<prior.s});

// ----- scouting report (STR-01–06): who this swimmer is, read from the last 12 months of swims and goals -----
const SPRINT=ev=>/^(25|50|100) /.test(ev);
const STRW={Free:'freestyle',Back:'backstroke',Breast:'breaststroke',Fly:'butterfly',IM:'IM'};
const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
const numW=n=>n<NUMW.length?NUMW[n]:String(n),capW=x=>x[0].toUpperCase()+x.slice(1);
const avgPct=xs=>xs.length?xs.reduce((s,o)=>s+o.x.pct,0)/xs.length:null;
// sprint vs distance compares the two closest events of each (STR-02): a far-off 100 Fly shouldn't make a sprinter a distance swimmer
const best2=xs=>avgPct(xs.slice().sort((a,b)=>a.x.pct-b.x.pct).slice(0,2));
// 5 pips: ahead of the shark 5, within 2% 4, within 5% 3, within 10% 2, else 1; no swims 0 (STR-03)
const pipsFor=pct=>pct==null?0:pct<=0?5:pct<=2?4:pct<=5?3:pct<=10?2:1;
// "50 Free" + "100 Free" → "50 and 100 Free"; mixed strokes → "50 Free and 100 Back"
function evList(evs){const and=xs=>xs.length>1?xs.slice(0,-1).join(', ')+' and '+xs[xs.length-1]:xs[0];
  const tails=new Set(evs.map(e=>e.replace(/^\S+ /,'')));return tails.size===1&&evs.every(e=>/^\d+ /.test(e))?and(evs.map(e=>e.split(' ')[0]))+' '+[...tails][0]:and(evs)}
// meets in a row (newest first, last 90 days only) where at least one swim was a new best
function streak(rows){const sw=rows.filter(r=>r.s!=null&&r.d&&!r.relay&&r.d.t>=T-90*DAY),meets=[...new Set(sw.map(r=>r.d.t+'|'+r.meet))].sort((a,b)=>parseFloat(b)-parseFloat(a));let n=0;
  for(const m of meets){const t=parseFloat(m),hit=sw.some(r=>r.d.t+'|'+r.meet===m&&(()=>{const prior=bestOf(good(rows,r.event).filter(o=>o.d.t<t));return prior&&r.s<prior.s})());if(!hit)break;n++}return n}
function scout(rows,st,withT,by,imp,cut){const goats=withT.filter(o=>o.x.k==='goat').sort((a,b)=>a.x.pct-b.x.pct);
  const swims=rows.filter(r=>r.s!=null&&!r.relay).length,yrBests=newBests(rows,cut),champ=yrBests.filter(r=>/champ/i.test(r.type||'')).length,hot=streak(rows),recent=newBests(rows,T-90*DAY).length;
  const sp=withT.filter(o=>SPRINT(o.ev)),ds=withT.filter(o=>!SPRINT(o.ev)),spA=best2(sp),dsA=best2(ds);
  const engine=dsA!=null&&(spA==null||dsA<spA),top=by[0],sw=top?STRW[top.k]:'';
  const close=by.filter(b=>b.avg<=5).length,spec=by.length>1&&by[1].avg-top.avg>=8,allr=close>=4,climb=imp[0]&&imp[0].pct>=5;
  // the profile: the first that fits, in this order (STR-02)
  const k=swims<10?'rookie':goats.length>=2?'apex':climb?'climber':hot>=2?'hot':champ>=3&&champ*2>=yrBests.length?'bigmeet':spec?'spec':allr?'allr':engine?'engine':'rocket';
  const PROF={rookie:['The Rookie','Every race is a PR waiting to happen.'],
    apex:['Apex',`${capW(numW(goats.length))} sharks beaten. Top of the food chain now.`],
    climber:['The Climber','Dropping time like nobody\'s business.'],
    hot:['Hot Streak',`PRs at ${numW(hot)} meets in a row. Keep it rolling.`],
    bigmeet:['Big-Meet Swimmer','Saves the best for when it counts.'],
    spec:['The Specialist',`${top?top.name:''} is the weapon.`],
    allr:['The All-Rounder','Every stroke, every distance. IM is the playground.'],
    engine:['The Engine','Gets stronger every lap. The longer the race, the better.'],
    rocket:['The Rocket','Short races, big speed.']}[k];
  // the headline, to the swimmer: "You're a freestyle sprinter on a big climb." (STR-02, LOOK-06)
  const noun=allr?'all-rounder':spec?`${sw} specialist`:`${sw?sw+' ':''}${engine?'distance swimmer':'sprinter'}`;
  const what=k==='rookie'?'rookie':(goats.length>=2?'apex ':'')+noun,an=/^[aeiou]|^IM/i.test(what)?'an':'a';
  const tail=k==='rookie'?' just getting started':climb?' on a <em>big climb</em>':hot>=2?' on a <em>hot streak</em>':k==='bigmeet'?' who <em>saves the best for big meets</em>':'';
  // five stat bars (STR-03)
  const spG=sp.filter(o=>o.x.k==='goat').length,dsG=ds.filter(o=>o.x.k==='goat').length,mom=imp[0]?(imp[0].pct>=10?5:imp[0].pct>=5?4:imp[0].pct>=2?3:2):(swims?1:0);
  const stats=[['Sprint speed',pipsFor(spA),spG?`${spG} GOAT${spG>1?'s':''}`:spA==null?'no sprints':`${spA.toFixed(1)}% off`],
    ['Endurance',pipsFor(dsA),dsG?`${dsG} GOAT${dsG>1?'s':''}`:dsA==null?'no 200s yet':`${dsA.toFixed(1)}% off`],
    ['Momentum',mom,imp[0]?`${gapTxt(imp[0].drop)} faster`:'—'],
    ['Range',Math.min(5,close),`${close} stroke${close===1?'':'s'} close`],
    ['Hot streak',recent>=8?5:recent>=5?4:recent>=3?3:recent>=2?2:recent>=1?1:0,`${recent} PR${recent===1?'':'s'}, 90 days`]];
  // the report lines (STR-04)
  const lines=[];const hunt=withT.filter(o=>o.x.k!=='goat').sort((a,b)=>a.x.pct-b.x.pct)[0];
  if(goats.length)lines.push(['Superpower',evList(goats.slice(0,3).map(o=>o.ev)),goats.length>3?`And ${numW(goats.length-3)} more GOAT${goats.length>4?'s':''}.`:goats.length>1?'Ahead of the shark in every one.':`Beat the shark by ${gapTxt(goats[0].x.gap)}.`,goats.length===1?goats[0].ev:null]);
  else if(top)lines.push(['Superpower',top.name,`${Math.max(0,top.avg).toFixed(1)}% off the shark on average. Your best stroke.`,null]);
  const listed=new Set(goats.slice(0,3).map(o=>o.ev)),sec=top&&by.length>1&&withT.filter(o=>STROKE(o.ev)!==top.k&&!listed.has(o.ev)).sort((a,b)=>a.x.pct-b.x.pct)[0];
  if(sec)lines.push(['Secret weapon',sec.ev,sec.x.k==='goat'?`Ahead of the shark by ${gapTxt(sec.x.gap)}.`:`Only ${sec.x.pct.toFixed(1)}% off the shark.`,sec.ev]);
  if(imp[0])lines.push(['Biggest climb',`${imp[0].ev} · ${gapTxt(imp[0].drop)} faster`,`${fmt(imp[0].from)} → ${fmt(imp[0].to)} this year`,imp[0].ev]);
  const low=by.length>1&&by[by.length-1];if(low&&low.avg>0)lines.push(['Next frontier',low.name,`${Math.round(low.avg)}% off the shark. The most time to drop.`,null]);
  if(hunt){const x=hunt.x,b=BNAME(hunt.ev),nv=nerves(hunt.ev,x);
    lines.push(['Shark to hunt',`${hunt.ev} · ${gapTxt(x.gap)} to go`,x.k==='beast'?`Already in ${b} mode.${nv===3?' You\'re on its tail.':nv===2?' It\'s sweating.':''}`:`${gapTxt(toBeast(hunt.ev,x))} more for ${b} mode.`,hunt.ev])}
  // the beast this profile swims like (STR-05): speed → Grizzly (free) or Honey; distance → Orca, or Turtle for 400s and up
  const lead=(allr?withT:engine?ds:sp).slice().sort((a,b)=>a.x.pct-b.x.pct)[0];
  const fit=engine||(allr&&lead&&!SPRINT(lead.ev))?(lead&&/^(400|500|800|1000|1500|1650) /.test(lead.ev)?'turtle':'orca'):top&&top.k!=='Free'?'badger':'bear';
  return{k,title:PROF[0],tag:PROF[1],head:`You're ${an} <em>${what}</em>${tail}.`,stats,lines,fit,top,low,imp:imp[0],goats:goats.length,engine}}
function scoutHtml(c){const a=AV[c.fit];
  return`<section class="scout" aria-label="Scouting report"><p class="sc-kind">Scouting report · ${esc(c.title)}</p><h3 class="sc-h">${c.head}</h3><p class="sc-tag">${esc(c.tag)}</p>
    <div class="sc-stats">${c.stats.map(([l,n,note])=>`<div class="sc-stat"><span>${l}</span><span class="pips" role="img" aria-label="${n} of 5">${[1,2,3,4,5].map(i=>`<i${i<=n?' class="on"':''}></i>`).join('')}</span><small>${esc(note)}</small></div>`).join('')}</div>
    <div class="sc-rep">${c.lines.map(([k,b,t,ev])=>{const inner=`<span class="sc-k">${k}</span><span class="sc-v"><b>${esc(b)}</b><span>${esc(t)}</span></span>`;return ev?`<a class="sc-row" href="${evHash(ev)}">${inner}</a>`:`<div class="sc-row">${inner}</div>`}).join('')}</div>
    <p class="sc-foot"><img src="${ART[c.fit+'_face']}" alt="">Swims like ${c.fit==='badger'?'Honey':(/^[AEIOU]/.test(a.name)?'an ':'a ')+a.name}: ${esc(a.kind.replace(/^The /,'the '))}.</p></section>`}
// grown-up view: the same facts in plain words, no profile names, sharks or beasts (the old grown-up Strengths; plain Home has no Strengths since HOME-29, so this is unused until the cleanup PR)
function scoutPar(c){const r=[];if(c.top)r.push(['Strongest',`${STRW[c.top.k]} ${c.engine?'distance races':'sprints'}${c.goats?` (${c.goats} goal${c.goats>1?'s':''} made)`:''}`]);
  if(c.imp)r.push(['Most improved',`${c.imp.ev}, ${gapTxt(c.imp.drop)} faster this year`]);if(c.low&&c.low.avg>0)r.push(['Room to grow',`${STRW[c.low.k]}, ${Math.round(c.low.avg)}% off the goal`]);
  return r.length?`<div class="panel sc-par"><h3 class="sh">At a glance</h3>${r.map(([k,v])=>`<p><b>${k}:</b> ${esc(v)}</p>`).join('')}</div>`:''}
let STRMORE=false;   // "All the numbers" stays open across redraws (STR-01)

function renderStrengths(rows,st,box=$('home-str')){const cut=T-365*DAY,p=P();
  const live=st.filter(o=>o.l.d.t>=cut),use=live.length?live:st,withT=use.filter(o=>o.x.t);
  const by=strokesBy(withT),imp=mostImproved(st,cut),parts=[];
  // 1. closest to the shark
  const close=withT.slice().sort((a,b)=>a.x.pct-b.x.pct).slice(0,3);
  if(close.length)parts.push(`<div class="panel"><h3 class="sh">${W('Closest to the shark','Closest to the goal')}</h3>${close.map(o=>{const ahead=o.x.k==='goat';
    return`<a class="srow" href="${evHash(o.ev)}"><span class="sn">${esc(o.ev)}</span><span class="sv ${ahead?'good':''}">${ahead?`ahead by ${gapTxt(o.x.gap)}`:`${gapTxt(o.x.gap)} to go`}</span></a>`}).join('')}</div>`);
  // 2. best stroke
  if(by.length>1){const worst=Math.max(...by.map(b=>b.avg),1);
    parts.push(`<div class="panel"><h3 class="sh">${W('Your strongest stroke','Strongest stroke')}: ${esc(by[0].name)}</h3><p class="hint">On average, how far each stroke is from the ${W('shark','goal')}. Shorter is better.</p>${by.map((b,i)=>`<div class="sbar"><span class="sn">${esc(b.name)}</span><span class="track"><i style="width:${Math.max(3,Math.round(Math.max(0,b.avg)/worst*100))}%" class="${i===0?'top':''}"></i></span><span class="sv">${b.avg<=0?'ahead':b.avg.toFixed(1)+'%'}</span></div>`).join('')}</div>`)}
  // 3. most improved in the last year
  if(imp.length)parts.push(`<div class="panel"><h3 class="sh">Most improved this year</h3>${imp.map(m=>`<a class="srow" href="${evHash(m.ev)}"><span class="sn">${esc(m.ev)}<small>${fmt(m.from)} → ${fmt(m.to)}</small></span><span class="sv good">${gapTxt(m.drop)} faster</span></a>`).join('')}</div>`);
  // 4. next USA level that's closest
  const nexts=use.map(o=>{const have=levelOf(o.ev,o.b.s),i=have?LEVELS.indexOf(have)+1:0;if(i>=LEVELS.length)return null;const u=usaCut(p.sex,agNow(),o.ev,LEVELS[i]);if(!u)return null;const g=o.b.s-secs(u);return{ev:o.ev,lv:LEVELS[i],have,g,pct:g/secs(u)*100}}).filter(Boolean).sort((a,b)=>a.pct-b.pct).slice(0,3);
  const earned=use.map(o=>({ev:o.ev,lv:levelOf(o.ev,o.b.s)})).filter(x=>x.lv);
  parts.push(`<div class="panel"><h3 class="sh">USA levels</h3>${earned.length?`<div class="lvls">${earned.map(x=>`<span class="lv">${esc(x.ev)} <b>${esc(x.lv)}</b></span>`).join('')}</div>`:`<p class="hint">No USA ${esc(agNow())} levels yet. They're coming.</p>`}
    ${nexts.length?`<p class="hint" style="margin-top:12px">Next level up, closest first:</p>${nexts.map(n=>`<a class="srow" href="${evHash(n.ev)}"><span class="sn">${esc(n.ev)} → <b>${esc(n.lv)}</b></span><span class="sv">${gapTxt(n.g)} away</span></a>`).join('')}`:''}</div>`);
  // 4b. New York high school cuts
  if(p.state==='ny'){const rowsHS=use.map(o=>{const se=sectCut(o.ev).t,sc=stateCut(o.ev).t;return se||sc?{ev:o.ev,s:o.b.s,se,sc}:null}).filter(Boolean);
    if(rowsHS.length){const made=rowsHS.filter(r=>r.se&&r.s<=secs(r.se)).length;
      parts.push(`<div class="panel"><h3 class="sh">${NYSECT[p.sex]?`Sectionals: ${made} of ${rowsHS.filter(r=>r.se).length} events made`:'New York state cuts'}</h3>${rowsHS.map(r=>{const tgt=r.se&&r.s>secs(r.se)?['Sectionals',r.se]:['States',r.sc];const g=r.s-secs(tgt[1]);
        return`<a class="srow" href="${evHash(r.ev)}"><span class="sn">${esc(r.ev)}<small>${r.se&&r.s<=secs(r.se)?'Sectionals ✓ · ':''}next: ${tgt[0]} ${esc(tgt[1])}</small></span><span class="sv ${g<=0?'good':''}">${g<=0?'made it':gapTxt(g)+' to go'}</span></a>`}).join('')}</div>`)}}
  // 5. recent bests
  const recent=newBests(rows,T-90*DAY);
  if(recent.length)parts.push(`<div class="panel"><h3 class="sh">${recent.length} PR${recent.length>1?'s':''} in the last 90 days</h3><div class="lvls">${recent.sort((a,b)=>b.d.t-a.d.t).map(r=>`<span class="lv">${esc(r.event)} <b>${esc(r.time)}</b></span>`).join('')}</div></div>`);
  if(!parts.length){box.innerHTML='<p class="hint">Add a few more races to see strengths.</p>';return}
  if(!withT.length){box.innerHTML=parts.join('');return}
  const c=scout(rows,st,withT,by,imp,cut);
  // grown-up view: the plain summary, then the numbers open; swimmer view: the report, then the numbers folded (STR-01; the plain half is unused since HOME-29)
  if(PAR()){box.innerHTML=scoutPar(c)+parts.join('');return}
  box.innerHTML=scoutHtml(c)+`<details class="str-more"${STRMORE?' open':''}><summary>All the numbers</summary>${parts.join('')}</details>`;
  box.querySelector('.str-more').addEventListener('toggle',e=>{STRMORE=e.target.open})}

function backupNotice(){const n=S.rows.length,days=S.lastBackup?Math.floor((Date.now()-Date.parse(S.lastBackup))/DAY):null,snz=S.backupSnooze&&Date.parse(S.backupSnooze)>Date.now();
  const due=n>=5&&!snz&&(days==null||(days>=30&&(S.dirty||0)>0)||(S.dirty||0)>=25);
  $('home-bk').hidden=!due;if(!due)return;
  $('home-bk-t').innerHTML=days==null?`<b>Save a backup?</b> Everything lives only on this ${/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'device'}. A backup file keeps ${n} races safe and moves them to a new device.`:`<b>Time for a backup.</b> ${S.dirty} change${S.dirty>1?'s':''} since the last one on ${MN[new Date(S.lastBackup).getMonth()]} ${new Date(S.lastBackup).getDate()}.`}
$('home-bk-save').addEventListener('click',()=>$('m-export').click());
$('home-bk-later').addEventListener('click',()=>{S.backupSnooze=new Date(Date.now()+7*DAY).toISOString();persist();$('home-bk').hidden=true});

// ----- install -----
let DEFERRED=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installUI(){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('m-install').hidden=standalone()||!/^https?:/.test(location.protocol);$('m-inst-ios').hidden=!ios;$('m-inst-and').hidden=ios;$('m-inst-btn').hidden=!DEFERRED}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFERRED=e;if(TAB==='more'&&!$('main').hidden)installUI()});
$('m-inst-btn').addEventListener('click',async()=>{if(!DEFERRED)return;DEFERRED.prompt();await DEFERRED.userChoice;DEFERRED=null;installUI()});
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
