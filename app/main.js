// ================= main app: home, add races, races list, more =================
const ORDER=['50 Free','100 Free','200 Free','500 Free','1000 Free','1650 Free','50 Back','100 Back','200 Back','50 Breast','100 Breast','200 Breast','50 Fly','100 Fly','200 Fly','100 IM','200 IM','400 IM'];
const RELAYS=['200 FR-R (Split)','200 FR-R (Anchor)','200 MED-R (Back)','200 MED-R (Breast)','200 MED-R (Fly)','200 MED-R (Free)','200 MED-R (Anchor)','400 FR-R (Split)','400 FR-R (Anchor)','100 FR-R (Split)','100 FR-R (Anchor)','100 MED-R (Back)','100 MED-R (Breast)','100 MED-R (Fly)','100 MED-R (Free)','100 MED-R (Anchor)','400 MED-R (Back)','400 MED-R (Breast)','400 MED-R (Fly)','400 MED-R (Free)'];
const VIEWS=['home','add','races','meets','more','event','goals','sync','news','team'],DAY=864e5,MON=Object.fromEntries(MN.map((m,i)=>[m,i]));
const secs=t=>{const m=String(t??'').trim().match(/^(?:(\d+):)?(\d{1,2}\.\d{2})$/);return m?(m[1]?+m[1]*60:0)+ +m[2]:null};
const fmt=s=>{if(s==null)return'—';s=Math.round(s*100)/100;const m=Math.floor(s/60),r=(s-m*60).toFixed(2);return m?m+':'+r.padStart(5,'0'):r};
const gapTxt=s=>(Math.round(Math.abs(s)*100)/100).toFixed(2)+'s';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// MORE-04 / SETUP-07 / LOOK-10: the full disclaimer, written once, shown in More → About and setup's "Read more"
const ABOUT=`<p>Built by a swim dad, not a swim coach, with help from Claude, an AI. It's for setting goals and tracking progress.</p>
<ul class="about-list"><li><b>Not coaching.</b> Goals, focus tips and Big goal timelines are estimates. Your coach knows your swimming best.</li>
<li><b>Not medical advice.</b> Ask a doctor about health, injuries or diet.</li>
<li><b>Check official cuts.</b> Cut times were copied by hand and can be wrong or out of date.</li>
<li><b>Not official.</b> Not connected to USA Swimming, NYSPHSAA or any team.</li></ul>`;
document.querySelectorAll('.about-note').forEach(e=>e.innerHTML=ABOUT);
const uid=()=>'r'+Math.random().toString(36).slice(2,9);
const cap=x=>x[0].toUpperCase()+x.slice(1,3).toLowerCase();
const isoToday=()=>`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
function pdate(d){d=String(d||'').trim();let m;
  if(m=d.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/)){const t=Date.UTC(+m[3],MON[m[1]],+m[2]);return{t,lo:t,hi:t}}
  if(m=d.match(/^([A-Z][a-z]{2}) (\d{1,2})\s*[–-]\s*([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/)){const lo=Date.UTC(+m[5],MON[m[1]],+m[2]);return{t:lo,lo,hi:Date.UTC(+m[5],MON[m[3]],+m[4])}}
  if(m=d.match(/^([A-Z][a-z]{2}) (\d{1,2})\s*[–-]\s*(\d{1,2}), (\d{4})$/)){const lo=Date.UTC(+m[4],MON[m[1]],+m[2]);return{t:lo,lo,hi:Date.UTC(+m[4],MON[m[1]],+m[3])}}
  if(m=d.match(/^([A-Z][a-z]{2}) (\d{4})$/)){const lo=Date.UTC(+m[2],MON[m[1]],1);return{t:lo+14*DAY,lo,hi:Date.UTC(+m[2],MON[m[1]]+1,0)}}
  return null}
function normDate(s){s=String(s||'').trim();if(!s)return'';let m;
  if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return`${MN[+m[2]-1]} ${+m[3]}, ${m[1]}`;
  if(m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)){const y=m[3].length==2?'20'+m[3]:m[3];return`${MN[+m[1]-1]} ${+m[2]}, ${y}`}
  if(m=s.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2})\s*[–-]\s*([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/))return`${cap(m[1])} ${+m[2]}–${cap(m[3])} ${+m[4]}, ${m[5]}`;
  if(m=s.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2})\s*[–-]\s*(\d{1,2}),? (\d{4})$/))return`${cap(m[1])} ${+m[2]}–${+m[3]}, ${m[4]}`;
  if(m=s.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/))return`${cap(m[1])} ${+m[2]}, ${m[3]}`;
  if(m=s.match(/^([A-Za-z]{3})[a-z]* (\d{4})$/))return`${cap(m[1])} ${m[2]}`;return s}
const txtToIso=t=>{const d=pdate(t);return d?new Date(d.lo).toISOString().slice(0,10):''};
const shortDate=t=>{const d=new Date(t);return`${MN[d.getUTCMonth()]} ${d.getUTCDate()}`};
function normEvent(s){s=String(s||'').trim();if(ORDER.includes(s)||RELAYS.includes(s))return s;
  const rel=/relay|-R\b/i.test(s);const d=(s.match(/\b(25|50|100|200|400|500|1000|1650)\b/)||[])[1];
  const st=/medley|\bIM\b/i.test(s)&&!rel?'IM':/free|\bFR\b/i.test(s)?'Free':/back|\bBK\b/i.test(s)?'Back':/breast|\bBR\b/i.test(s)?'Breast':/fly|butter|\bFL\b/i.test(s)?'Fly':'';
  if(rel){const med=/medley|MED/i.test(s);const leg=/anchor/i.test(s)?'Anchor':'Split';return med?`${d||200} MED-R (${st&&st!=='IM'?st:'Breast'})`:`${d||200} FR-R (${leg})`}
  return d&&st?`${d} ${st}`:s}
const raceTime=v=>{const u=String(v||'').trim().toUpperCase();if(/^(DQ|NS|DNF|SCR)$/.test(u))return{ok:true,t:u};const n=normTime(v);return n.t?n:{ok:false,t:''}};
const isRelay=e=>RELAYS.includes(e)||/^\d+ (FR|MED)-R \((Split|Anchor|Back|Breast|Fly|Free)\)$/.test(e);
const isEvent=e=>ORDER.includes(e)||isRelay(e);

// ----- state -----
let S=null,TAB='home',RECENT=[],PENDING=null,EDIT=null,PREV=[];
const P=()=>S.profile;
function persist(){if(!save(S))toast('This browser blocked saving. Turn off private browsing, then try again.')}
function commit(fn,msg,undoable){const snap=JSON.stringify({rows:S.rows,goals:S.goals||[],schedule:S.schedule||[],dismissed:S.dismissed||[]}),before=snapCols();
  fn();stamp(before);S.dirty=(S.dirty||0)+1;persist();renderAll();
  toast(msg,undoable?()=>{const b2=snapCols();Object.assign(S,JSON.parse(snap));stamp(b2);persist();renderAll();toast('Undone')}:null)}
let tt;function toast(m,undo){$('t-msg').textContent=m;$('t-undo').hidden=!undo;$('t-undo').onclick=()=>{$('toast').hidden=true;undo&&undo()};$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,undo?6500:3500)}
const D=()=>S.rows.map(r=>({...r,d:pdate(r.date),s:secs(r.time),relay:isRelay(r.event)}));
const good=(rows,ev)=>rows.filter(r=>r.event===ev&&r.s!=null&&r.d);
const bestOf=a=>a.length?a.reduce((m,r)=>r.s<m.s||(r.s===m.s&&r.d.t<m.d.t)?r:m):null;
const latestOf=a=>a.length?a.reduce((m,r)=>r.d.t>=m.d.t?r:m):null;
const ageNow=()=>ageAt(P().birth,T),agNow=()=>agFor(ageNow());
function sectCut(ev){const p=P();return p.state==='ny'&&NYSECT[p.sex]?{t:NYSECT[p.sex][ev],label:'NY Sectionals'}:{}}
function stateCut(ev){const p=P();if(p.state==='ny')return{t:NYSPHSAA[p.sex]?.[ev],label:'NY state cut'};if(p.state==='custom'&&p.customCuts)return{t:p.customCuts.cuts[ev],label:p.customCuts.label};return{}}
// a shark is a time standard (USA level, Sectionals, state, a set you added) or your own time
function sharkTime(ev,key,ag=agNow()){const p=P();
  if(LEVELS.includes(key)){const u=usaCut(p.sex,ag,ev,key);return u?{s:secs(u),t:u,label:`USA ${key}`}:null}
  if(key==='sect'){const c=sectCut(ev);return c.t?{s:secs(c.t),t:c.t,label:'NY Sectionals'}:null}
  if(key==='state'){const c=stateCut(ev);return c.t?{s:secs(c.t),t:c.t,label:c.label}:null}
  if(/^c:/.test(key||'')){const c=csFind(p.sharks,key);return c&&c.cuts[ev]?{s:secs(c.cuts[ev]),t:c.cuts[ev],label:c.label}:null}
  return null}
function sharkOpts(ev){const o=[];LEVELS.forEach(l=>{const x=sharkTime(ev,l);if(x)o.push({key:l,...x})});
  ['sect','state'].forEach(k=>{const x=sharkTime(ev,k);if(x)o.push({key:k,...x})});
  (P().sharks||[]).forEach(c=>{const x=sharkTime(ev,'c:'+c.id);if(x)o.push({key:'c:'+c.id,...x})});return o}
// goalOf: the event's goal record, if any. A record with shark 'def' only keeps a dream (GOAL-26) and beast settings:
// the event is still on the default shark. pickOf: a goal the family picked (GOAL-07: the shark is the goal).
const goalOf=ev=>(S&&S.goals||[]).find(g=>g.event===ev);
const pickOf=ev=>{const g=goalOf(ev);return g&&g.shark!=='def'?g:null};
const pctFor=ev=>+(goalOf(ev)?.beastPct)||+P().beastPct||3;
function target(ev,ag=agNow()){const p=P(),g=pickOf(ev);
  if(g){const x=g.shark&&g.shark!=='time'?sharkTime(ev,g.shark,ag):null;if(x)return{s:x.s,label:x.label};const s=secs(g.target);if(s)return{s,label:'Your own time'}}
  if(p.target==='state'){const c=stateCut(ev);if(c.t)return{s:secs(c.t),label:c.label}}
  if(p.target==='sect'){const c=sectCut(ev);if(c.t)return{s:secs(c.t),label:c.label}}
  const cs=customShark(p);if(cs&&cs.cuts[ev])return{s:secs(cs.cuts[ev]),label:cs.label};
  const lv=/^(state|sect)$|^c:/.test(p.target)?'B':p.target,u=usaCut(p.sex,ag,ev,lv);return u?{s:secs(u),label:`USA ${lv}`}:null}
// the default shark's key, the same fallback as target() (CHASE-05)
function defKey(ev){const p=P();if(p.target==='state'&&stateCut(ev).t)return'state';if(p.target==='sect'&&sectCut(ev).t)return'sect';
  const cs=customShark(p);if(cs&&cs.cuts[ev])return'c:'+cs.id;return/^(state|sect)$|^c:/.test(p.target)?'B':p.target}
// the event's shark now: {key,s,t,label,picked,g}; key 'time' = your own time. null when there's no time for it.
function sharkNow(ev){const g=pickOf(ev);
  if(g){const k=g.shark||'time',x=k!=='time'?sharkTime(ev,k):null;if(x)return{key:k,s:x.s,t:x.t,label:x.label,picked:true,g};
    const s=secs(g.target);if(s)return{key:'time',s,t:fmt(s),label:'Your own time',picked:true,g}}
  const k=defKey(ev),x=sharkTime(ev,k);return x?{key:k,s:x.s,t:x.t,label:x.label,picked:false,g:null}:null}
function levelOf(ev,s,ag=agNow()){let got='';LEVELS.forEach(l=>{const u=usaCut(P().sex,ag,ev,l);if(u&&s<=secs(u))got=l});return got}
function statusOf(ev,b){const t=target(ev);if(!t||!b)return{k:'none'};const gap=b.s-t.s,pct=gap/t.s*100;
  return{k:gap<=0?'goat':pct<=pctFor(ev)?'beast':'shark',gap,pct,t}}
const evsWith=rows=>{const h=new Set(rows.filter(r=>!r.relay&&r.s!=null&&r.d).map(r=>r.event));return ORDER.filter(e=>h.has(e)).concat([...h].filter(e=>!ORDER.includes(e)))};
const FIN='<svg class="fin" viewBox="0 0 60 40" aria-hidden="true"><path d="M2 24 C14 14 30 12 44 16 L52 6 L54 18 C57 19 59 21 59 24 C52 30 30 32 14 30 L4 36 L7 27 Z" fill="#5f768b" stroke="#0a1220" stroke-width="2.5" stroke-linejoin="round"/><circle cx="48" cy="22" r="2" fill="#0a1220"/></svg>';

// ----- home -----
function renderHome(){renderParHome()}   // HOME-29: plain and arcade share one Home; arcade draws pixel lanes (VIEW-45)

// ----- New GOAT! banner on Home: once per beaten shark, per phone (a faster shark beaten later counts again) -----
const GKEY='sharkchase.goats';let NEWGOATS=[];
const goatsSeen=()=>{try{return JSON.parse(localStorage.getItem(GKEY))||{}}catch(x){return{}}};
// new GOATs show as the first slide of the Home hero until opened (see heroAlerts)
function goatNotice(st){const seen=goatsSeen();NEWGOATS=st.filter(o=>o.x.k==='goat'&&seen[o.ev]!==o.x.t.s)}
function goatsDone(){const seen=goatsSeen();NEWGOATS.forEach(o=>seen[o.ev]=o.x.t.s);try{localStorage.setItem(GKEY,JSON.stringify(seen))}catch(x){}}

// GOAL-10: the event page's goal sheet can open on a given shark (the next one after a GOAT)
let NEXT=null; // {ev,key,set}: the shark the event page's sheet opens on (GOAL-10)
function nextShark(ev,s){return sharkOpts(ev).filter(o=>o.s<s-.004).sort((a,b)=>b.s-a.s)[0]||null}
// opens the event page with the "Make … your goal?" sheet on the next shark (GOAL-10)
function chase(ev,key){NEXT={ev,key:key||pickKey(ev)};if(location.hash===evHash(ev))renderEvent();else location.hash=evHash(ev)}

// ----- after adding times: what changed (new bests, sharks caught, beast mode), season drops, a burst for every new best -----
const seasonStart=(t=T)=>{const d=new Date(t),y=d.getUTCFullYear();return Date.UTC(d.getUTCMonth()>=8?y:y-1,8,1)};  // seasons start Sep 1
function snapBests(rows=D()){const m={};evsWith(rows).forEach(ev=>{const b=bestOf(good(rows,ev)),x=statusOf(ev,b);m[ev]={b,k:x.k,x}});return m}
{const ab=document.querySelector('.appbar'),abh=()=>document.documentElement.style.setProperty('--abh',ab.offsetHeight+'px');new ResizeObserver(abh).observe(ab);addEventListener('resize',abh)}
function seasonPBs(a){const ss=seasonStart();let n=0;a.slice().sort((p,q)=>p.d.t-q.d.t).forEach((r,i,s)=>{if(r.d.t<ss)return;const prior=bestOf(s.slice(0,i));if(prior&&r.s<prior.s-.004)n++});return n}
function burst(box){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const el=box||document.body,b=document.createElement('div');b.className='burst'+(box?' in':'');b.setAttribute('aria-hidden','true');
  const C=['#ffd166','#ff5d8f','#4cc9f0','#7bd389','#b388ff','#ff9f1c'];
  b.innerHTML=Array.from({length:18},(_,i)=>{const a=(i/18)*Math.PI*2+Math.random()*.3,r=70+Math.random()*70;return`<i style="--x:${Math.round(Math.cos(a)*r)}px;--y:${Math.round(Math.sin(a)*r-40)}px;--r:${Math.round(Math.random()*540)}deg;background:${C[i%6]}"></i>`}).join('');
  el.append(b);setTimeout(()=>b.remove(),1400)}
function showResults(ids,before){if(!ids.length)return;$('res').classList.remove('arc','arc-clear','made');$('res-ok').textContent='Done';$('res-more').hidden=true;RESNEXT=null;if(PAR())return parResults(ids);return arcResults(ids)}   // VIEW-48
$('res-ok').addEventListener('click',()=>$('res').close());
$('res-goals').addEventListener('click',()=>{$('res').close();if(RESNEXT){const n=RESNEXT;RESNEXT=null;chase(n.ev,n.key)}else openSeason()});   // STAGE CLEAR: NEXT SHARK (GOAT-09)
$('res-more').addEventListener('click',()=>{$('res').close();location.hash='add'});   // VIEW-48: ADD ANOTHER
$('res-sync-go').addEventListener('click',()=>{$('res').close();sendTo(x=>x.swims&&live(x.p))});   // SYNC-31: asks how
// one-race mode: everything added since opening Add counts as one batch for the results screen
let BATCH=null;

// ----- Home: "How did the meet go?" for a scheduled meet in the last week with no times yet -----
function meetDue(){if(DEV.access!=='full')return null;const dis=new Set(S.dismissed||[]),rows=D();
  return meetsSorted().filter(m=>m.t<=T&&m.t>=T-2*DAY&&!dis.has('meet:'+m.id)).reverse().find(m=>{const d=pdate(m.date);return d&&!rows.some(r=>r.d&&r.d.lo<=d.hi&&d.lo<=r.d.hi)})||null}
const isoOf=t=>new Date(t).toISOString().slice(0,10);
// ADD-09: + Add time from an event page fills in that event, and today's meet when one is on the schedule; both can be changed
function addFrom(ev){if([...$('a-ev').options].some(o=>o.value===ev))$('a-ev').value=ev;const m=meetsSorted().find(m=>isoOf(m.t)===isoToday());if(m)useMeet(m)}
function useMeet(m){$('a-date').value=isoOf(m.t);$('a-meet').value=m.meet;$('b-date').value=isoOf(m.t);$('b-meet').value=m.meet;$('e-a-meet').textContent=''}
// Home's "How did the meet go?" notice: Not this one hides it for good (HOME-35)
function meetHide(m){const id='meet:'+m.id;commit(()=>{S.dismissed=[...(S.dismissed||[]),id]},'Hidden. You can still add times from the Add tab.',true)}

// ----- Add form: one-tap meets (scheduled ones from the last 10 days and the next 2) and usual events -----
function meetChips(){const list=meetsSorted().filter(m=>m.t>=T-10*DAY&&m.t<=T+2*DAY).reverse().slice(0,4);
  [['a',$('a-meet').value],['b',$('b-meet').value]].forEach(([k,cur])=>{$(k+'-meetsbox').hidden=!list.length;
    $(k+'-meets').innerHTML=list.map(m=>`<button type="button" class="chip" data-id="${esc(m.id)}" aria-pressed="${cur===m.meet}">${esc(m.meet)} · ${esc(shortDate(m.t))}</button>`).join('')})}
['a-meets','b-meets'].forEach(id=>$(id).addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const m=meetsSorted().find(x=>x.id===b.dataset.id);if(m){useMeet(m);meetChips();if(id==='a-meets')$('a-time').focus()}}));
function evChips(){const rows=D().filter(r=>!r.relay&&r.d&&r.d.t>=T-400*DAY),n={};rows.forEach(r=>n[r.event]=(n[r.event]||0)+1);
  const top=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,6).sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b)),cur=$('a-ev').value;
  $('a-evs').innerHTML=top.map(e=>`<button type="button" class="chip" aria-pressed="${e===cur}">${esc(e)}</button>`).join('')}
$('a-evs').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$('a-ev').value=b.textContent;evChips();$('a-time').focus()});
$('a-ev').addEventListener('change',evChips);$('a-meet').addEventListener('input',meetChips);$('b-meet').addEventListener('input',meetChips);
function renderAdd(){renderRecent();meetChips();evChips()}

// ----- Goals: every goal in one list, and season goals for every event on one screen -----
function renderGoals(){$('h-goals').textContent=W('Your goals',`${poss(P().name)} goals`);const rows=D(),gs=(S.goals||[]).filter(g=>g.shark!=='def').sort((a,b)=>(ORDER.indexOf(a.event)+1||99)-(ORDER.indexOf(b.event)+1||99));
  $('g-list').innerHTML=gs.length?gs.map(g=>{const b=bestOf(good(rows,g.event)),q=goalProgress(g,b),t=target(g.event);
    return`<a class="goalrow${q.hit?' hit':''}" href="${evHash(g.event)}"><span class="gl-top"><b class="gl-ev">${esc(g.event)}</b><b class="gl-t">${esc(fmt(t?.s||secs(g.target)))}</b></span>
      <span class="gl-m">${esc(t?t.label:'Your own time')}${gBy(g)?` · by ${esc(byName(g))}`:' · no date'}</span><span class="gbar"><i style="width:${Math.round(q.prog*100)}%"></i></span>
      <span class="gl-s">${q.hit?W(`<b class="up">GOAT</b> · caught the ${esc(g.event)} shark`,'<b class="up">✓ Made it</b>'):`<b>${gapTxt(q.now-q.st)}</b> left to cut${q.days==null?'':` · ${q.days<0?'date passed':q.days===0?'today':`${q.days} day${q.days===1?'':'s'} left`}`}`}${b?` · PR ${esc(fmt(b.s))}`:''}</span></a>`}).join(''):
    `<div class="empty"><p><b>No goals yet.</b> ${W('Every event chases its default shark until you pick one.','Every event uses its default cut until you pick a goal.')} Set them all at once below, or one at a time on any event.</p></div>`;
  $('g-open').hidden=!$('g-season').hidden||!evsWith(rows).length;$('g-open').textContent=gs.length?'Set season goals for more events':W('Set your season goals','Set season goals')}
function champMeet(){const up=upcomingMeets().filter(m=>m.t>T+13*DAY&&m.t<T+200*DAY);return up.filter(m=>/champ|sectional|state|final|conference|league meet/i.test(m.meet)).pop()||up.filter(m=>m.t<T+120*DAY).pop()||null}
// GOAL-37: one goal meet or date for the season, starting on the first meet that needs a cut, else the championship meet; no "No date"
let GSMID='';
function openSeason(){location.hash='goals';$('g-season').hidden=false;$('g-season-h').textContent=W('Set your season goals',`Set ${poss(P().name)} season goals`);const opts=[],t0=Date.parse(isoToday()),cm=upcomingMeets().find(m=>m.t>T+13*DAY&&meetCut(m)&&(cutDeadline(m)||{t:0}).t>=t0)||champMeet();   // a cut meet whose deadline hasn't passed (GOAL-37)
  if(cm)opts.push([`${cm.meet} · ${shortDate(cm.t)}${meetCut(cm)?' · cut':''}`,isoOf(cm.t),cm.id]);
  upcomingMeets().filter(m=>m.t>T+13*DAY&&(!cm||m.id!==cm.id)).slice(0,2).forEach(m=>opts.push([`${m.meet} · ${shortDate(m.t)}${meetCut(m)?' · cut':''}`,isoOf(m.t),m.id]));
  [['8 weeks',56],['12 weeks',84]].forEach(([l,d])=>opts.push([l,isoOf(T+d*DAY),'']));
  const first=cm?opts[0]:null;$('g-by').value=first?first[1]:'';GSMID=first?first[2]:'';
  $('g-dates').innerHTML=opts.map(([l,v,id],i)=>`<button type="button" class="chip" data-v="${v}" data-mid="${esc(id)}" aria-pressed="${!!first&&i===0}">${esc(l)}</button>`).join('');
  const rows=D();$('g-rows').innerHTML=evsWith(rows).filter(ev=>latestOf(good(rows,ev)).d.t>=T-365*DAY).map(ev=>{const b=bestOf(good(rows,ev)),g=goalFor(ev),fast=sharkOpts(ev).filter(o=>o.s<b.s-.004).sort((a,c)=>c.s-a.s),n=fast[0];
    const has=g&&!goalProgress(g,b).hit;
    return`<div class="sgr${n?'':' none'}" data-ev="${esc(ev)}"><label class="sg-l"><input type="checkbox"${n&&!has?' checked':''}${n?'':' disabled'}><span><b>${esc(ev)}</b><small>PR ${esc(fmt(b.s))}${has?` · goal now ${esc(g.target)}`:''}</small></span></label>
      ${n?`<select aria-label="${W('Shark','Goal')} for ${esc(ev)}">${fast.map(o=>`<option value="${esc(o.key)}">${esc(o.label)} ${esc(o.t)} · cut ${gapTxt(b.s-o.s)}</option>`).join('')}</select>`:`<p class="hint">You've beaten every cut we have. Pick your own time on the event page.</p>`}</div>`}).join('');
  renderGoals();setTimeout(()=>{$('g-season').scrollIntoView({block:'start'});$('g-season-h').focus({preventScroll:true})},30)}
$('g-open').addEventListener('click',openSeason);
$('g-cancel').addEventListener('click',()=>{$('g-season').hidden=true;renderGoals()});
$('g-dates').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$('g-by').value=b.dataset.v;GSMID=b.dataset.mid||'';$('g-dates').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('g-by').addEventListener('change',()=>{GSMID='';$('g-dates').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',!x.dataset.mid&&x.dataset.v===$('g-by').value))});
$('g-save').addEventListener('click',()=>{const gm=GSMID&&allMeets().find(m=>m.id===GSMID),by=gm?isoOf(gm.t):$('g-by').value;
  if(!by){toast('Pick a goal meet or date.');return}if(!gm&&Date.parse(by)<=T){toast('Pick a goal date in the future.');return}   // GOAL-37
  const rows=D(),picks=[...$('g-rows').querySelectorAll('.sgr')].filter(r=>r.querySelector('input:checked')).map(r=>{const ev=r.dataset.ev,key=r.querySelector('select').value,need=gm&&swimsAt(gm,ev)&&meetNeeds(gm,ev);let o=sharkOpts(ev).find(x=>x.key===key);
    if(o&&need&&o.s>need.s+.004)o=sharkOpts(ev).find(x=>x.key===need.key)||o;return o&&{ev,o}}).filter(Boolean);   // slower than the meet's cut: the cut (GOAL-32)
  if(!picks.length){toast('Tick at least one event.');return}
  $('g-season').hidden=true;
  commit(()=>{S.goals=S.goals||[];picks.forEach(({ev,o})=>{const old=goalFor(ev),rec=goalOf(ev),br=beastRec(ev);S.goals=S.goals.filter(g=>g.event!==ev);
    S.goals.push({id:uid(),event:ev,shark:o.key,sharkLabel:o.label,target:o.t,by,...(gm&&swimsAt(gm,ev)?{mid:gm.id}:{}),start:fmt(bestOf(good(rows,ev)).s),focus:old?.focus||'',...br,beastPct:pctFor(ev),created:isoToday(),...(rec&&rec.dream?{dream:rec.dream}:{})})})},
    `Saved ${picks.length} goal${picks.length>1?'s':''}.${W(' Each one is a new shark to chase.','')}`,true);window.scrollTo(0,0)});

// joins names: "Mom and Dad", "A, B and C"
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
// ----- Favorites (profile.favs, synced): the star on an event page -----
const favs=()=>P().favs||[];
const isFav=ev=>favs().includes(ev);
function toggleFav(ev){const f=favs(),on=!f.includes(ev);S.profile.favs=on?[...f,ev]:f.filter(e=>e!==ev);S.profile.u=Date.now();persist();renderAll();
  toast(on?`${ev} is a favorite.`:`${ev} is no longer a favorite.`)}
const STAR=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="${on?'#ffd166':'none'}"/></svg>`;
// ----- computer layout (1024px and wider): one top bar with the tabs (DESK-04) -----
const WIDE=matchMedia('(min-width:1024px)');
WIDE.addEventListener('change',()=>{if(S&&!$('main').hidden)renderAll()});

