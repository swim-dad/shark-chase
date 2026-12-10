// ----- sample swimmer -----
// "Nitro", a made-up 13-year-old boy, so people can explore before entering their own swimmer.
// Built relative to today, so he is always 13 (turned 13 about five months ago), his older races
// fall in the 11-12 age group, recent ones in 13-14, and his meets are always coming up.
// Picked to show every state: GOAT (50 Free, 50 Back), Beast (100 Free bear, 500 Free orca, 100 Back with a 5% beast range,
// 100 Fly bear), close behind the shark (200 Free) and far behind (100 Breast, 200 IM), with goals on
// a USA level, NY Sectionals, his own time and a custom cut set; DQ/NS, relay splits and a note to check.
// Every row id starts with "smp-" so the app can tell sample races from ones a person adds.
function sampleState(){
  const DAY0=864e5,at=off=>new Date(T+off*DAY0);
  const txt=off=>{const d=at(off);return`${MN[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`};
  const iso=off=>at(off).toISOString().slice(0,10);
  const range=(a,b)=>{const x=at(a),y=at(b);return x.getUTCMonth()===y.getUTCMonth()?`${MN[x.getUTCMonth()]} ${x.getUTCDate()}–${y.getUTCDate()}, ${y.getUTCFullYear()}`:`${MN[x.getUTCMonth()]} ${x.getUTCDate()}–${MN[y.getUTCMonth()]} ${y.getUTCDate()}, ${y.getUTCFullYear()}`};
  let by=today.getFullYear()-13,bm=today.getMonth()+1-5;if(bm<1){bm+=12;by--}
  // [days ago, meet, type, [[event, time, note?], ...]]
  const MEETS=[
    [520,'Summer League Meet 1','Summer league',[['50 Free','31.85'],['50 Back','39.40'],['50 Breast','45.10'],['50 Fly','DQ','Kick on his back off the wall']]],
    [505,'Summer League Champs','Summer league',[['50 Free','31.20'],['50 Back','38.20'],['100 Free','1:12.40'],['200 FR-R (Split)','30.10']]],
    [430,'Fall Classic','Club meet',[['100 Free','1:10.20'],['100 Back','1:20.50'],['100 Breast','1:31.80'],['200 Free','2:34.60']]],
    [395,'Turkey Invitational','Club meet',[['50 Free','30.40'],['100 Fly','1:24.30'],['200 IM','2:52.80'],['500 Free','7:05.30','First 500!']]],
    [360,'Winter Open','Club meet',[['100 Free','1:08.10'],['200 Free','2:30.20'],['100 Back','1:18.90'],['100 Breast','1:30.10']]],
    [320,'Age Group Champs','Club championship',[['50 Free','29.80'],['100 Free','1:06.90'],['100 Back','1:17.10'],['200 IM','2:47.20'],['500 Free','6:52.40']]],
    [290,'Spring Splash','Club meet',[['100 Fly','1:20.10'],['200 Free','2:27.90'],['100 Breast','1:28.70'],['50 Back','36.80'],['400 IM','NS']]],
    [200,'Summer League Meet 3','Summer league',[['50 Free','29.10'],['50 Breast','42.20'],['50 Fly','35.80'],['50 Back','35.90'],['200 MED-R (Breast)','41.50']]],
    [175,'Summer League Champs','Summer league',[['50 Free','28.70'],['100 Free','1:04.60'],['50 Fly','34.90'],['200 FR-R (Anchor)','27.90']]],
    [90,'Fall Kickoff','Club meet',[['100 Free','1:03.10'],['200 Free','2:20.40'],['100 Back','1:15.20'],['100 Fly','1:16.90'],['200 IM','2:39.80']]],
    [62,'Harvest Invitational','Club meet',[['50 Free','27.90'],['500 Free','6:24.70'],['100 Breast','1:26.10'],['200 Free','2:17.80']]],
    [40,'Thanksgiving Classic','Club meet',[['100 Free','1:01.70'],['100 Back','1:13.80'],['100 Fly','1:14.90'],['200 IM','2:35.40'],['50 Back','33.10']]],
    [24,'v. Riverside','HS dual',[['50 Free','27.40'],['100 Free','1:00.80'],['200 FR-R (Split)','26.10'],['100 Breast','1:24.60','Coach\'s watch, confirm with results']]],
    [12,'v. Lakeview','HS dual',[['200 Free','2:15.30'],['500 Free','6:18.00'],['100 Back','1:12.90'],['100 Fly','1:13.80'],['200 IM','DQ','One-hand touch on breast']]],
    [5,'Holiday Invitational','HS invitational',[['200 IM','2:33.10'],['100 Free','1:01.20'],['50 Free','27.55']]]];
  let n=0;const rows=[];
  MEETS.forEach(([ago,meet,type,list])=>list.forEach(([event,time,note])=>rows.push({id:'smp-'+String(++n).padStart(3,'0'),date:txt(-ago),event,meet,type,time,note:note||''})));
  const g=(event,shark,sharkLabel,target,byOff,start,focus,beast,beastPct)=>({id:'smp-g-'+event.replace(/\s+/g,'-'),event,shark,sharkLabel,target,by:iso(byOff),start,focus,beast,beastPct,created:iso(-45)});
  const goals=[
    g('50 Free','BB','USA BB','27.69',40,'27.90','Fast reaction off the blocks','bear',3),
    g('100 Free','BB','USA BB','1:00.29',40,'1:01.70','Hold the stroke rate on the second 50','bear',3),
    g('200 Free','sect','NY Sectionals','2:11.00',68,'2:17.80','Even splits: second 100 within 3 seconds of the first','orca',3),
    g('500 Free','sect','NY Sectionals','6:10.00',68,'6:24.70','Count strokes, steady pace','orca',3),
    g('100 Back','time','Your own time','1:10.00',54,'1:13.80','Long pullout off every wall','bear',5),
    g('100 Fly','c:club','Club champs cuts','1:12.00',82,'1:14.90','Breathe every other stroke','bear',3),
    g('200 IM','BB','USA BB','2:26.69',82,'2:35.40','Strong breaststroke leg','orca',3)];
  goals[2].dream='2:00.00';  // GOAL-17: a dream rung at the top of the 200 Free ladder
  const schedule=[
    {id:'smp-m1',date:txt(-12),start:'4:30 PM',meet:'v. Lakeview',type:'HS dual',where:'Lakeview High School',home:false,url:''},
    {id:'smp-m2',date:txt(-5),start:'9:00 AM',meet:'Holiday Invitational',type:'HS invitational',where:'Central Aquatic Center',home:false,url:''},
    {id:'smp-m3',date:txt(6),start:'4:30 PM',meet:'v. Hillcrest',type:'HS dual',where:'Hillcrest High School',home:false,url:''},
    {id:'smp-m4',date:txt(13),start:'4:30 PM',meet:'v. Northside',type:'HS dual',where:'Home pool',home:true,url:''},
    {id:'smp-m5',date:txt(20),start:'8:30 AM',meet:'Winter Invitational',type:'HS invitational',where:'Central Aquatic Center',home:false,url:''},
    {id:'smp-m6',date:txt(34),start:'4:30 PM',meet:'v. Eastport',type:'HS dual',where:'Home pool',home:true,url:''},
    {id:'smp-m7',date:txt(48),start:'',meet:'Club Champs Qualifier',type:'Club meet',where:'',home:false,url:''},
    {id:'smp-m8',date:range(66,68),start:'',meet:'Sectionals',type:'HS championship',where:'Central Aquatic Center',home:false,url:''}];
  return{v:1,sid:newSid(),sample:true,profile:{name:'Nitro',birth:`${by}-${String(bm).padStart(2,'0')}`,sex:'boys',state:'ny',customCuts:null,course:'SCY',target:'B',
      sharks:[{id:'club',label:'Club champs cuts',cuts:{'50 Free':'27.00','100 Free':'59.50','100 Back':'1:10.50','100 Fly':'1:12.00','200 IM':'2:30.00'}}],
      beastPct:3,created:new Date().toISOString(),u:Date.now()},
    rows,goals,schedule,dismissed:[],tomb:{},lastBackup:Date.now(),dirty:0}}
