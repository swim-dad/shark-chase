// ================= sync format 3 and the review (SYNC-07–15, SYNC-17, SYNC-18, MORE-06) =================
// A file (FORMAT 3) carries any number of swimmers, the team meets for them, and what its phone has received (got,
// SYNC-15). Loading one or several files builds a plan: clean changes merge without asking; conflicts, likely
// duplicates, removals and swimmer details that move the cuts become calls in the review (SYNC-10). A call made here
// becomes this phone's newest change with a pick record, so other phones take it without asking (SYNC-14).
const UKEY='sharkchase.undo',CUTKEYS=['birth','sex','state','customCuts'];
const shortName=n=>String(n||'Another device').replace(/(['’]s)\s+(device|ipad|tablet|computer|laptop)$/i,'$1').replace(/\s+phone$/i,'')||'Another device';
const peerOf=d=>(d&&DEV.peers[d])||{};
function gotMap(){const g={};Object.entries(DEV.peers).forEach(([id,p])=>{if(p.got)g[id]=p.got});return g}
function allDocs(){const d={...othersGet()};if(S)d[S.sid]=S;return d}

// ----- writing a file (SYNC-07): the swimmers picked, their meets, and what this phone has received -----
// SYNC-29: a code (QR or text) can carry only what changed since the devices it's for confirmed they had everything
// (opt.since = {sw:{sid:time}, m:time}, from codeBase() in sync.js). Files always carry everything.
function payload(opt={}){const docs=allDocs(),ids=(opt.sids||(opt.backup?[S.sid,...roster().map(x=>x.sid).filter(x=>x!==S.sid)]:[S.sid])).filter(id=>docs[id]);   // a backup lists the open swimmer first
  const B=opt.backup?null:opt.since,newer=(a,b)=>b?a.filter(x=>chAt(x.id,x.u)>b):a,newerT=(t,b)=>b?Object.fromEntries(Object.entries(t).filter(([id,v])=>chAt(id,+v)>b)):t;
  const sw=ids.map(id=>{const d=docs[id],b=B&&B.sw[id]||0,o={sid:id,profile:d.profile,rows:newer(d.rows||[],b),goals:newer(d.goals||[],b),dismissed:d.dismissed||[],tomb:newerT(d.tomb||{},b),pdel:newerT(d.pdel||{},b)};
    if(b&&!(chAt('prof:'+id,(d.profile||{}).u)>b)){const p=d.profile||{};o.profile={name:p.name,birth:p.birth,sex:p.sex,u:0};o.pskip=1}   // details unchanged: just enough to find the swimmer
    if(opt.backup&&id!==S.sid&&d.goatsSeen)o.goatsSeen=d.goatsSeen;return o});
  const mb=B?B.m:0,meets=newer((S.schedule||[]).filter(m=>opt.backup||!m.who||m.who.some(x=>ids.includes(x))),mb).map(m=>m.who&&!opt.backup?{...m,who:m.who.filter(x=>ids.includes(x))}:m);
  const f={kind:opt.backup?'backup':'sharkchase',v:FORMAT,ver:VER,from:{id:DEV.id,name:DEV.name||'the other device'},sent:Date.now(),got:gotMap(),swimmers:sw,schedule:meets,mtomb:newerT(S.tomb||{},mb),mpdel:newerT(S.pdel||{},mb)};
  if(B&&B.m)f.base=B.m;
  if(!opt.backup){const L=DEV.sends=DEV.sends||{};L[f.sent]=ids;Object.keys(L).sort((a,b)=>b-a).slice(30).forEach(k=>delete L[k]);saveDev()}   // SYNC-29: which swimmers each file had
  if(opt.backup){f.team=teamGet();const g=goatsRaw();if(g)f.goats=g}
  return f}

// ----- reading a file: a v1 race list, a v2 file (one swimmer, or a v2 whole-phone backup), or v3 -----
function normFile(o,name){if(Array.isArray(o))o={rows:o};
  if(!o||typeof o!=='object')throw new Error('bad');
  if(Number(o.v)>FORMAT)throw new Error('newer');   // REL-18
  const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[],obj=a=>a&&typeof a==='object'&&!Array.isArray(a)?a:{};
  const one=s=>({sid:typeof s.sid==='string'?s.sid:'',profile:s.profile&&s.profile.name?s.profile:null,rows:arr(s.rows),goals:arr(s.goals),dismissed:Array.isArray(s.dismissed)?s.dismissed:[],tomb:obj(s.tomb),pdel:obj(s.pdel),goatsSeen:typeof s.goatsSeen==='string'?s.goatsSeen:null,pskip:!!s.pskip});
  let sw;
  if(Array.isArray(o.swimmers))sw=o.swimmers.filter(s=>s&&typeof s==='object').map(one);
  else{if(!['rows','goals','schedule'].some(c=>Array.isArray(o[c])))throw new Error('bad');
    sw=[one(o)];if(o.others&&typeof o.others==='object')Object.entries(o.others).forEach(([id,d])=>{if(d&&typeof d==='object')sw.push(one({...d,sid:d.sid||id}))})}
  const from=obj(o.from);
  return{name:name||'',dev:typeof from.id==='string'?from.id:'',who:typeof from.name==='string'?from.name:'',sent:+o.sent||0,ver:o.ver||0,v:+o.v||1,got:o.got&&typeof o.got==='object'?o.got:null,
    swimmers:sw,schedule:arr(o.schedule),mtomb:o.mtomb?obj(o.mtomb):(sw[0]||{}).tomb||{},mpdel:obj(o.mpdel),backup:o.kind==='backup'||!!o.others,team:obj(o.team),goats:typeof o.goats==='string'?o.goats:null,base:+o.base||0}}

// ----- has source b already seen source a's change made at stamp t? ('you' = this phone, else a file) -----
const ackOf=f=>f.dev===DEV.id?f.sent:f.got&&f.got[DEV.id]!=null?+f.got[DEV.id]:(peerOf(f.dev).mergedAt||0);
const gotOf=f=>f.dev===DEV.id?Infinity:(peerOf(f.dev).got||0);
function seenBy(a,t,b){if(a===b)return true;
  if(a==='you')return t<=ackOf(b);
  if(b==='you')return t<=gotOf(a);
  if(a.dev&&a.dev===b.dev)return true;
  return b.got?t<=(+b.got[a.dev]||0):true}
const jeq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function keysOf(vs){const k=new Set();vs.forEach(v=>Object.keys(body(v.x)).forEach(x=>k.add(x)));return k}
// fields changed on two phones that hadn't seen each other's change (SYNC-10 conflicts)
function conflictKeys(vs){const K=new Set();if(vs.length<2)return K;
  keysOf(vs).forEach(k=>{for(let a=0;a<vs.length;a++)for(let b=a+1;b<vs.length;b++){const A=vs[a],B=vs[b];if(jeq(A.x[k],B.x[k]))continue;
    if(!seenBy(A.src,fstamp(A.x,k),B.src)&&!seenBy(B.src,fstamp(B.x,k),A.src))K.add(k)}});return K}
// newest value of each field wins
function mergeVs(vs){const base=vs[0].x,o={...base,fu:{...(base.fu||{})}};
  keysOf(vs).forEach(k=>{let best=vs[0],bs=fstamp(vs[0].x,k);vs.forEach(v=>{const s=fstamp(v.x,k);if(s>bs){best=v;bs=s}});
    if(best.x[k]===undefined)delete o[k];else o[k]=best.x[k];if(bs)o.fu[k]=bs});
  const nu=vs.reduce((m,v)=>(v.x.u||0)>(m.x.u||0)?v:m,vs[0]);if(nu.x.u)o.u=nu.x.u;if(nu.x.dev)o.dev=nu.x.dev;
  const cs=vs.map(v=>v.x.c).filter(Boolean);if(cs.length)o.c=Math.min(...cs);
  const pk=vs.map(v=>v.x.pick).filter(Boolean).sort((a,b)=>(b.t||0)-(a.t||0))[0];if(pk)o.pick=pk;else delete o.pick;
  return o}

// ----- words for the review -----
const goalTxt=g=>`${g.target||'—'}${g.sharkLabel?` · ${srcName(g.sharkLabel)}`:''}${gBy(g)?` by ${shortDate(Date.parse(gBy(g)))}`:''}`;
function itemName(coll,x){return coll==='rows'?`${x.event} at ${x.meet||'a meet'}${x.date?`, ${x.date}`:''}`:coll==='goals'?`${x.event} goal`:`${x.meet||'Meet'}${x.date?`, ${x.date}`:''}`}
function fieldTxt(coll,k,x){const v=x[k];
  if(coll==='goals'&&['shark','target','sharkLabel','by'].includes(k))return goalTxt(x);
  if(k==='note')return v?`Note: “${v}”`:'No note';
  if(k==='time'||k==='meet'||k==='event'||k==='date')return v||'—';
  if(k==='who'){if(!v)return'Everyone';const r=roster();return v.map(id=>(r.find(s=>s.sid===id)||{p:{name:'?'}}).p.name).join(', ')}
  if(k==='start')return v?`Starts ${v}`:'No start time';if(k==='where')return v||'No place';
  if(k==='beast')return W(AV[v]?AV[v].name:String(v),`Beast: ${AV[v]?AV[v].name:v}`);if(k==='bown')return v?W('Own beast','Own beast for this event'):W('Your beast','The swimmer’s beast');if(k==='beastPct')return`Within ${v}%`;if(k==='focus')return v?`Focus: ${v}`:'No focus';
  return`${k}: ${typeof v==='object'?JSON.stringify(v):String(v??'—')}`}
const choseTxt=(coll,k,x)=>k==='note'?(x.note?`the note “${x.note}”`:'no note'):fieldTxt(coll,k,x);
function valTxt(coll,ks,x){const seen=new Set();return ks.map(k=>fieldTxt(coll,k,x)).filter(t=>!seen.has(t)&&seen.add(t)).join(' · ')}
const stName=p=>p.state==='ny'?'NY high school':p.state==='custom'&&p.customCuts?p.customCuts.label:'No high school';
function profTxt(p,ks){const MNL=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return ks.map(k=>k==='name'?p.name:k==='birth'?`Born ${MNL[+(p.birth||'').slice(5,7)-1]||'?'} ${(p.birth||'').slice(0,4)}`:k==='sex'?p.sex:k==='state'||k==='customCuts'?stName(p)
    :k==='target'?`Default goal ${SHARKNAME(p.target,p)}`:k==='sharks'?`${(p.sharks||[]).length} cut set${(p.sharks||[]).length===1?'':'s'}`:k==='favs'?`${(p.favs||[]).length} favorites`:k==='beastPct'?`Within ${p.beastPct}%`:k==='beast'?(AV[p.beast]?`Beast: ${AV[p.beast].name}`:'No beast picked'):k)
    .filter((t,i,a)=>a.indexOf(t)===i).join(' · ')}
const KIND={rows:['swim','swims'],goals:['goal','goals'],schedule:['meet','meets']};

// ----- the plan -----
function buildPlan(files){
  // newest file per phone; if that's a code with only the newest changes (SYNC-29), that phone's newest full file too
  const byDev=new Map(),full=new Map(),loose=[];files.forEach(f=>{if(!f.dev){loose.push(f);return}const o=byDev.get(f.dev);if(!o||f.sent>=o.sent)byDev.set(f.dev,f);
    if(!f.base){const q=full.get(f.dev);if(!q||f.sent>=q.sent)full.set(f.dev,f)}});
  files=[...loose,...byDev.values(),...[...full].filter(([d,f])=>byDev.get(d)!==f&&byDev.get(d).base).map(([,f])=>f)].sort((a,b)=>a.sent-b.sent);
  files.forEach((f,i)=>{f.i=i;f.label=f.dev===DEV.id?'this device (backup)':f.who||(files.length>1?`file ${i+1}`:'the file');f.tag=f.dev===DEV.id?'Backup':f.who?shortName(f.who):files.length>1?`File ${i+1}`:'The file'});
  const P={files,calls:[],clean:[],skipped:[],away:[],renames:[],notes:[],scopes:{},bad:0,dup:0,newer:0},docs=allDocs(),sidMap={};
  files.forEach(f=>{if(isNewer(f.ver))P.newer=f.ver;
    f.swimmers.forEach(fs=>{const sid=matchSw(fs,f,P);if(!sid)return;if(fs.sid)sidMap[fs.sid]=sid;
      (P.scopes[sid]=P.scopes[sid]||{sid,doc:docs[sid],ops:[],srcs:[]}).srcs.push({f,sw:fs})})});
  P.away=[...new Set(P.away)];P.skipped=[...new Set(P.skipped)];
  Object.values(P.scopes).forEach(sc=>{const d=sc.doc;
    ['rows','goals'].forEach(c=>planColl(P,sc,c,d[c]||[],d.tomb||{},sc.srcs.map(s=>({f:s.f,items:s.sw[c],tomb:s.sw.tomb,pdel:s.sw.pdel}))));
    planDupes(P,sc);planGoals(P,sc);planProfile(P,sc)});
  // team meets (MEETS-07): who lists use this phone's ids; a meet only for swimmers not here stays out
  if(files.some(f=>f.schedule.length||Object.keys(f.mtomb).length)){const tm={sid:'team',doc:S,ops:[],srcs:[]};
    const srcs=files.map(f=>({f,tomb:f.mtomb,pdel:f.mpdel,items:f.schedule.map(m=>{if(m.evs)m={...m,evs:Object.fromEntries(Object.entries(m.evs).map(([x,a])=>[sidMap[x]||x,a]))};   // a meet's events by swimmer (MEETS-15)
      if(!m.who)return m;const w=m.who.map(x=>sidMap[x]||(docs[x]?x:null)).filter(Boolean);return w.length?{...m,who:w}:null}).filter(Boolean)}));
    planColl(P,tm,'schedule',S.schedule||[],S.tomb||{},srcs);if(tm.ops.length)P.scopes.team=tm}
  P.calls.forEach((c,i)=>{c.i=i;c.def=defPick(c);c.pick=c.def});
  P.gap=files.filter(f=>gapOf(f,files));   // SYNC-29: a code with only the newest changes, from a device this one missed earlier changes from
  return P}
const gapOf=(f,batch)=>!!f.base&&!!f.dev&&f.dev!==DEV.id&&(peerOf(f.dev).got||0)<f.base&&!(batch||[]).some(g=>g.dev===f.dev&&!g.base&&g.sent>=f.base);
// which swimmer on this phone a file's swimmer is (SYNC-07/08, TEAM-12, TEAM-14)
function matchSw(fs,f,P){const r=roster(),p=fs.profile;if(!p)return S.sid;   // an old race list: into the open swimmer
  let hit=fs.sid&&r.find(x=>x.sid===fs.sid);
  if(!hit&&fs.sid&&(teamGet().removed||{})[fs.sid]){P.skipped.push(`Skipped ${p.name} (removed from this device). To add ${p.name} back, open Swimmers, tap Add a swimmer, then From a file.`);return''}
  const same=x=>x.p.birth===p.birth&&String(x.p.name||'').trim().toLowerCase()===String(p.name).trim().toLowerCase();
  if(!hit){const m=r.filter(same);if(m.length===1)hit=m[0];else if(r.length===1&&f.swimmers.length===1&&(!fs.sid||r[0].p.birth===p.birth))hit=r[0]}
  if(!hit){P.away.push(p.name);return''}
  if(fs.sid&&fs.sid!==hit.sid&&fs.sid<hit.sid&&!P.renames.some(([a])=>a===hit.sid))P.renames.push([hit.sid,fs.sid]);
  return hit.sid}
function addCall(P,c){c.versions.forEach(v=>{v.n=v.phones.length});P.calls.push(c)}
// SYNC-11: the version most phones have; on a tie, the newest
function defPick(c){if(c.kind==='del')return 0;let b=0;c.versions.forEach((v,j)=>{const B=c.versions[b];if(v.n>B.n||(v.n===B.n&&(v.t||0)>(B.t||0)))b=j});return b}

function planColl(P,sc,coll,L,LT,srcs){
  const loc=new Map(L.map(x=>[x.id,x])),ids=new Set();srcs.forEach(s=>{s.byId=new Map(s.items.filter(x=>x.id).map(x=>[x.id,x]));s.byId.forEach((_,id)=>ids.add(id));Object.keys(s.tomb||{}).forEach(id=>{if(loc.has(id))ids.add(id)})});
  ids.forEach(id=>{const l=loc.get(id);let vs=[];if(l)vs.push({src:'you',x:l});srcs.forEach(s=>{const x=s.byId.get(id);if(x)vs.push({src:s.f,x})});
    if(!l){if(LT[id]!=null)vs=vs.filter(v=>(v.x.u||0)>LT[id]);if(!vs.length)return;   // removed here after their last change
      const m=mergeVs(vs),dt=Math.max(0,...srcs.map(s=>s.byId.has(id)?0:(s.tomb||{})[id]||0));if(dt&&dt>=(m.u||0))return;
      if(coll==='rows'){const q=prepRow(m);if(q.probs.some(p=>p!=='meet')){P.bad++;return}}
      const K=conflictKeys(vs);if(K.size){confCall(P,sc,coll,id,vs,K);return}
      sc.ops.push({coll,id,obj:m,isNew:true,phones:vs.map(v=>v.src)});return}
    const maxU=Math.max(...vs.map(v=>v.x.u||0)),dels=srcs.filter(s=>!s.byId.has(id)&&(s.tomb||{})[id]!=null&&s.tomb[id]>=maxU);
    if(dels.length){const pd=dels.filter(s=>(s.pdel||{})[id]!=null);
      if(pd.length){const t=Math.max(...pd.map(s=>s.tomb[id]));sc.ops.push({coll,id,del:t,pd:1});pickNote(P,coll,l,srcs,id);return}   // a call made on another phone (SYNC-14)
      const keep=mergeVs(vs);addCall(P,{sid:sc.sid,kind:'del',coll,what:itemName(coll,l),why:`Removed on ${andList(dels.map(s=>s.f.label))}`,
        versions:[{label:`Remove it`,phones:dels.map(s=>s.f),t:Math.max(...dels.map(s=>s.tomb[id])),ops:[{coll,id,del:1}]},
                  {label:`Keep ${coll==='rows'?keep.time:coll==='goals'?goalTxt(keep):'it'}`,phones:vs.map(v=>v.src),t:maxU,ops:[{coll,id,obj:keep,all:1}]}]});return}
    const K=conflictKeys(vs);if(K.size){confCall(P,sc,coll,id,vs,K);return}
    const m=mergeVs(vs);if(jeq(body(m),body(l)))return;
    const pk=m.pick;if(pk&&pk.t>((l.pick||{}).t||0)&&pk.dev!==DEV.id&&pk.was)Object.entries(pk.was).forEach(([k,was])=>{if(was.includes(l[k])&&!jeq(l[k],m[k]))P.notes.push(`${pk.by} chose ${choseTxt(coll,k,m)} for ${itemName(coll,m)} (yours was ${choseTxt(coll,k,l)}).`)});
    sc.ops.push({coll,id,obj:m,phones:vs.filter(v=>v.src!=='you').map(v=>v.src)})})}
// a row this phone had, removed by another phone's call between duplicates: say what it chose (SYNC-14)
function pickNote(P,coll,l,srcs,id){srcs.some(s=>s.items.some(x=>{const pk=x.pick;if(!pk||!(pk.of||[]).includes(id))return false;
  P.notes.push(`${pk.by} chose ${coll==='rows'?x.time:goalTxt(x)} for ${itemName(coll,x)} (yours was ${coll==='rows'?l.time:goalTxt(l)}).`);return true}))}
function confCall(P,sc,coll,id,vs,K){const ks=[...K],tuples=new Map(),base=mergeVs(vs);
  vs.forEach(v=>{const key=JSON.stringify(ks.map(k=>v.x[k]??null));let t=tuples.get(key);if(!t){t={x:v.x,phones:[],t:0};tuples.set(key,t)}t.phones.push(v.src);t.t=Math.max(t.t,...ks.map(k=>fstamp(v.x,k)))});
  const n=tuples.size;   // different versions, not phones that passed one along
  addCall(P,{sid:sc.sid,kind:'conf',coll,keys:ks,what:itemName(coll,base),why:`Changed on ${n} devices`,
    versions:[...tuples.values()].map(t=>{const o={...base,fu:{...base.fu}};ks.forEach(k=>{if(t.x[k]===undefined)delete o[k];else o[k]=t.x[k]});
      return{label:valTxt(coll,ks,t.x),phones:t.phones,t:t.t,vals:Object.fromEntries(ks.map(k=>[k,t.x[k]])),ops:[{coll,id,obj:o,keys:ks}]}})})}
// SYNC-10: the same swimmer, event and day typed on two phones with a different time or meet
function planDupes(P,sc){const news=sc.ops.filter(o=>o.coll==='rows'&&o.isNew);if(!news.length)return;
  const pool=[...(sc.doc.rows||[]).map(x=>({x,local:true})),...news.map(o=>({x:o.obj,op:o}))].map(p=>({...p,d:pdate(p.x.date)})).filter(p=>p.d);
  const grp=new Map(),root=p=>{while(grp.get(p)!==p)p=grp.get(p);return p};pool.forEach(p=>grp.set(p,p));
  pool.forEach((p,i)=>{if(!p.op)return;for(let j=0;j<pool.length;j++){const q=pool[j];if(q===p||(!q.op&&!q.local)||q.drop)continue;if(j>i&&q.op)continue;
    if(q.x.event!==p.x.event||!(q.d.lo<=p.d.hi&&p.d.lo<=q.d.hi)||(q.x.dev||'?')===(p.x.dev||'?'))continue;
    if(q.x.time===p.x.time){p.drop=true;P.dup++;sc.ops.splice(sc.ops.indexOf(p.op),1);return}   // the same swim twice: keep one quietly (like findDupe)
    grp.set(root(p),root(q))}});
  const groups=new Map();pool.filter(p=>!p.drop).forEach(p=>{const r=root(p);(groups.get(r)||groups.set(r,[]).get(r)).push(p)});
  groups.forEach(g=>{if(g.length<2||!g.some(p=>p.op))return;
    g.forEach(p=>{if(p.op)sc.ops.splice(sc.ops.indexOf(p.op),1)});
    const keepAll=g.filter(p=>p.op).map(p=>({coll:'rows',id:p.x.id,obj:p.x}));
    addCall(P,{sid:sc.sid,kind:'dupe',coll:'rows',what:`${g[0].x.event}, ${g[0].x.date}`,why:'Maybe the same swim, typed on two devices',
      versions:[...g.map(p=>({label:`${p.x.time} · ${p.x.meet||'—'}`,phones:p.local?['you',...sc.srcs.filter(s=>s.sw.rows.some(r=>r.id===p.x.id)).map(s=>s.f)]:p.op.phones,t:p.x.u||p.x.c||0,
        ops:[{coll:'rows',id:p.x.id,obj:p.x,all:1,of:g.filter(q=>q!==p).map(q=>q.x.id),was:{time:g.filter(q=>q!==p).map(q=>q.x.time)}},...g.filter(q=>q!==p).map(q=>({coll:'rows',id:q.x.id,del:1}))]})),
        {label:`Keep ${g.length===2?'both':`all ${g.length}`}`,phones:[],t:0,ops:keepAll}]})})}
// one goal per event: two phones set different goals for the same event
function planGoals(P,sc){const news=sc.ops.filter(o=>o.coll==='goals'&&o.isNew);if(!news.length)return;
  news.forEach(o=>{const g=o.obj,mine=(sc.doc.goals||[]).filter(x=>x.event===g.event&&x.id!==g.id);if(!mine.length)return;
    sc.ops.splice(sc.ops.indexOf(o),1);const all=[...mine.map(x=>({x,phones:['you']})),{x:g,phones:o.phones}];
    if(all.every(a=>a.x.shark===g.shark&&a.x.target===g.target&&a.x.by===g.by)){P.dup++;sc.ops.push({coll:'goals',id:g.id,del:Date.now(),pd:1});return}
    addCall(P,{sid:sc.sid,kind:'goal',coll:'goals',what:`${g.event} goal`,why:'Set on two devices',
      versions:all.map(a=>({label:goalTxt(a.x),phones:a.phones,t:a.x.u||a.x.c||0,ops:[{coll:'goals',id:a.x.id,obj:a.x,all:1},...all.filter(b=>b!==a).map(b=>({coll:'goals',id:b.x.id,del:1}))]}))})})}
// swimmer details: whole profile, newest wins; changes that move the cuts, or changes on two phones, go to review
function planProfile(P,sc){const lp=sc.doc.profile,vs=[{src:'you',x:lp}];sc.srcs.forEach(s=>{if(s.sw.profile&&!s.sw.pskip)vs.push({src:s.f,x:s.sw.profile})});
  const distinct=new Map();vs.forEach(v=>{const k=JSON.stringify(body(v.x));const d=distinct.get(k)||{x:v.x,phones:[],t:0};d.phones.push(v.src);d.t=Math.max(d.t,v.x.u||0);distinct.set(k,d)});
  if(distinct.size<2)return;
  let conc=false;for(let a=0;a<vs.length;a++)for(let b=a+1;b<vs.length;b++){const A=vs[a],B=vs[b];if(jeq(body(A.x),body(B.x)))continue;if(!seenBy(A.src,A.x.u||0,B.src)&&!seenBy(B.src,B.x.u||0,A.src))conc=true}
  const newest=vs.reduce((m,v)=>(v.x.u||0)>(m.x.u||0)?v:m,vs[0]);
  const cuts=newest.src!=='you'&&CUTKEYS.some(k=>!jeq(newest.x[k],lp[k]));
  if(!conc&&!cuts){if(newest.src!=='you'&&(newest.x.u||0)>(lp.u||0))sc.ops.push({prof:newest.x,phones:[newest.src]});return}
  const D=[...distinct.values()],ks=['name','birth','sex','state','customCuts','target','sharks','favs','beastPct','beast'].filter(k=>D.some(d=>!jeq(d.x[k],D[0].x[k])));
  addCall(P,{sid:sc.sid,kind:'prof',coll:'profile',what:`${lp.name}'s details`,why:conc?'Changed on two devices':'These change which cuts apply',
    versions:D.map(d=>({label:profTxt(d.x,ks.length?ks:['name']),phones:d.phones,t:d.t,ops:[{prof:d.x}]}))})}

// ----- applying a plan: every swimmer, the team's meets, peers; Undo first (SYNC-17) -----
function undoSnap(){const g=k=>{try{return localStorage.getItem(k)}catch(x){return null}};
  const snap={at:Date.now(),v1:g(KEY),others:g(OKEY),team:g(TKEY),goats:g(GKEY),peers:JSON.stringify(DEV.peers)};
  try{localStorage.setItem(UKEY,JSON.stringify(snap))}catch(x){}}
function undoLoad(){let s;try{s=JSON.parse(localStorage.getItem(UKEY)||'null')}catch(x){}if(!s)return;
  const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(x){}};
  put(KEY,s.v1);put(OKEY,s.others);put(TKEY,s.team);put(GKEY,s.goats);try{DEV.peers=JSON.parse(s.peers)||{};saveDev()}catch(x){}
  try{localStorage.removeItem(UKEY)}catch(x){}S=load();$('s-result').hidden=false;$('s-result').textContent='Undone. Everything is back the way it was before that load.';renderAll();toast('Undone')}
function hasUndo(){try{return!!localStorage.getItem('sharkchase.undo')}catch(x){return false}}
function applyPlan(P){const now=Date.now(),me=DEV.name||'Another device',touched=Object.values(P.scopes).some(s=>s.ops.length)||P.calls.length;
  if(touched)undoSnap();
  P.renames.forEach(([a,b])=>{renameSid(a,b);ARR['prof:'+b]=now;if(P.scopes[a]){P.scopes[b]={...P.scopes[a],sid:b};delete P.scopes[a];P.calls.forEach(c=>{if(c.sid===a)c.sid=b})}});
  const o=othersGet(),cnt={};let oth=false;
  Object.values(P.scopes).forEach(sc=>{const team=sc.sid==='team',d=team||sc.sid===S.sid?S:o[sc.sid];if(!d)return;
    const C={rows:new Map((d.rows||[]).map(x=>[x.id,x])),goals:new Map((d.goals||[]).map(x=>[x.id,x])),schedule:new Map((S.schedule||[]).map(x=>[x.id,x]))};
    d.tomb=d.tomb||{};const pdel=team?(S.pdel=S.pdel||{}):(d.pdel=d.pdel||{}),tomb=team?(S.tomb=S.tomb||{}):d.tomb,c=cnt[sc.sid]=cnt[sc.sid]||{};
    const bump=(coll,how)=>{const k=coll+'.'+how;c[k]=(c[k]||0)+1};
    const run=(op,call)=>{if(op.prof){d.profile=call?{...op.prof,u:now}:op.prof;ARR['prof:'+sc.sid]=now;bump('profile','upd');return}
      ARR[op.id]=now;   // SYNC-29: when it got here, by this device's clock
      const m=C[op.coll],had=m.has(op.id);
      if(op.del){if(call||op.pd){tomb[op.id]=call?now:op.del;pdel[op.id]=call?now:op.del}if(had){m.delete(op.id);bump(op.coll,'del')}return}
      let x=op.obj;if(call){const was={};(op.keys||[]).forEach(k=>{was[k]=call.versions.filter(v=>v.vals&&!jeq(v.vals[k],x[k])).map(v=>v.vals[k])});Object.assign(was,op.was||{});
        const fu={...(x.fu||{})};(op.keys||(op.all?Object.keys(body(x)):[])).forEach(k=>fu[k]=now);
        x={...x,fu,u:now,dev:DEV.id,pick:{by:me,dev:DEV.id,t:now,was,of:op.of||[]}};delete tomb[op.id]}
      m.set(op.id,x);bump(op.coll,had?'upd':'add')};
    sc.ops.forEach(op=>run(op));
    P.calls.filter(cl=>cl.sid===sc.sid).forEach(cl=>cl.versions[cl.pick].ops.forEach(op=>run(op,cl)));
    sc.srcs.forEach(s=>{Object.entries(s.sw.tomb||{}).forEach(([id,t])=>{if(!(tomb[id]>=t)&&!C.rows.has(id)&&!C.goals.has(id)){tomb[id]=t;ARR[id]=now}});
      Object.entries(s.sw.pdel||{}).forEach(([id,t])=>{if(!(pdel[id]>=t)&&!C.rows.has(id)&&!C.goals.has(id)){pdel[id]=t;ARR[id]=now}});
      d.dismissed=[...new Set([...(d.dismissed||[]),...(s.sw.dismissed||[])])]});
    if(team){S.schedule=[...C.schedule.values()];return}
    d.rows=[...C.rows.values()];
    const byEv=new Map();[...C.goals.values()].forEach(g=>{const p=byEv.get(g.event);if(!p||(g.u||0)>(p.u||0))byEv.set(g.event,g)});   // one goal per event, still
    [...C.goals.values()].forEach(g=>{if(byEv.get(g.event)!==g)tomb[g.id]=now});d.goals=[...byEv.values()];
    if(d!==S){o[sc.sid]=d;oth=true}});
  P.files.forEach(f=>Object.entries(f.mtomb||{}).forEach(([id,t])=>{S.tomb=S.tomb||{};if(!(S.tomb[id]>=t)&&![...(S.rows||[]),...(S.goals||[]),...(S.schedule||[])].some(x=>x.id===id)){S.tomb[id]=t;ARR[id]=now}}));
  if(oth)othersSave(o);
  // what each phone has, for "who's behind" (SYNC-15)
  // SYNC-29: a code with a gap keeps got back, so the next code from that device fills it in
  P.files.forEach(f=>{if(!f.dev||f.dev===DEV.id)return;const p=DEV.peers[f.dev]||{};
    DEV.peers[f.dev]={...p,name:f.who||p.name||'Another device',got:gapOf(f,P.files)?p.got||0:Math.max(p.got||0,f.sent||now),mergedAt:now,ver:f.ver||0,ack:Math.max(p.ack||0,f.got&&f.got[DEV.id]?+f.got[DEV.id]:0),
      sids:f.swimmers.map(s=>s.sid).filter(Boolean)}});
  saveDev();saveArr();persist();
  return cnt}
function planSummary(P,cnt){const r=roster(),nm=sid=>sid==='team'?'Team meets':(r.find(x=>x.sid===sid)||{p:{name:'?'}}).p.name,many=r.length>1||Object.keys(cnt).length>1,out=[];
  Object.entries(cnt).forEach(([sid,c])=>{const bits=[];['rows','goals','schedule'].forEach(k=>{const [one,more]=KIND[k],n=(x,w)=>x?`${x} ${w}`:'';
      bits.push(n(c[k+'.add'],c[k+'.add']>1?`new ${more}`:`new ${one}`),n(c[k+'.upd'],`${one} update${c[k+'.upd']>1?'s':''}`),n(c[k+'.del'],`${one} removal${c[k+'.del']>1?'s':''}`))});
    if(c['profile.upd'])bits.push('updated swimmer details');const b=bits.filter(Boolean);if(b.length)out.push((many?`${nm(sid)}: `:'')+b.join(', ')+'.')});
  const from=andList(P.files.map(f=>f.label));
  let s=out.length?`From ${from}: ${out.join(' ')}`:P.files.length?`Nothing new from ${from}. Everything in ${P.files.length>1?'them':'it'} is already here.`:'';
  if(P.calls.length)s+=` You made ${P.calls.length} call${P.calls.length>1?'s':''}.`;
  if(P.dup)s+=` Skipped ${P.dup} already here.`;if(P.bad)s+=` Skipped ${P.bad} that couldn't be read.`;
  if(P.notes.length)s+=' '+P.notes.slice(0,3).join(' ')+(P.notes.length>3?` And ${P.notes.length-3} more.`:'');
  P.away.forEach(n=>{s+=P.files.length===1&&P.files[0].swimmers.length===1?` This file is for ${n}, who isn't on this device, so nothing was loaded. To add ${n}, open Swimmers, tap Add a swimmer, then From a file.`:` This file also has ${n}, who isn't on this device. Skipped.`});   // SYNC-08
  P.skipped.forEach(t=>s+=' '+t);
  P.gap.forEach(f=>{const w=f.who||'the other device';s+=` Some earlier changes from ${w} aren’t in this code. On ${w}, show the code again and tap Show everything.`});   // SYNC-29
  if(P.newer)s+=` ${P.files.find(f=>f.ver===P.newer)?.label||'The other device'} has a newer Shark Chase (Version ${P.newer}). Open the app online to update.`;   // REL-18
  return s.trim()}

// ----- loading: one or several files (SYNC-09), straight in when nothing needs a call -----
let PLAN=null,PENDING_FILES=[];
function runCheck(list){PLAN=buildPlan(list);if(PLAN.calls.length){openReview();return PLAN}finishLoad();return PLAN}
function finishLoad(){const P=PLAN;if(!P)return;
  // a load that only touches one other swimmer opens them (as before)
  const cnt=applyPlan(P),sids=Object.keys(P.scopes).filter(x=>x!=='team');
  let msg=planSummary(P,cnt);PLAN=null;PENDING_FILES=[];renderFiles();
  if(sids.length===1&&sids[0]!==S.sid&&roster().some(x=>x.sid===sids[0]))switchTo(sids[0]);else renderAll();
  $('s-result').hidden=false;$('s-result').textContent=msg;
  $('s-sendback').hidden=!P.calls.length||!P.files.some(f=>f.dev&&f.dev!==DEV.id);
  if(!$('s-sendback').hidden){const ph=P.files.filter(f=>f.dev&&f.dev!==DEV.id);$('s-sendback').textContent=`Send to ${andList(ph.map(f=>f.who.replace(/['’]s\s+(phone|device|ipad|tablet|computer|laptop)$/i,'').replace(/\s+phone$/i,'')||f.tag))}`;$('s-sendback').dataset.peers=ph.map(f=>f.dev).join(',')}
  applyAccess();toast(msg.length>90?'Changes loaded. Details are on the Sync screen.':msg||'Nothing new.',hasUndo()&&Object.values(cnt).some(c=>Object.keys(c).length)?undoLoad:null)}
// the old single-file entry point: a file object straight from a phone (tests and Team use it)
function handleIncoming(obj){runCheck([normFile(obj)]);return PLAN}

// ----- the review (SYNC-12 phone, SYNC-13 computer) -----
let RVTAB='calls';
function openReview(){RVTAB='calls';renderReview();$('rv').showModal();$('rv-h').focus()}
const phoneTxt=ph=>ph.map(p=>p==='you'?'Yours':p.tag).join(' · ');
function renderReview(){const P=PLAN,r=roster(),nm=sid=>sid==='team'?'Team meets':(r.find(x=>x.sid===sid)||{p:{name:'?'}}).p.name,col=sid=>(r.find(x=>x.sid===sid)||{}).col||'#ddd';
  const nClean=Object.values(P.scopes).reduce((n,s)=>n+s.ops.length,0);
  $('rv-sub').textContent=`From ${andList(P.files.map(f=>f.label))}. ${nClean} change${nClean===1?'':'s'} come${nClean===1?'s':''} in on ${nClean===1?'its':'their'} own; ${P.calls.length} need${P.calls.length===1?'s':''} a call.`;
  $('rv-t1').textContent=`Needs a call (${P.calls.length})`;$('rv-t2').textContent=`Everything coming in (${nClean})`;
  $('rv-t1').setAttribute('aria-selected',RVTAB==='calls');$('rv-t2').setAttribute('aria-selected',RVTAB!=='calls');$('rv-auto').hidden=RVTAB!=='calls';
  const groups=[...new Set(P.calls.map(c=>c.sid))],wide=WIDE.matches,box=$('rv-body');
  if(RVTAB!=='calls'){const items=Object.values(P.scopes).flatMap(sc=>sc.ops.map(op=>({sid:sc.sid,op})));
    const txt=({sid,op})=>op.prof?`${nm(sid)}'s details`:op.del?`Remove ${itemName(op.coll,(allDocs()[sid]||S)[op.coll]?.find?.(x=>x.id===op.id)||{event:'',meet:'an item'})}`:
      `${op.isNew?'New':'Updated'} ${KIND[op.coll][0]}: ${op.coll==='rows'?`${op.obj.event} ${op.obj.time} · ${op.obj.meet||'—'}, ${op.obj.date}`:op.coll==='goals'?`${op.obj.event} ${goalTxt(op.obj)}`:itemName(op.coll,op.obj)}`;
    box.innerHTML=items.length?[...new Set(items.map(i=>i.sid))].map(sid=>`<section class="rv-g"><h4 class="rv-gh">${sid==='team'?'':tav(nm(sid),col(sid))}${esc(nm(sid))} · ${items.filter(i=>i.sid===sid).length}</h4><ul class="rv-clean">${items.filter(i=>i.sid===sid).map(i=>`<li>${esc(txt(i))}${i.op.phones&&i.op.phones.length?`<small>${esc(phoneTxt(i.op.phones))}</small>`:''}</li>`).join('')}</ul></section>`).join(''):'<p class="hint">Nothing else is coming in.</p>';return}
  const nDel=P.calls.filter(c=>c.kind==='del').length;
  const bulk=nDel>=5?`<div class="rv-bulk notice"><span>${P.files.length>1?'These files delete':'This file deletes'} ${nDel} swims, goals or meets from this device.</span><span><button type="button" class="btn" data-bulk="0">Delete them</button><button type="button" class="btn" data-bulk="1">Keep them</button></span></div>`:'';   // SYNC-18
  if(!wide){box.innerHTML=bulk+groups.map(sid=>{const cs=P.calls.filter(c=>c.sid===sid);
    return`<section class="rv-g"><h4 class="rv-gh">${sid==='team'?'':tav(nm(sid),col(sid))}${esc(nm(sid))} · ${cs.length} call${cs.length>1?'s':''}</h4>${cs.map(c=>`<fieldset class="rv-c"><legend><b>${esc(c.what)}</b><span>${esc(c.why)}</span></legend>
      ${c.versions.map((v,j)=>`<label class="rv-v"><input type="radio" name="rvc-${c.i}" value="${j}"${c.pick===j?' checked':''} data-c="${c.i}"><span><b>${esc(v.label)}</b>${v.phones.length?`<small>${esc(phoneTxt(v.phones))}</small>`:''}</span></label>`).join('')}</fieldset>`).join('')}</section>`}).join('');return}
  // computer: a grid, one column per phone; cells with the same version light up together
  const cols=['you',...P.files],when=t=>{if(!t)return'';const d=new Date(t);return`${MN[d.getMonth()]} ${d.getDate()}, ${d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`};
  box.innerHTML=bulk+`<div class="rv-grid"><table><thead><tr><th scope="col" class="rv-what">What</th>${cols.map(f=>`<th scope="col">${f==='you'?'Yours':`${esc(f.label)}<small>${esc(when(f.sent))}</small>`}</th>`).join('')}</tr></thead><tbody>${groups.map(sid=>{const cs=P.calls.filter(c=>c.sid===sid);
    return`<tr class="rv-grow"><th colspan="${cols.length+1}" scope="rowgroup">${sid==='team'?'':tav(nm(sid),col(sid))}${esc(nm(sid))} · ${cs.length} call${cs.length>1?'s':''}</th></tr>`+cs.map(c=>`<tr><th scope="row" class="rv-what"><b>${esc(c.what)}</b><small>${esc(c.why)}</small>${c.versions.filter(v=>!v.phones.length).map(v=>{const j=c.versions.indexOf(v);return`<button type="button" class="rv-extra" data-c="${c.i}" data-v="${j}" aria-pressed="${c.pick===j}">${esc(v.label)}</button>`}).join('')}</th>${cols.map(f=>{const j=c.versions.findIndex(v=>v.phones.includes(f));
      return`<td>${j<0?'<span class="rv-none">—</span>':`<button type="button" class="rv-cell${c.pick===j?' on':''}" data-c="${c.i}" data-v="${j}" aria-pressed="${c.pick===j}">${esc(c.versions[j].label)}</button>`}</td>`}).join('')}</tr>`).join('')}).join('')}</tbody></table></div>`}
$('rv').addEventListener('change',e=>{const i=e.target.dataset.c;if(i==null)return;PLAN.calls[+i].pick=+e.target.value});
$('rv').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){PLAN.calls[+b.dataset.c].pick=+b.dataset.v;renderReview();return}
  const k=e.target.closest('[data-bulk]');if(k){PLAN.calls.forEach(c=>{if(c.kind==='del')c.pick=+k.dataset.bulk});renderReview()}});