// ----- add one -----
const evOptions=sel=>`<optgroup label="Individual">${ORDER.map(e=>`<option${e===sel?' selected':''}>${e}</option>`).join('')}</optgroup><optgroup label="Relay splits">${RELAYS.map(e=>`<option${e===sel?' selected':''}>${e}</option>`).join('')}</optgroup>`;
function meetsList(){const m=[...new Set(S.rows.slice().reverse().map(r=>r.meet).filter(Boolean))];$('meets').innerHTML=m.slice(0,40).map(x=>`<option value="${esc(x)}">`).join('')}
function findDupe(row,rows=D()){const d=pdate(row.date);return rows.find(r=>r.event===row.event&&r.time===row.time&&r.d&&d&&r.d.lo<=d.hi&&d.lo<=r.d.hi&&r.id!==row.id)}
function addOne(force){const date=$('a-date').value,ev=$('a-ev').value,tm=raceTime($('a-time').value),meet=$('a-meet').value.trim();
  $('e-a-time').textContent='';$('e-a-meet').textContent='';let ok=true;
  if(!tm.ok){$('e-a-time').textContent='Type the time like 1:05.20, or seconds like 27.40. DQ and NS work too.';ok=false}
  if(!meet){$('e-a-meet').textContent='Add the meet name. It groups races together.';ok=false}
  if(!date){ok=false;$('a-date').focus()}
  if(!ok)return;
  const row={id:uid(),date:normDate(date),event:ev,meet,time:tm.t,note:$('a-note').value.trim()};
  const dup=findDupe(row);
  if(dup&&!force){PENDING=row;$('a-dupe').hidden=false;$('a-dupe').innerHTML=`Looks like this is already here: <b>${esc(dup.event)} ${esc(dup.time)}</b> at ${esc(dup.meet)} (${esc(dup.date)}).<br><button type="button" id="a-anyway">Add it anyway</button><button type="button" id="a-skip">Don't add</button>`;
    $('a-anyway').onclick=()=>addOne(true);$('a-skip').onclick=()=>{$('a-dupe').hidden=true;PENDING=null;$('a-time').value='';$('a-time').focus()};return}
  $('a-dupe').hidden=true;
  const s=secs(row.time),pb=bestOf(good(D(),ev)),isPb=s!=null&&pb&&s<pb.s-.004&&!RELAYS.includes(ev);
  if(!BATCH)BATCH={before:snapBests(),ids:[]};BATCH.ids.push(row.id);
  commit(()=>{S.rows.push(row);RECENT.unshift(row.id)},isPb?`You PR’d in the ${ev}! ${gapTxt(pb.s-s)} faster.`:`Added ${ev} ${row.time}.`,true);
  if(isPb)burst();
  $('a-time').value='';$('a-note').value='';$('a-time').focus()}