// SAMPLE-06: two lighter made-up teammates, so families and coaches can see Team and the grown-up comparisons.
// Jet (a girl, turned 11 about two months ago, club meets) and Blaze (a boy of 16, high school meets). Nitro opens first.
function sampleMates(){const DAY0=864e5,at=off=>new Date(T+off*DAY0);
  const txt=off=>{const d=at(off);return`${MN[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`},iso=off=>at(off).toISOString().slice(0,10);
  const born=(age,ago)=>{let y=today.getFullYear()-age,m=today.getMonth()+1-ago;if(m<1){m+=12;y--}return`${y}-${String(m).padStart(2,'0')}`};
  const mk=(sid,tag,name,birth,sex,meets,goals)=>{let n=0;const rows=[];
    meets.forEach(([ago,meet,type,list])=>list.forEach(([event,time,note])=>rows.push({id:`smp-${tag}-${String(++n).padStart(3,'0')}`,date:txt(-ago),event,meet,type,time,note:note||''})));
    return{v:1,sid,sample:true,profile:{name,birth,sex,state:'ny',customCuts:null,course:'SCY',target:'B',sharks:[],beastPct:3,created:new Date().toISOString(),u:Date.now()},
      rows,goals:goals.map(([event,shark,sharkLabel,target,byOff,start,focus,beast])=>({id:`smp-${tag}-g-${event.replace(/\s+/g,'-')}`,event,shark,sharkLabel,target,by:iso(byOff),start,focus,beast,beastPct:3,created:iso(-30)})),
      dismissed:[],tomb:{},lastBackup:Date.now(),dirty:0}};
  return[mk(newSid(),'j','Jet',born(11,2),'girls',[
      [150,'Fall Classic','Club meet',[['50 Free','34.80'],['100 Free','1:16.40'],['50 Back','40.10']]],
      [90,'Fall Kickoff','Club meet',[['50 Free','33.60'],['100 Free','1:14.20'],['50 Back','39.20'],['100 IM','1:27.30']]],
      [62,'Harvest Invitational','Club meet',[['50 Free','32.90'],['50 Breast','44.80'],['100 IM','1:25.10']]],
      [40,'Thanksgiving Classic','Club meet',[['50 Free','32.10'],['100 Free','1:11.00'],['50 Back','38.20']]]],
      [['50 Free','BB','USA BB','31.69',48,'32.90','Breakout before the flags','bear'],['100 Free','time','Your own time','1:10.00',48,'1:11.00','Strong last 25','bear']]),
    mk(newSid(),'b','Blaze',born(16,7),'boys',[
      [430,'Winter Open','Club meet',[['50 Free','24.60'],['100 Free','54.10'],['200 Free','1:59.40']]],
      [24,'v. Riverside','HS dual',[['50 Free','23.90'],['100 Free','52.80'],['100 Fly','58.90']]],
      [12,'v. Lakeview','HS dual',[['200 Free','1:55.60'],['100 Fly','58.10']]],
      [5,'Holiday Invitational','HS invitational',[['50 Free','23.40'],['100 Free','51.60'],['200 Free','1:53.20'],['100 Fly','57.40']]]],
      [['100 Free','AA','USA AA','50.99',68,'52.80','Hold the kick on the way home','bear'],['200 Free','AAA','USA AAA','1:46.89',68,'1:55.60','Negative split','orca']])]}
