// ================= strengths, backup reminder, install =================
const STROKES=[['Free','Freestyle'],['Back','Backstroke'],['Breast','Breaststroke'],['Fly','Butterfly'],['IM','IM']];
function renderStrengths(rows,st,box=$('home-str')){const cut=T-365*DAY,p=P();
  const live=st.filter(o=>o.l.d.t>=cut),use=live.length?live:st,withT=use.filter(o=>o.x.t);
  const parts=[];
  // 1. closest to the shark
  const close=withT.slice().sort((a,b)=>a.x.pct-b.x.pct).slice(0,3);
  if(close.length)parts.push(`<div class="panel"><h3 class="sh">${W('Closest to the shark','Closest to the goal')}</h3>${close.map(o=>{const ahead=o.x.k==='goat';
    return`<a class="srow" href="${evHash(o.ev)}"><span class="sn">${esc(o.ev)}</span><span class="sv ${ahead?'good':''}">${ahead?`ahead by ${gapTxt(o.x.gap)}`:`${gapTxt(o.x.gap)} to go`}</span></a>`}).join('')}</div>`);
  // 2. best stroke
  const by=STROKES.map(([k,name])=>{const xs=withT.filter(o=>STROKE(o.ev)===k);return xs.length?{k,name,n:xs.length,avg:xs.reduce((s,o)=>s+o.x.pct,0)/xs.length}:null}).filter(Boolean).sort((a,b)=>a.avg-b.avg);
  if(by.length>1){const worst=Math.max(...by.map(b=>b.avg),1);
    parts.push(`<div class="panel"><h3 class="sh">${W('Your strongest stroke','Strongest stroke')}: ${esc(by[0].name)}</h3><p class="hint">On average, how far each stroke is from the ${W('shark','goal')}. Shorter is better.</p>${by.map((b,i)=>`<div class="sbar"><span class="sn">${esc(b.name)}</span><span class="track"><i style="width:${Math.max(3,Math.round(Math.max(0,b.avg)/worst*100))}%" class="${i===0?'top':''}"></i></span><span class="sv">${b.avg<=0?'ahead':b.avg.toFixed(1)+'%'}</span></div>`).join('')}</div>`)}
  // 3. most improved in the last year
  const imp=st.map(o=>{const before=bestOf(o.a.filter(r=>r.d.t<cut)),now=bestOf(o.a.filter(r=>r.d.t>=cut));
      if(before&&now&&now.s<before.s)return{ev:o.ev,drop:before.s-now.s,pct:(before.s-now.s)/before.s*100,from:before.s,to:now.s};
      const yr=o.a.filter(r=>r.d.t>=cut).sort((a,b)=>a.d.t-b.d.t);if(yr.length>1){const b=bestOf(yr);if(b.s<yr[0].s)return{ev:o.ev,drop:yr[0].s-b.s,pct:(yr[0].s-b.s)/yr[0].s*100,from:yr[0].s,to:b.s}}return null}).filter(Boolean).sort((a,b)=>b.pct-a.pct).slice(0,3);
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
  const recent=rows.filter(r=>r.s!=null&&r.d&&!r.relay&&r.d.t>=T-90*DAY).filter(r=>{const prior=bestOf(good(rows,r.event).filter(o=>o.d.t<r.d.t));return prior&&r.s<prior.s});
  if(recent.length)parts.push(`<div class="panel"><h3 class="sh">${recent.length} new best${recent.length>1?'s':''} in the last 90 days</h3><div class="lvls">${recent.sort((a,b)=>b.d.t-a.d.t).map(r=>`<span class="lv">${esc(r.event)} <b>${esc(r.time)}</b></span>`).join('')}</div></div>`);
  box.innerHTML=parts.join('')||'<p class="hint">Add a few more races to see strengths.</p>'}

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