function renderRecent(){const rs=RECENT.map(id=>S.rows.find(r=>r.id===id)).filter(Boolean).slice(0,8);
  const live=BATCH?BATCH.ids.filter(id=>S.rows.some(r=>r.id===id)).length:0;$('a-done').hidden=!live;
  $('a-recent').innerHTML=rs.length?`<p class="ja-h">Just added</p>`+rs.map(r=>`<div class="ja-row"><span>${esc(r.event)} <span class="opt">· ${esc(r.meet)}</span></span><b>${esc(r.time)}</b></div>`).join(''):''}

// ----- paste -----
function parseBulk(text,meet,date){const out=[];let cols=null;
  const dateRe=/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:\s*[–-]\s*\d{1,2})?,? \d{4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/i;
  const timeRe=/(?:^|\s)(\d{1,2}:\d{2}[.:]\d{2}|\d{1,2}\.\d{2}|DQ|NS|DNF|SCR)(?=\s|$|[A-Za-z])/gi;
  const evRe=/\b(25|50|100|200|400|500|1000|1650)\s*(?:Y|yd|yds|yard|yards|SCY|M)?\.?\s*(freestyle relay|medley relay|free relay|freestyle|free|fr|backstroke|back|bk|breaststroke|breast|br|butterfly|fly|fl|individual medley|im)\b/i;
  text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).forEach(l=>{
    const tabs=l.split('\t');if(tabs.length>=4&&/date/i.test(tabs[0])&&tabs.some(t=>/^time$/i.test(t.trim()))){cols=tabs.map(t=>t.trim().toLowerCase());return}
    if(tabs.length>=4&&!evRe.test(tabs[0])){const c=n=>{const i=cols?cols.findIndex(h=>h.includes(n)):-1;return i>=0?tabs[i]:undefined};
      out.push(cols?{date:c('date'),event:c('event'),meet:c('match')??c('meet'),time:c('time'),note:c('note')||c('flag')||''}:tabs.length>=6?{date:tabs[0],event:tabs[1],meet:tabs[2],time:tabs[4],note:tabs[5]||''}:{date:tabs[0],event:tabs[1],meet:tabs[2],time:tabs[3],note:tabs[4]||''});return}
    const em=l.match(evRe),tms=[...l.matchAll(timeRe)].map(m=>m[1]),dm=l.match(dateRe);
    if(!em||!tms.length){if(dm){date=normDate(dm[1]);const rest=l.replace(dm[0],'').replace(/[–-]\s*$/,'').trim();if(rest.length>3)meet=rest}else if(!/^(event|time|place|swimmer|name|best|course)\b/i.test(l))meet=l;return}
    let rest=l.replace(em[0],'');tms.forEach(t=>rest=rest.replace(t,''));if(dm)rest=rest.replace(dm[0],'');rest=rest.replace(/\s{2,}|\t/g,' ').replace(/^[\s·|,-]+|[\s·|,-]+$/g,'').trim();
    const rel=/relay/i.test(em[2]);
    out.push({date:dm?normDate(dm[1]):date,event:rel?(/medley/i.test(em[2])?'200 MED-R (Breast)':'200 FR-R (Split)'):em[1]+' '+em[2],meet:rest.length>3&&/[a-z]{3}/i.test(rest)?rest:meet,time:tms[tms.length-1],note:''})});
  return out}
