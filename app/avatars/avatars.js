// ----- Beast mode avatars -----
const AV={
  bear:{name:'Grizzly',kind:'The Powerhouse',tag:'Explodes off the blocks and overpowers the water.',type:'Speed',
    stats:[['Start',5],['Top speed',5],['Power',4],['Endurance',2]],best:['50 Free','100 Free'],
    pow:[['Explosive start','first one off the blocks and off every wall.'],['All-out speed','built for short races where every tenth counts.'],['Closer','turns a tight finish into a win.']],
    fact:'Real grizzlies can charge at up to 35 mph in short bursts.',art:'__BEARART__'},
  orca:{name:'Orca',kind:'The Distance Hunter',tag:'Never stops. Never slows. Gets stronger every lap.',type:'Middle distance',
    stats:[['Endurance',5],['Pacing',5],['Top speed',4],['Power',4]],best:['200 Free','200 IM'],
    pow:[['Negative splits','faster at the end of the race than the start.'],['Relentless pace','wears the competition down lap after lap.'],['Strong turns','every wall is a chance to gain ground.']],
    fact:'Orcas can travel up to 100 miles in a day, and great white sharks clear out when orcas show up.',art:'__ORCAART__'}};
AV.badger={name:'Honey',kind:'The Fighter',tag:'Never backs down. Fights for every hundredth.',type:'Gritty 100s',
  stats:[['Intensity',5],['Start',5],['Power',5],['Endurance',1]],best:['100 Fly','100 Breast','100 Back'],
  pow:[['All gas','no pacing, just go from the first stroke.'],['Fearless','bigger, faster swimmers in the next lane? Doesn\'t care.'],['Digs in','when the last 25 hurts, Honey swims harder.']],
  fact:'Honey badgers raid beehives for honey and shrug off stings that would stop almost anything else.',art:'__BADGERART__'};
AV.turtle={name:'Turtle',kind:'The Long Hauler',tag:'Steady and strong. Swims for days and never quits.',type:'Distance',
  stats:[['Endurance',5],['Pacing',5],['Strength',4],['Top speed',2]],best:['500 Free','400 IM'],
  pow:[['Steady stroke','the same pace on the last lap as the first.'],['Built strong','armored shell and flippers made for the long haul.'],['Goes the distance','the longer the race, the better it gets.']],
  fact:'Green sea turtles swim more than 1,000 miles across the ocean to get back to the beach where they hatched.',art:'__TURTLEART__'};
// "Best for": a swimming type and its events, none longer than the 500 Free (CHASE-15)
const bestLine=k=>`${AV[k].type}: ${AV[k].best.join(', ')}`;
// the four beasts, sprint to distance (CHASE-15); with no beast picked, Grizzly for 50s and 100s, Orca for longer (CHASE-14)
const BEASTS=['bear','badger','orca','turtle'];
let AVOPEN='bear';
function setAvatar(k){$('f-avatar').value=k;document.querySelectorAll('#gs .avcard').forEach(c=>c.setAttribute('aria-checked',c.dataset.av===k))}
// opened from the pick sheet (a modal dialog, GOAL-10): the page moves into that dialog so it shows on top, and back after
let AVHOME=null,AVCTX=null,AVFROM=null;
// ctx: {cur:()=>the beast picked now, pick:k=>…, fe:' for the 100 Free' or ''}; the sheet's "Meet Honey ›" and Swimmers' (CHASE-14)
function showAv(k,ctx){const a=AV[k],o=BEASTS[(BEASTS.indexOf(k)+1)%BEASTS.length];AVOPEN=k;if(ctx){AVCTX=ctx;AVFROM=document.activeElement}{const pg=$('avpage'),d=document.querySelector('dialog[open]');AVHOME=AVHOME||pg.parentNode;if(d&&pg.parentNode!==d)d.append(pg)}
  $('av-art').innerHTML=a.art;$('av-kind').textContent=a.kind;$('av-h').textContent=a.name;$('av-tag').textContent=a.tag;
  $('av-stats').innerHTML=a.stats.map(([n,v])=>`<div class="av-stat"><span>${n}</span><span class="av-pips" role="img" aria-label="${n}: ${v} out of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span></div>`).join('');
  $('av-best').innerHTML=`<span class="av-type">${a.type}</span>`+a.best.map(e=>`<span>${e}</span>`).join('');
  $('av-pow').innerHTML=a.pow.map(([b,t])=>`<li><b>${b}:</b> ${t}</li>`).join('');
  $('av-fact').textContent=a.fact;
  const c=AVCTX||{cur:()=>$('f-avatar').value,fe:''},chosen=c.cur()===k;$('av-choose').hidden=!!c.ro;$('av-choose').textContent=chosen?`✓ ${a.name} is your beast${c.fe}`:`Choose ${a.name}${c.fe}`;$('av-choose').setAttribute('aria-pressed',chosen);
  $('av-other').textContent=`See ${AV[o].name} (${AV[o].kind.replace('The ','')}) ›`;
  const pg=$('avpage');pg.hidden=false;pg.scrollTop=0;document.body.style.overflow='hidden';$('av-h').focus({preventScroll:true})}
