// ----- paste team results (ADD-07) -----
// A coach or a family pastes a whole meet's results. Lines are read under each event heading ("Event 3  Boys 100 Yard
// Freestyle"), names are matched to the swimmers on this phone, the grown-up checks the matches, then each swimmer's swims
// go into their own races. Names not on the phone can be added as new swimmers, with a birth month guessed from the age
// in the results (profile.bguess) until someone fills it in.
let TP=null;   // {meet, date, people:[{name, age, sex, to: sid|'new'|'skip', how: name|first|pick|new, rows:[{event, time, on}]}]}
const TPEV=/\b(25|50|100|200|400|500|1000|1650)\s*(?:Y|yd|yds|yard|yards|SCY|M|meter|meters)?\.?\s*(freestyle relay|medley relay|free relay|freestyle|free|fr|backstroke|back|bk|breaststroke|breast|br|butterfly|fly|fl|individual medley|im)\b/i;
const TPTM=/(?:^|\s)[xX*]?(\d{1,2}:\d{2}[.:]\d{2}|\d{1,2}\.\d{2}|DQ|NS|DNF|SCR|DFS)(?=\s|$|[A-Za-z])/gi;
const TPDATE=/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(?:\s*[–-]\s*\d{1,2})?,? \d{4}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/i;
const TPSTOP=/\b(record|records|meet|pool|standard|standards|cut|cuts|qualif\w*|time|times|league|champ\w*|invit\w*|relay|team|results?|sectionals?|state|section|all|american|national)\b/i;
const tpNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const tpCase=w=>w.toLowerCase().replace(/(^|[\s'’-])([a-z])/g,(x,p,c)=>p+c.toUpperCase());
// the swimmer's name at the start of a result line (after the place), "Smith, Sam" or "Sam Smith", and an age if one follows
function tpName(s){s=s.replace(/^\s*(?:\d{1,3}|-{1,3}|\*+)[.)]?\s+/,'');let m=s.match(/^([A-Za-z][A-Za-z'’.-]*(?: [A-Za-z][A-Za-z'’.-]*){0,2}),\s*([A-Za-z][A-Za-z'’-]*)/),first,last;
  if(m){last=m[1];first=m[2]}else{m=s.match(/^([A-Z][A-Za-z'’-]+)\s+((?:[A-Z][A-Za-z'’-]+\s+)?[A-Z][A-Za-z'’-]+)(?![A-Za-z:])/);if(!m)return null;first=m[1];last=m[2]}
  if(TPSTOP.test(first+' '+last)||/^\s*:/.test(s.slice(m[0].length)))return null;
  const rest=s.slice(m[0].length).replace(/^\s+[A-Z]\.?(?=\s)/,''),a=rest.match(/^\s+(\d{1,2})\b/),age=a&&+a[1]>=5&&+a[1]<=19?+a[1]:null;
  return{name:tpCase(first)+' '+tpCase(last),age}}
// read a results page: [{name, age, sex, event, time, meet, date}]; lines that carry their own event (one swimmer's list) are left out
function tpParse(text,meet,date){const out=[];let ev=null,sex=null,skip=false,started=false;
  String(text||'').split(/\r?\n/).map(l=>l.replace(/\t/g,' ').trim()).filter(Boolean).forEach(l=>{
    const tms=[...l.matchAll(TPTM)],em=l.match(TPEV),dm=l.match(TPDATE);
    const head=/^#?\s*event\s+\d+/i.test(l);
    if(head&&!em){started=true;ev=null;skip=true;return}   // diving and anything else that isn't a swim
    if(em&&(!tms.length||head)){started=true;skip=/relay/i.test(em[2])||/^\d+\s*(m|meters?)\b/i.test(em[0])||/\b(lcm|scm|meters?)\b/i.test(l);ev=skip?null:normEvent(em[1]+' '+em[2]);
      sex=/\b(girls|women|female)\b/i.test(l)?'girls':/\b(boys|men|male)\b/i.test(l)?'boys':null;return}
    if(!tms.length){if(started)return;
      if(dm){date=normDate(dm[1]);const r=l.replace(dm[0],'').replace(/^[\s–-]+|[\s–-]+$/g,'').trim();if(r.length>3&&r.length<70&&!/page \d|meet manager/i.test(r))meet=r}
      else if(/[a-z]{3}/i.test(l)&&l.length<70&&!/^(event|name|place|results?|team|swimmer)\b/i.test(l)&&!/meet manager/i.test(l))meet=l;return}
    if(skip||!ev||em)return;
    const nm=tpName(l.slice(0,tms[0].index));if(!nm)return;
    out.push({name:nm.name,age:nm.age,sex,event:ev,time:tms[tms.length-1][1].toUpperCase(),meet,date})});
  return out}
// match each pasted name to a swimmer on this phone: full name first, then first name ("Sam" or "Sam S." on the phone)
function tpMatch(people){const r=roster(),toks=x=>tpNorm(x.p.name).split(' ');
  people.forEach(p=>{const n=tpNorm(p.name),[f,...ls]=n.split(' '),l=ls.join(' ');
    const full=r.filter(x=>tpNorm(x.p.name)===n);if(full.length===1){p.to=full[0].sid;p.how='name';return}
    p.cands=r.filter(x=>{const t=toks(x);return t[0]===f&&(t.length===1||(t.length===2&&l.startsWith(t[1])))}).map(x=>x.sid)});
  const open=people.filter(p=>!p.how);
  open.forEach(p=>{const c=p.cands;p.twin=c.length===1&&(open.some(q=>q!==p&&q.cands.includes(c[0]))||people.some(q=>q.to===c[0]))});
  open.forEach(p=>{const c=p.cands;if(c.length===1&&!p.twin){p.to=c[0];p.how='first'}else if(c.length){p.to='skip';p.how='pick'}else p.how='new'});
  // ADD-07: when the paste matches someone on the team, other names are probably other teams, so they start unticked
  const any=people.some(p=>p.how==='name'||p.how==='first');people.forEach(p=>{if(p.how==='new')p.to=any?'skip':'new'})}
function teamRead(text,meet,date){TP=null;const rows=tpParse(text,meet,date),r=roster();if(!rows.length)return false;
  const by=new Map();rows.forEach(x=>{const k=tpNorm(x.name)+'|'+(x.age||'');let p=by.get(k);if(!p)by.set(k,p={name:x.name,age:x.age,sex:x.sex,rows:[]});if(p.age==null)p.age=x.age;if(!p.sex)p.sex=x.sex;
    p.rows.push({event:x.event,time:x.time,on:null})});
  const people=[...by.values()],names=new Set(people.map(p=>tpNorm(p.name))),known=r.some(x=>names.has(tpNorm(x.p.name)));
  if(people.length<2&&!known)return false;
  tpMatch(people);const m=rows.find(x=>x.meet)||{},d=rows.find(x=>x.date)||{};
  TP={meet:m.meet||meet||'',date:d.date||date||'',people};PREV=[];tpRender();$('b-prev').scrollIntoView({block:'start'});return true}
// read the target swimmer's data with S pointed at them (like teamStats), never saving inside
function tpWith(sid,fn){if(!sid||sid==='new'||sid==='skip'||sid===S.sid)return fn(sid===S.sid);const keep=S,o=othersGet();if(!o[sid])return fn(false);
  try{S={...o[sid],schedule:keep.schedule||[]};return fn(true)}finally{S=keep}}
function tpCheck(){const date=normDate(TP.date),have=new Set(roster().map(x=>x.sid));TP.people.forEach(p=>{if(p.to!=='new'&&p.to!=='skip'&&!have.has(p.to)){p.to='skip';p.how='set'}});TP.people.forEach(p=>tpWith(p.to,have=>{const rows=have?D():[],fast={};
  p.rows.forEach(q=>{const tm=raceTime(q.time);q.bad=!tm.ok||!isEvent(q.event);if(tm.ok)q.time=tm.t;
    q.dup=!q.bad&&(!!findDupe({event:q.event,time:q.time,date,id:''},rows)||p.rows.some(z=>z!==q&&z.event===q.event&&z.time===q.time&&p.rows.indexOf(z)<p.rows.indexOf(q)));if(q.on==null||q.bad)q.on=!q.bad&&!q.dup;q.fl='';
    const s=secs(q.time);if(q.on&&s!=null&&(!fast[q.event]||s<fast[q.event].s))fast[q.event]={q,s}});
  Object.entries(fast).forEach(([ev,{q,s}])=>{const b=bestOf(good(rows,ev)),t=have?target(ev):null,out=[];
    if(b&&s<b.s-.004)out.push(`<i class="tg tg-pb">New best · ${gapTxt(b.s-s)} faster</i>`);else if(!b)out.push('<i class="tg tg-first">First swim in this event</i>');
    if(t&&s<=t.s&&(!b||b.s>t.s))out.push('<i class="tg tg-goat">'+W('Beats the shark!','Makes the goal')+'</i>');q.fl=out.join('')})}))}
function tpCount(){let n=0;const who=new Set();TP.people.forEach(p=>{if(p.to==='skip')return;p.rows.forEach(q=>{if(q.on&&!q.bad){n++;who.add(p)}})});return{n,who:who.size}}
function tpRender(){tpCheck();const r=roster(),first=p=>p.name.split(' ')[0],ps=TP.people;
  const nw=ps.filter(p=>p.how==='new').length,pick=ps.filter(p=>p.how==='pick'&&p.to==='skip').length,sw=ps.reduce((a,p)=>a+p.rows.length,0);
  $('b-sum').textContent=`Found ${sw} swim${sw===1?'':'s'} for ${ps.length} swimmer${ps.length===1?'':'s'}`+(nw?` · ${nw} not on your team`:'')+(pick?` · ${pick} to check`:'');
  const st=p=>{const who=r.find(x=>x.sid===p.to);
    if(p.to==='new')return`New swimmer: adds ${esc(first(p))} to your team. Add their birth month afterwards for USA cuts.`;
    if(p.to==='skip')return p.how==='pick'?(p.twin?`Another name here could also be ${esc(first(p))}. Pick who this is.`:`More than one swimmer on this device could be ${esc(first(p))}. Pick who this is.`):p.how==='new'?'Not on your team, so not added.':'Not added.';
    return p.how==='first'?`Matched to ${esc(who.p.name)} by first name. Check it's them.`:p.how==='name'?`Matched to ${esc(who.p.name)}.`:`Adding to ${esc(who.p.name)}.`};
  const off=ps.filter(p=>p.how==='new'&&p.to==='skip').length;
  $('b-rows').innerHTML=`<div class="pg-h tp-h"><input data-tk="meet" value="${esc(TP.meet)}" aria-label="Meet for these swims" placeholder="Meet name" list="meets"><input data-tk="date" value="${esc(TP.date)}" aria-label="Date for these swims" placeholder="Jan 31, 2026"><span class="pg-n">${ps.length} swimmer${ps.length===1?'':'s'}</span></div>`+
    `<p class="hint tp-hint">Names are matched to the swimmers on this device. Check each one, then add.${off>1?` <button type="button" class="linkbtn" id="tp-allnew">Add all ${off} new names as swimmers</button>`:''}</p>`+
    ps.map((p,i)=>{const who=r.find(x=>x.sid===p.to),sk=p.to==='skip';
      return`<div class="tpp${sk?' skip':''}${p.how==='pick'&&sk||p.how==='first'?' ask':''}" data-p="${i}"><div class="tpp-h">${who?tav(who.p.name,who.col):`<i class="tav tav-new" aria-hidden="true">${sk?'–':'+'}</i>`}
        <span class="tpp-n"><b>${esc(p.name)}</b><span>${p.age?p.age+' · ':''}${p.rows.length} swim${p.rows.length===1?'':'s'}</span></span>
        <select data-tk="to" aria-label="Whose swims are these? ${esc(p.name)}">${r.map(x=>`<option value="${esc(x.sid)}"${x.sid===p.to?' selected':''}>${esc(x.p.name)}</option>`).join('')}<option value="new"${p.to==='new'?' selected':''}>New swimmer: ${esc(first(p))}</option><option value="skip"${sk?' selected':''}>Don't add</option></select></div>
        <p class="tpp-st">${st(p)}</p>`+(sk?'':p.rows.map((q,j)=>`<label class="tpr${q.on?'':' off'}"><input type="checkbox" data-tr="${j}"${q.on?' checked':''}${q.bad?' disabled':''} aria-label="Add ${esc(q.event)} ${esc(q.time)}"><span class="tpr-e">${esc(q.event)}</span><b>${esc(q.time)}</b><span class="tpr-f">${q.bad?'Can\'t read this time':q.dup?'Already here':q.fl}</span></label>`).join(''))+'</div>'}).join('');
  const c=tpCount();$('b-add').textContent=c.n?`Add ${c.n} swim${c.n===1?'':'s'} for ${c.who} swimmer${c.who===1?'':'s'}`:'Nothing selected';$('b-add').disabled=!c.n;$('b-prev').hidden=false}
function tpChange(e){const el=e.target;if(el.dataset.tk==='meet'||el.dataset.tk==='date'){TP[el.dataset.tk]=el.value;tpRender();return}
  const box=el.closest('.tpp');if(!box)return;const p=TP.people[+box.dataset.p];
  if(el.dataset.tk==='to'){p.to=el.value;if(p.how==='pick'&&p.to!=='skip')p.how='set';p.rows.forEach(q=>q.on=null);tpRender();return}
  if(el.dataset.tr!=null){p.rows[+el.dataset.tr].on=el.checked;tpRender()}}
// a birth month that gives the age in the results on the meet day (ADD-07); profile.bguess marks it until someone fills it in
function tpBirth(age,date){const d=pdate(date),t=d?d.t:T,x=new Date(t);let y=x.getUTCFullYear()-age,m=x.getUTCMonth()+1-6;if(m<1){m+=12;y--}return`${y}-${String(m).padStart(2,'0')}`}
// put a swimmer doc on the team list (order and color), without opening them
function tmEnroll(doc){const t=teamGet();t.order=[...(t.order||[]).filter(x=>x!==doc.sid),doc.sid];t.col=t.col||{};if(t.col[doc.sid]==null){t.col[doc.sid]=t.next||0;t.next=(t.next||0)+1}
  if(t.removed)delete t.removed[doc.sid];teamSave(t)}
// add rows to one swimmer, stamped like any change made on this phone (SYNC stamps); returns the doc to save
function tpAsDoc(doc,fn){const keep=S;try{S={...doc,rows:[...(doc.rows||[])],schedule:[]};fn();const out={...S};delete out.schedule;return out}finally{S=keep}}
const tpAddTo=(doc,rows)=>tpAsDoc(doc,()=>{const b=snapCols();S.rows.push(...rows);stamp(b);S.dirty=(S.dirty||0)+1});
const tpDrop=(doc,ids)=>tpAsDoc(doc,()=>{const b=snapCols();S.rows=S.rows.filter(r=>!ids.has(r.id));stamp(b)});
function tpSave(){tpCheck();const date=normDate(TP.date),meet=String(TP.meet||'').trim();$('e-b').textContent='';
  if(!pdate(date)||!meet){$('e-b').textContent='Fill in the meet name and date above the swimmers.';$('b-rows').querySelector('.tp-h input').focus();return}
  const ages=TP.people.map(p=>p.age).filter(Boolean).sort((a,b)=>a-b),mid=ages.length?ages[ages.length>>1]:ageNow(),o=othersGet(),made=[],added=new Map();
  TP.people.forEach(p=>{if(p.to==='skip')return;const rows=p.rows.filter(q=>q.on&&!q.bad).map(q=>({id:uid(),date,event:q.event,meet,time:q.time,note:''}));if(!rows.length)return;
    let sid=p.to;if(sid==='new'){const age=Math.min(19,Math.max(5,p.age||mid)),doc=newSwimmer(p.name,tpBirth(age,date),p.sex||P().sex);doc.profile.bguess=true;o[doc.sid]=doc;tmEnroll(doc);made.push(doc.sid);sid=doc.sid}
    added.set(sid,[...(added.get(sid)||[]),...rows])});
  if(!added.size)return;
  const mine=added.get(S.sid),snap=mine?snapCols():null;
  added.forEach((rows,sid)=>{if(sid!==S.sid)o[sid]=tpAddTo(o[sid],rows)});
  if(!othersSave(o)){toast('This browser blocked saving. Turn off private browsing, then try again.');return}
  if(mine){S.rows.push(...mine);stamp(snap);S.dirty=(S.dirty||0)+1}persist();
  const n=[...added.values()].reduce((a,x)=>a+x.length,0),k=added.size,ids=new Set([...added.values()].flat().map(r=>r.id));
  TP=null;PREV=[];$('b-prev').hidden=true;$('b-text').value='';
  location.hash='team';renderAll();
  toast(`Added ${n} swim${n===1?'':'s'} for ${k} swimmer${k===1?'':'s'}`+(made.length?` (${made.length} new)`:'')+'.',()=>tpUndo(ids,made))}
// Undo takes the swims back out and removes swimmers this paste added (they have nothing else yet)
function tpUndo(ids,made){const gone=new Set(made);
  if(gone.has(S.sid)){const keep=roster().find(x=>!gone.has(x.sid));if(keep)switchTo(keep.sid,'team')}
  const o2=othersGet();Object.keys(o2).forEach(sid=>{if(gone.has(sid))delete o2[sid];else if((o2[sid].rows||[]).some(r=>ids.has(r.id)))o2[sid]=tpDrop(o2[sid],ids)});othersSave(o2);const t=teamGet();
  t.order=(t.order||[]).filter(x=>!gone.has(x));if(t.col)gone.forEach(x=>delete t.col[x]);teamSave(t);
  if(S.rows.some(r=>ids.has(r.id))){const b=snapCols();S.rows=S.rows.filter(r=>!ids.has(r.id));stamp(b)}persist();renderAll();toast('Undone')}
$('b-rows').addEventListener('click',e=>{if(!TP||e.target.id!=='tp-allnew')return;TP.people.forEach(p=>{if(p.how==='new'&&p.to==='skip'){p.to='new';p.rows.forEach(q=>q.on=null)}});tpRender()});