function prepRow(r){const tm=raceTime(r.time),row={id:uid(),date:normDate(r.date),event:normEvent(r.event),meet:String(r.meet||'').trim(),time:tm.ok?tm.t:String(r.time||'').trim(),note:String(r.note||'').trim()};
  const probs=[];if(!pdate(row.date))probs.push('date');if(!isEvent(row.event))probs.push('event');if(!tm.ok)probs.push('time');if(!row.meet)probs.push('meet');return{row,probs}}
function classify(){const rows=D(),seen=[];PREV.forEach(p=>{const q=prepRow(p.row);p.row={...q.row,id:p.row.id};p.probs=q.probs;
  p.dup=!p.probs.length&&(findDupe(p.row,rows)||seen.find(r=>r.event===p.row.event&&r.time===p.row.time&&r.date===p.row.date));
  if(!p.probs.length)seen.push(p.row);if(p.on==null)p.on=!p.probs.length&&!p.dup;if(p.probs.length)p.on=false})}
function renderPrev(){classify();const n=PREV.filter(p=>p.on).length,dups=PREV.filter(p=>p.dup).length,fix=PREV.filter(p=>p.probs.length).length;
  $('b-sum').textContent=`Found ${PREV.length} swim${PREV.length>1?'s':''}`+(dups?` · ${dups} already here`:'')+(fix?` · ${fix} to fix`:'');
  // what each new swim would do: new best, catches the shark (only the fastest ticked swim per event counts)
  const rows=D(),fast={};PREV.forEach(p=>{const s=secs(p.row.time);if(p.on&&s!=null&&!isRelay(p.row.event)&&(!fast[p.row.event]||s<fast[p.row.event].s))fast[p.row.event]={p,s}});
  const flags=p=>{const f=fast[p.row.event];if(!f||f.p!==p)return'';const b=bestOf(good(rows,p.row.event)),t=target(p.row.event),out=[];
    if(b&&f.s<b.s-.004)out.push(`<i class="tg tg-pb">PR · ${gapTxt(b.s-f.s)} faster</i>`);else if(!b)out.push('<i class="tg tg-first">First swim in this event</i>');
    if(t&&f.s<=t.s&&(!b||b.s>t.s))out.push('<i class="tg tg-goat">'+W('Beats the shark!','Makes the goal')+'</i>');return out.join('')};
  const groups=[];PREV.forEach((p,i)=>{let g=groups.find(x=>x.k===p.g);if(!g)groups.push(g={k:p.g,items:[]});g.items.push([p,i])});
  $('b-rows').innerHTML=groups.map(g=>{const r0=g.items[0][0].row;
    return`<div class="pgrp"><div class="pg-h" data-g="${esc(g.k)}"><input data-gk="meet" value="${esc(r0.meet)}" aria-label="Meet for these swims" placeholder="Meet name" list="meets"><input data-gk="date" value="${esc(r0.date)}" aria-label="Date for these swims" placeholder="Jan 31, 2026"><span class="pg-n">${g.items.length} swim${g.items.length>1?'s':''}</span></div>`+
    g.items.map(([p,i])=>{const r=p.row,k=p.probs.length?'fix':p.on?'':'skip',fl=p.probs.length||p.dup?'':flags(p);
    return`<div class="pv ${k}" data-i="${i}"><input type="checkbox" aria-label="Add this swim" ${p.on?'checked':''} ${p.probs.length?'disabled':''}>
      <div class="pv-main"><select data-k="event" aria-label="Event">${isEvent(r.event)?'':`<option selected>${esc(r.event||'Pick event')}</option>`}${evOptions(r.event)}</select>
      <input data-k="time" value="${esc(r.time)}" aria-label="Time" inputmode="decimal"></div>
      <p class="pv-st">${p.probs.length?'Fix the '+p.probs.map(x=>x==='meet'||x==='date'?x+' (above)':x).join(', ')+' to add this one.':p.dup?'Already here, so it\'s skipped. Tick it to add anyway.':fl||'New'}</p></div>`}).join('')+'</div>'}).join('');
  $('b-add').textContent=n?`Add ${n} swim${n>1?'s':''}`:'Nothing selected';$('b-add').disabled=!n;$('b-prev').hidden=false}