$('rv-t1').addEventListener('click',()=>{RVTAB='calls';renderReview()});$('rv-t2').addEventListener('click',()=>{RVTAB='all';renderReview()});
$('rv-auto').addEventListener('click',()=>{PLAN.calls.forEach(c=>c.pick=c.def);$('rv').close();finishLoad()});
$('rv-save').addEventListener('click',()=>{$('rv').close();finishLoad()});
// SYNC-12: nothing is left pending; Cancel drops the files
$('rv-cancel').addEventListener('click',()=>{$('rv').close();PLAN=null;PENDING_FILES=[];renderFiles();$('s-result').hidden=false;$('s-result').textContent='Nothing was loaded. Open the files again to check them.'});
$('rv').addEventListener('cancel',e=>{e.preventDefault();$('rv-cancel').click()});
WIDE.addEventListener('change',()=>{if($('rv').open)renderReview()});

// ----- the files waiting to be checked (SYNC-09) -----
function renderFiles(){const L=PENDING_FILES,box=$('s-flist');if(!box)return;
  box.innerHTML=L.map((x,i)=>`<li><span><b>${esc(x.f.who||x.f.name||'Pasted text')}</b><small>${x.f.sent?`sent ${esc(shortDate(x.f.sent))}, ${new Date(x.f.sent).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:esc(x.f.name)}</small></span><button type="button" class="s-fx" data-i="${i}" aria-label="Remove ${esc(x.f.name||'file')}">×</button></li>`).join('');
  box.hidden=!L.length;$('s-check').hidden=!L.length;$('s-check').textContent=`Check ${L.length} file${L.length===1?'':'s'}`;$('s-fpick').textContent=L.length?'+ Add another file':'Choose files'}
$('s-flist').addEventListener('click',e=>{const b=e.target.closest('.s-fx');if(!b)return;PENDING_FILES.splice(+b.dataset.i,1);renderFiles()});
$('s-check').addEventListener('click',()=>{$('e-sync').textContent='';if(PENDING_FILES.length)runCheck(PENDING_FILES.map(x=>x.f))});
$('s-sendback').addEventListener('click',()=>{const ids=($('s-sendback').dataset.peers||'').split(',').filter(Boolean);document.querySelectorAll('#s-phones input').forEach(i=>i.checked=ids.includes(i.value));swFromDevices(true);sxOpen('send')});
$('s-undo').addEventListener('click',undoLoad);

// ----- who's behind (SYNC-15) -----
function sinceFor(p){return Math.max(p.ack||0,p.sentAt||DEV.sentAt||0)}
function behindOf(p){if(!S)return{n:0,swims:0};const since=sinceFor(p),docs=allDocs(),ids=p.sids&&p.sids.length?p.sids.filter(id=>docs[id]):Object.keys(docs);let n=0,swims=0;
  ids.forEach(id=>{const d=docs[id];(d.rows||[]).forEach(r=>{if(r.dev===DEV.id&&(r.u||0)>since){n++;if((r.c||0)>since)swims++}});(d.goals||[]).forEach(g=>{if(g.dev===DEV.id&&(g.u||0)>since)n++})});
  (S.schedule||[]).forEach(m=>{if(m.dev===DEV.id&&(m.u||0)>since)n++});return{n,swims,since}}
function peerList(){return Object.entries(DEV.peers).map(([id,p])=>({id,p,...behindOf(p)})).sort((a,b)=>(b.p.mergedAt||0)-(a.p.mergedAt||0))}
const phName=n=>/^(another|the other) (phone|device)$/i.test(n||'')?'the other device':n;
const devSw=p=>{if(!multi())return'';const r=roster(),n=(p.sids||[]).map(id=>(r.find(x=>x.sid===id)||{p:{}}).p.name).filter(Boolean);return n.length?esc(andList(n))+' · ':''};   // SYNC-22
function renderPhones(){const L=peerList(),box=$('s-phones');$('s-phonebox').hidden=!L.length;if(!L.length)return;
  const keep=new Set([...box.querySelectorAll('input:checked')].map(i=>i.value)),fresh=!box.dataset.n||+box.dataset.n!==L.length;box.dataset.n=L.length;
  box.innerHTML=L.map(x=>`<label class="wchk s-ph"><input type="checkbox" value="${esc(x.id)}"${(fresh?x.n>0:keep.has(x.id))?' checked':''}><span><b>${esc(x.p.name||'Another device')}</b><small>${devSw(x.p)}${x.n?`${x.n} change${x.n>1?'s':''} ${x.since?`since ${esc(shortDate(x.since))}`:'not sent yet'}`:'has your changes'}</small></span></label>`).join('')}
$('s-behind').addEventListener('click',e=>{e.preventDefault();const L=peerList();document.querySelectorAll('#s-phones input').forEach(i=>i.checked=(L.find(x=>x.id===i.value)||{}).n>0);swFromDevices(true)});