// Nitro, open, with his teammates on the phone (SAMPLE-06)
function sampleLoad(){const s=sampleState(),mates=sampleMates();if(!save(s))return null;
  const o={};mates.forEach(m=>o[m.sid]=m);if(!othersSave(o)){try{localStorage.removeItem(KEY)}catch(x){}return null}
  teamSave({order:[s.sid,...mates.map(m=>m.sid)],col:{[s.sid]:0,...Object.fromEntries(mates.map((m,i)=>[m.sid,i+1]))},next:mates.length+1});return s}
// the New GOAT banner remembers what it showed; a fresh or reset sample starts over
const goatsForget=()=>{try{localStorage.removeItem('sharkchase.goats')}catch(x){}};
const sampleOwn=()=>S&&S.sample?[S,...Object.values(othersGet())].reduce((n,d)=>n+(d.rows||[]).filter(r=>!String(r.id).startsWith('smp-')).length,0):0;
function sampleUI(){const s=load();$('sb-where').textContent=/iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent)?'phone':'device';$('sample-box').hidden=!!s;$('samplebar').hidden=!(s&&s.sample);
  const b=$('sb-erase'),r=$('sb-reset');delete b.dataset.armed;delete r.dataset.armed;b.textContent='Erase sample';r.textContent='Reset sample'}
// put Nitro back the way he started (asks for a second tap if races of your own would be lost)
$('sb-reset').addEventListener('click',()=>{const r=$('sb-reset'),own=sampleOwn();
  if(own&&!r.dataset.armed){r.dataset.armed=1;r.textContent=`Tap again to reset, removing ${own} race${own===1?'':'s'} you added`;return}
  teamForget();const s=sampleLoad();if(!s)return;goatsForget();fill(s.profile);afterSetup(s);sampleUI();window.scrollTo(0,0);
  toast('Nitro and his teammates are back to their original races, goals and meets.')});
$('f-sample').addEventListener('click',()=>{if(load())return;teamForget();const s=sampleLoad();
  if(!s){err('e-restore','This browser is blocking storage, so the sample could not be loaded. Try turning off private browsing.');return}
  goatsForget();$('s-erased').hidden=true;fill(s.profile);history.replaceState(null,'','#home');afterSetup(s);sampleUI();
  toast('Nitro is a sample swimmer. Look around, then erase him from the yellow bar when you\'re ready.')});
$('sb-erase').addEventListener('click',()=>{const b=$('sb-erase'),own=sampleOwn();
  if(own&&!b.dataset.armed){b.dataset.armed=1;b.textContent=`Tap again to erase, including ${own} race${own===1?'':'s'} you added`;return}
  try{localStorage.removeItem(KEY)}catch(x){}goatsForget();teamForget();S=null;
  $('main').hidden=true;delete document.body.dataset.view;$('app').hidden=false;$('ready').hidden=true;$('setup').hidden=false;$('launch').hidden=true;document.body.style.overflow='';
  fill({});history.replaceState(null,'',location.pathname);sampleUI();$('s-erased').hidden=false;window.scrollTo(0,0);$('f-name').focus({preventScroll:true})});