// ----- races list -----
let RSORT={k:'date',d:-1};   // MEETS-12: one event's sort, newest first until changed (this visit only)
function renderRaces(){const rows=D(),f=$('r-ev').value,q=$('r-q').value.trim().toLowerCase();
  const evs=[...new Set(rows.map(r=>r.event))].sort((a,b)=>(ORDER.indexOf(a)+1||99+RELAYS.indexOf(a))-(ORDER.indexOf(b)+1||99+RELAYS.indexOf(b)));
  $('r-ev').innerHTML=`<option value="">All events</option>`+evs.map(e=>`<option${e===f?' selected':''}>${esc(e)}</option>`).join('');
  const bestIds=new Set(evsWith(rows).map(ev=>bestOf(good(rows,ev))?.id));
  const ck=checks(),why=new Map();ck.forEach(c=>why.set(c.r.id,(why.get(c.r.id)?why.get(c.r.id)+' ':'')+c.why));
  $('r-chk').hidden=!ck.length&&!CHKONLY;$('r-chk').textContent=CHKONLY?'Show all races':`${ck.length} thing${ck.length>1?'s':''} to check`;$('r-chk').classList.toggle('on',CHKONLY);
  if(CHKONLY&&!ck.length)CHKONLY=false;
  const list=rows.filter(r=>(!f||r.event===f)&&(!q||r.meet.toLowerCase().includes(q))&&(!CHKONLY||why.has(r.id)));
  $('r-count').textContent=rows.length?`${list.length} of ${rows.length} races. Tap one to change or delete it.`:'';
  const groups=new Map();list.forEach(r=>{const k=(r.d?r.d.t:0)+'|'+r.meet;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)});
  const ks=[...groups.keys()].sort((a,b)=>+b.split('|')[0]-+a.split('|')[0]);
  const raceBtn=(r,lab,sub)=>`<button type="button" class="race${why.has(r.id)?' flag':''}" data-id="${r.id}">${lab}<span class="ev">${sub}${r.note?`<span class="nt">${esc(r.note)}</span>`:''}${CHKONLY&&why.has(r.id)?`<span class="why">${esc(why.get(r.id))}</span>`:''}</span>${bestIds.has(r.id)?'<span class="tag">PR</span>':''}<span class="tm">${esc(r.time)}</span></button>${CHKONLY&&why.has(r.id)?`<button type="button" class="okbtn full-only" data-ok="${r.id}">Looks fine, stop flagging it</button>`:''}`;
  $('r-list').classList.toggle('one',!!f);
  if(f&&list.length){   // MEETS-12: one event is a plain list (date, meet, time) with Date and Time sort buttons
    const ok=r=>isFinite(r.s)&&r.s>0,dt=r=>r.d?r.d.t:0,{k:sk,d:sd}=RSORT;
    const srt=[...list].sort((a,b)=>sk==='time'?(ok(b)-ok(a))||(ok(a)?(a.s-b.s)*sd:0)||dt(b)-dt(a):(dt(a)-dt(b))*sd);
    const hb=(k,lab,dir)=>`<button type="button" class="rs-b${sk===k?' on':''}" data-rs="${k}" aria-pressed="${sk===k}">${lab}<span class="rs-d">${sk===k?dir:''}</span></button>`;
    $('r-list').innerHTML=`<div class="rs-h" role="group" aria-label="Sort">${hb('date','Date',sd<0?'Newest first':'Oldest first')}<span class="rs-m"></span>${hb('time','Time',sd<0?'Slowest first':'Fastest first')}</div>`+
      srt.map(r=>raceBtn(r,`<span class="rs-dt">${esc(r.date)}</span>`,esc(r.meet||'No meet name'))).join('');return}
  $('r-list').innerHTML=!rows.length?'<div class="empty"><p>No races yet.</p><a class="btn pri full-only" href="#add">Add race times</a></div>':!list.length?'<p class="hint">No races match.</p>':ks.map(k=>{const g=groups.get(k).sort((a,b)=>(ORDER.indexOf(a.event)+1||99)-(ORDER.indexOf(b.event)+1||99));
    return`<div class="meet"><div class="meet-h"><b>${esc(g[0].meet||'No meet name')}</b><span>${esc(g[0].date)}</span></div>`+g.map(r=>raceBtn(r,'',esc(r.event))).join('')+'</div>'}).join('')}