function closeAv(){$('avpage').hidden=true;if(AVHOME&&$('avpage').parentNode!==AVHOME)AVHOME.append($('avpage'));document.body.style.overflow='';const f=AVFROM;AVFROM=null;f&&f.isConnected&&f.focus({preventScroll:true})}
// the goal sheet: a tap picks the beast for this event (CHASE-14); "Meet Honey ›" opens its page
document.querySelectorAll('.avcard').forEach(c=>c.addEventListener('click',()=>{setAvatar(c.dataset.av);if(typeof beastHint==='function')beastHint()}));
$('av-meet').addEventListener('click',()=>showAv($('f-avatar').value,{cur:()=>$('f-avatar').value,pick:k=>{setAvatar(k);beastHint()},fe:typeof EV!=='undefined'&&EV?` for the ${EV}`:''}));
$('av-back').addEventListener('click',closeAv);
$('av-choose').addEventListener('click',()=>{AVCTX&&AVCTX.pick(AVOPEN);showAv(AVOPEN);setTimeout(closeAv,450)});
$('av-other').addEventListener('click',()=>showAv(BEASTS[(BEASTS.indexOf(AVOPEN)+1)%BEASTS.length]));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('avpage').hidden)closeAv()});

// The swimmer picks one beast (profile.beast, CHASE-14) and can pick another per event with its goal. No beast picked:
// 50s and 100s get the Grizzly, longer races the Orca.
function distBeast(ev){const d=parseInt(ev,10)||0;return d<=100?'bear':'orca'}
function myBeast(){const b=typeof S!=='undefined'&&S&&S.profile&&S.profile.beast;return BEASTS.includes(b)?b:null}
function defaultBeast(ev){return myBeast()||distBeast(ev)}
// a goal's beast is the event's own when it was picked for it (bown), or, on goals saved before CHASE-14 (no bown),
// when it differs from the distance default: those goals stored the default whether or not the swimmer chose it
function ownBeast(g){if(!g||!BEASTS.includes(g.beast))return null;if('bown' in g)return g.bown?g.beast:null;return g.beast!==distBeast(g.event)?g.beast:null}
const goalRec=ev=>(typeof S!=='undefined'&&S&&S.goals||[]).find(x=>x.event===ev);
function beastFor(ev){return ownBeast(goalRec(ev))||defaultBeast(ev)}
// what a goal saves: the beast and whether it is the event's own (kept when a goal is replaced)
function beastRec(ev,k){if(!k){const o=ownBeast(goalRec(ev));return{beast:o||defaultBeast(ev),bown:o?1:0}}return{beast:k,bown:k!==defaultBeast(ev)?1:0}}