function openEdit(id){const r=S.rows.find(x=>x.id===id);if(!r)return;EDIT=id;
  $('ed-date').value=txtToIso(r.date);$('ed-ev').innerHTML=(isEvent(r.event)?'':`<option selected>${esc(r.event)}</option>`)+evOptions(r.event);
  $('ed-time').value=r.time;$('ed-meet').value=r.meet;$('ed-note').value=r.note||'';$('e-ed').textContent='';edAccess();$('ed').showModal();$('ed-h').focus()}
// ----- more -----
function renderMore(){const p=P(),a=ageNow(),nb=nextBday(p.birth),na=ageAt(p.birth,nb);
  const facts=[['Name',p.name],['Age',`${a} (${agFor(a)} ${p.sex})`],['Next birthday',`Turns ${na} in ${MN[new Date(nb).getUTCMonth()]} ${new Date(nb).getUTCFullYear()}`],['Default goal',SHARKNAME(p.target,p)],['High school cuts',p.state==='ny'?'New York (NYSPHSAA)':p.state==='custom'&&p.customCuts?p.customCuts.label:'None']];
  if(!PAR())facts.push(['Your beast',myBeast()?AV[myBeast()].name:'Not picked']);   // CHASE-14
  $('m-facts').innerHTML=facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  if(!$('m-ag').options.length){$('m-ag').innerHTML=['10 & under','11-12','13-14','15-16','17-18'].map(g=>`<option>${g}</option>`).join('');$('m-lv').innerHTML=LEVELS.map(l=>`<option>${l}</option>`).join('')}
  if(!$('m-ag').dataset.touched){$('m-ag').value=agNow();$('m-lv').value=/^(state|sect)$|^c:/.test(p.target)?'B':p.target}
  const lb=S.lastBackup?new Date(S.lastBackup):null;$('m-bkstat').textContent=lb?`Last backup: ${MN[lb.getMonth()]} ${lb.getDate()}, ${lb.getFullYear()}${S.dirty?` · ${S.dirty} change${S.dirty>1?'s':''} since`:' · up to date'}`:'No backup saved yet.';
  installUI();$('m-ver').textContent=verTxt(NOTES[0]);
  renderMyBeast();renderStd()}
// ----- the swimmer's beast (CHASE-14): one beast for every event without its own; goals can pick another -----
function setMyBeast(k){const p=S.profile;if(BEASTS.includes(k))p.beast=k;else delete p.beast;p.u=Date.now();persist();renderAll()}
function renderMyBeast(){const mine=myBeast(),own=(S.goals||[]).map(g=>({ev:g.event,k:ownBeast(g)})).filter(o=>o.k&&o.k!==mine).sort((a,b)=>(ORDER.indexOf(a.ev)+1||99)-(ORDER.indexOf(b.ev)+1||99));
  $('m-bnote').textContent=mine?`${AV[mine].name} is your beast in every event that doesn't have its own.`:'No beast picked yet, so 50s and 100s get the Grizzly and longer races get the Orca. Tap one to make it yours.';
  $('m-bpick').innerHTML=BEASTS.map(k=>`<button type="button" class="avcard" data-mb="${k}" role="radio" aria-checked="${k===mine}">${px(k,'avpx')}<span class="avtxt"><b>${AV[k].name}</b></span><i class="avcheck" aria-hidden="true">✓</i></button>`).join('');
  $('m-bown').innerHTML=own.length?`<p class="m-bown-h">These events have their own beast</p>${own.map(o=>`<a class="m-bown-r" href="#event/${encodeURIComponent(o.ev)}"><span>${esc(o.ev)}</span><b>${AV[o.k].name}</b></a>`).join('')}<p class="fine tight">Change those on each event's goal.</p>`:''}
$('m-bpick').addEventListener('click',e=>{const c=e.target.closest('[data-mb]');if(!c||DEV.access==='view')return;const k=c.dataset.mb;if(k===myBeast())return;setMyBeast(k);toast(`${AV[k].name} is your beast.`)});
function renderStd(){const p=P(),ag=$('m-ag').value,lv=$('m-lv').value,sc=p.state!=='none',se=!!sectCut('100 Free').t,mine=p.sharks||[];
  $('m-std-note').textContent=`USA Swimming ${lv} times for ${ag} ${p.sex}`+(sc?`, with ${p.state==='ny'?(se?'New York Sectionals (Division 1) and state cuts':'New York state cuts'):(p.customCuts?.label||'your state cuts')} where there is one`:'')+(mine.length?`, plus your own shark speeds`:'')+'.';
  const cols=[[`USA ${lv}`,ev=>usaCut(p.sex,ag,ev,lv)]];if(se)cols.push(['Sect.',ev=>sectCut(ev).t]);if(sc)cols.push(['State',ev=>stateCut(ev).t]);mine.forEach(c=>cols.push([c.label,ev=>c.cuts[ev]]));
  const evs=Object.keys(USA[p.sex][ag]);mine.forEach(c=>Object.keys(c.cuts).forEach(e=>{if(!evs.includes(e))evs.push(e)}));
  $('m-std').innerHTML=(cols.length>1?`<tr><td><b>Event</b></td>${cols.map(([h])=>`<td><b>${esc(h)}</b></td>`).join('')}</tr>`:'')+evs.map(ev=>`<tr><td>${esc(ev)}</td>${cols.map(([,f])=>`<td>${esc(f(ev)||'')}</td>`).join('')}</tr>`).join('')}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
const fileTag=()=>`${P().name.replace(/[^A-Za-z0-9]+/g,'-')}-${isoToday()}`;
// ----- routing -----
function renderAll(){if(!S||$('main').hidden)return;applyView();$('h-birth').hidden=!P().bguess||DEV.access!=='full';meetsList();teamUI();
  ({home:renderHome,add:renderAdd,goals:renderGoals,races:renderRaces,meets:renderMeets,more:renderMore,event:renderEvent,sync:applyAccess,news:renderNews,team:renderTeam})[TAB]();syncDot()}
function route(){let v=location.hash.slice(1);if(!v.startsWith('event/'))NEXT=null;if(v.startsWith('event/')){EV=decodeURIComponent(v.slice(6));v='event'}else if(v.startsWith('road/')){location.replace('#event/'+v.slice(5));return}/* GOAL-31: an old road link opens the event page */else if(v==='event'||v==='road')v='home';if(!VIEWS.includes(v))return;if(v==='add'&&DEV.access!=='full'){location.replace('#home');return}
  if($('main').hidden){if(!S)S=teamFix(load());if(!S)return;showMain(location.hash.slice(1));return}
  if(v==='add'&&TAB==='event'&&EV)addFrom(EV);   // ADD-09
  TAB=v;VIEWS.forEach(x=>{$('v-'+x).hidden=x!==v});const pl=PAR(),tv=v==='event'||(pl&&v==='goals')?'home':v==='races'?'meets':v==='news'?'more':v==='sync'||(pl&&v==='team')?'':v;$('ab-set').toggleAttribute('aria-current',v==='more'||v==='news'||v==='sync'||(pl&&v==='team'));/* NAV-09: plain has three tabs; Swimmers lives under ⚙ */if(v!=='team'){TMOPEN=false;TMDEL=false}$('ab-sync').toggleAttribute('aria-current',v==='sync');document.querySelectorAll('.tabbar a').forEach(a=>a.dataset.v===tv?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  renderAll();window.scrollTo(0,0)}
function showMain(v){S=teamFix(load());if(!S)return;sampleUI();$('launch').hidden=true;document.body.style.overflow='';$('app').hidden=true;$('main').hidden=false;
  if(!$('a-date').value)$('a-date').value=isoToday();if(!$('a-ev').options.length)$('a-ev').innerHTML=evOptions('50 Free');
  if(location.hash.slice(1)!==v)location.hash=v;else route()}
function afterSetup(s){S=s;const hv=location.hash.slice(1);showMain(VIEWS.includes(hv)||hv.startsWith('event/')||hv.startsWith('road/')?hv:'home');   // SETUP-11: straight to Home (Get going in plain, HOW TO PLAY first in arcade)
  shareIn()}   // SYNC-32: a file shared to the app while it was closed
window.addEventListener('hashchange',route);
// ----- wire up -----
$('p-one').addEventListener('submit',e=>{e.preventDefault();addOne(false)});
$('a-done').addEventListener('click',()=>{if(!BATCH)return;const b=BATCH;BATCH=null;RECENT=[];renderRecent();showResults(b.ids,b.before)});
$('a-time').addEventListener('blur',()=>{const n=raceTime($('a-time').value);if(n.ok&&n.t)$('a-time').value=n.t});
['t-one','t-paste'].forEach(id=>$(id).addEventListener('click',()=>{const one=id==='t-one';$('t-one').setAttribute('aria-selected',one);$('t-paste').setAttribute('aria-selected',!one);$('p-one').hidden=!one;$('p-paste').hidden=one}));
$('b-read').addEventListener('click',()=>{$('e-b').textContent='';if(teamRead($('b-text').value,$('b-meet').value.trim(),normDate($('b-date').value)))return;   // ADD-07
  const rows=parseBulk($('b-text').value,$('b-meet').value.trim(),normDate($('b-date').value));
  if(!rows.length){$('e-b').textContent='No swims found. Each line needs an event (like 100 Free) and a time.';$('b-prev').hidden=true;return}
  PREV=rows.map(r=>({row:{...r,id:uid()},on:null,g:`${r.meet||''}|${r.date||''}`}));renderPrev();$('b-prev').scrollIntoView({block:'start'})});
$('b-rows').addEventListener('change',e=>{if(TP){tpChange(e);return}const el=e.target;
  if(el.dataset.gk){const g=el.closest('.pg-h').dataset.g;PREV.forEach(p=>{if(p.g===g){p.row[el.dataset.gk]=el.value;if(p.probs.length)p.on=null}});renderPrev();return}
  const pv=el.closest('.pv');if(!pv)return;const p=PREV[+pv.dataset.i];
  if(el.type==='checkbox'){p.on=el.checked;renderPrev();return}
  p.row[el.dataset.k]=el.value;if(p.probs.length)p.on=null;renderPrev()});
$('b-add').addEventListener('click',()=>{if(TP){tpSave();return}const add=PREV.filter(p=>p.on&&!p.probs.length).map(p=>({...p.row,id:uid()}));if(!add.length)return;
  const before=snapBests();commit(()=>{S.rows.push(...add);RECENT.unshift(...add.map(r=>r.id))},`Added ${add.length} swim${add.length>1?'s':''}.`,true);
  PREV=[];$('b-prev').hidden=true;$('b-text').value='';location.hash='races';showResults(add.map(r=>r.id),before)});
$('r-ev').addEventListener('change',renderRaces);$('r-q').addEventListener('input',renderRaces);
$('r-list').addEventListener('click',e=>{const rs=e.target.closest('[data-rs]');if(rs){const k=rs.dataset.rs;RSORT=RSORT.k===k?{k,d:-RSORT.d}:{k,d:k==='date'?-1:1};renderRaces();$('r-list').querySelector(`[data-rs=${k}]`).focus();return}const ok=e.target.closest('[data-ok]');if(ok){const id=ok.dataset.ok;commit(()=>{S.dismissed=[...(S.dismissed||[]),id]},'Marked as fine.',true);return}const b=e.target.closest('.race');if(b)openEdit(b.dataset.id)});
let RW=0;new ResizeObserver(()=>{const w=document.body.clientWidth;if(Math.abs(w-RW)>20){RW=w;if(!$('main').hidden&&(TAB==='event'||TAB==='home'))renderAll()}}).observe(document.body);
$('ed-f').addEventListener('submit',e=>{if(e.submitter&&e.submitter.value!=='save')return;const tm=raceTime($('ed-time').value);
  if(!tm.ok||!$('ed-date').value||!$('ed-meet').value.trim()){e.preventDefault();$('e-ed').textContent=!tm.ok?'Type the time like 1:05.20, or seconds like 27.40.':'Date and meet are needed.';return}
  const id=EDIT;commit(()=>{const r=S.rows.find(x=>x.id===id);Object.assign(r,{date:$('ed-date').value===txtToIso(r.date)?r.date:normDate($('ed-date').value),event:$('ed-ev').value,time:tm.t,meet:$('ed-meet').value.trim(),note:$('ed-note').value.trim()})},'Race updated.',true);
  setTimeout(()=>{const b=document.querySelector(`.race[data-id="${id}"]`);if(b){b.classList.add('flash');b.focus()}},30)});
$('ed-del').addEventListener('click',()=>{const id=EDIT,r=S.rows.find(x=>x.id===id);$('ed').close();S.goals=S.goals||[];commit(()=>{S.rows=S.rows.filter(x=>x.id!==id)},`Deleted ${r.event} ${r.time}.`,true)});
$('m-ag').addEventListener('change',()=>{$('m-ag').dataset.touched=1;renderStd()});$('m-lv').addEventListener('change',()=>{$('m-ag').dataset.touched=1;renderStd()});
$('h-birth').addEventListener('click',()=>{if(DEV.access==='full')$('m-edit').click()});
$('m-edit').addEventListener('click',()=>{fill(P());$('main').hidden=true;delete document.body.dataset.view;$('app').hidden=false;$('setup').hidden=false;history.replaceState(null,'',location.pathname);window.scrollTo(0,0);$('f-name').focus()});
$('m-export').addEventListener('click',()=>{const bk={...payload({backup:true}),exported:new Date().toISOString()};   // MORE-06: every swimmer, the team, the meets
  download(`shark-chase-backup-${multi()?slugify(teamGet().name||'team'):''}${multi()?'-':''}${fileTag()}.json`,JSON.stringify(bk),'application/json');S.lastBackup=new Date().toISOString();S.dirty=0;S.backupSnooze=null;persist();renderAll();toast('Backup saved. Keep the file somewhere safe, like iCloud Drive or Google Drive.')});
$('m-csv').addEventListener('click',()=>{const q=v=>/[",\n]/.test(v)?`"${String(v).replace(/"/g,'""')}"`:v;
  download(`shark-chase-races-${fileTag()}.csv`,[['Date','Swim Event','Name of Match','Time','Flag / Notes'],...S.rows.map(r=>[r.date,r.event,r.meet,r.time,r.note||''])].map(a=>a.map(q).join(',')).join('\n'),'text/csv')});
$('m-wipe').addEventListener('click',()=>{$('m-wipe2').hidden=false;$('m-wipe-yes').focus()});
$('m-wipe-yes').addEventListener('click',()=>{try{localStorage.removeItem(KEY);localStorage.removeItem('sharkchase.device');localStorage.removeItem(GKEY);teamForget()}catch(x){}location.replace(location.pathname)});

// iPhone home-screen app (navigator.standalone is iOS-only): see the full-height rule in main.css
if(navigator.standalone===true)document.documentElement.classList.add('ios-app');

// phones only: hide the fixed tab bar while the keyboard is up
const touch=matchMedia('(pointer:coarse)').matches,typeable=el=>el&&(el.matches('textarea,select')||(el.matches('input')&&!/^(checkbox|radio|file|button|submit)$/.test(el.type)));
if(touch){document.addEventListener('focusin',e=>{if(typeable(e.target))document.body.classList.add('typing')});document.addEventListener('focusout',()=>setTimeout(()=>{if(!typeable(document.activeElement))document.body.classList.remove('typing')},60))}
