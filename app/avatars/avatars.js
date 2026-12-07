// ----- Beast mode avatars -----
const AV={
  bear:{name:'Grizzly',kind:'The Sprinter',tag:'Explodes off the blocks and owns the first 25.',
    stats:[['Start',5],['Top speed',5],['Power',4],['Endurance',2]],best:['50 Free','100 Free','100 Fly','100 Breast'],
    pow:[['Explosive start','first one off the blocks and off every wall.'],['All-out speed','built for short races where every tenth counts.'],['Closer','turns a tight finish into a win.']],
    fact:'Real grizzlies can charge at up to 35 mph in short bursts.',art:'__BEARART__'},
  orca:{name:'Orca',kind:'The Distance Hunter',tag:'Never stops. Never slows. Gets stronger every lap.',
    stats:[['Endurance',5],['Pacing',5],['Top speed',4],['Power',4]],best:['200 Free','500 Free','200 IM','400 IM'],
    pow:[['Negative splits','faster at the end of the race than the start.'],['Relentless pace','wears the competition down lap after lap.'],['Strong turns','every wall is a chance to gain ground.']],
    fact:'Orcas can travel up to 100 miles in a day, and great white sharks clear out when orcas show up.',art:'__ORCAART__'}};
AV.badger={name:'Honey',kind:'The Fearless Sprinter',tag:'All-out from the first stroke. Zero fear, all fight.',
  stats:[['Intensity',5],['Start',5],['Power',5],['Endurance',1]],best:['50 Free','50 Fly','100 Fly','100 Back'],
  pow:[['All gas','no pacing, just go from the first stroke.'],['Fearless','bigger, faster swimmers in the next lane? Doesn\'t care.'],['Never backs down','fights for every hundredth all the way to the wall.']],
  fact:'Honey badgers raid beehives for honey and shrug off stings that would stop almost anything else.',art:'__BADGERART__'};
AV.turtle={name:'Turtle',kind:'The Long Hauler',tag:'Steady and strong. Swims for days and never quits.',
  stats:[['Endurance',5],['Pacing',5],['Strength',4],['Top speed',2]],best:['500 Free','1000 Free','1650 Free','400 IM'],
  pow:[['Steady stroke','the same pace on the last lap as the first.'],['Built strong','armored shell and flippers made for the long haul.'],['Goes the distance','the longer the race, the better it gets.']],
  fact:'Green sea turtles swim more than 1,000 miles across the ocean to get back to the beach where they hatched.',art:'__TURTLEART__'};
// the four beasts, sprint to distance (CHASE-04); the default stays the two originals: Grizzly for 50s and 100s, Orca for longer
const BEASTS=['bear','badger','orca','turtle'];
let AVOPEN='bear';
function setAvatar(k){$('f-avatar').value=k;document.querySelectorAll('.avcard').forEach(c=>c.setAttribute('aria-checked',c.dataset.av===k))}
// opened from the pick sheet (a modal dialog, GOAL-10): the page moves into that dialog so it shows on top, and back after
let AVHOME=null;
// The beast-mode aura (LOOK-13) is an SVG filter that takes a phone up to a second to paint. Opening a beast page waited for it,
// so the page shows first without it and the aura switches on a moment later, painted while the page is already up.
function auraLater(box){const g=box&&box.querySelector('g[filter*="aura"]');if(!g)return;const f=g.getAttribute('filter');
  g.removeAttribute('filter');g.style.display='none';
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{if(g.isConnected){g.setAttribute('filter',f);g.style.display=''}},40)))}
function showAv(k){const a=AV[k],o=BEASTS[(BEASTS.indexOf(k)+1)%BEASTS.length];AVOPEN=k;{const pg=$('avpage'),d=document.querySelector('dialog[open]');AVHOME=AVHOME||pg.parentNode;if(d&&pg.parentNode!==d)d.append(pg)}
  $('av-art').innerHTML=a.art;auraLater($('av-art'));$('av-kind').textContent=a.kind;$('av-h').textContent=a.name;$('av-tag').textContent=a.tag;
  $('av-stats').innerHTML=a.stats.map(([n,v])=>`<div class="av-stat"><span>${n}</span><span class="av-pips" role="img" aria-label="${n}: ${v} out of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span></div>`).join('');
  $('av-best').innerHTML=a.best.map(e=>`<span>${e}</span>`).join('');
  $('av-pow').innerHTML=a.pow.map(([b,t])=>`<li><b>${b}:</b> ${t}</li>`).join('');
  $('av-fact').textContent=a.fact;
  const chosen=$('f-avatar').value===k,fe=typeof EV!=='undefined'&&EV?` for the ${EV}`:'';$('av-choose').textContent=chosen?`✓ ${a.name} is your beast${fe}`:`Choose ${a.name}${fe}`;$('av-choose').setAttribute('aria-pressed',chosen);
  $('av-other').textContent=`See ${AV[o].name} (${AV[o].kind.replace('The ','')}) ›`;
  const pg=$('avpage');pg.hidden=false;pg.scrollTop=0;document.body.style.overflow='hidden';$('av-h').focus({preventScroll:true})}
function closeAv(){$('avpage').hidden=true;if(AVHOME&&$('avpage').parentNode!==AVHOME)AVHOME.append($('avpage'));document.body.style.overflow='';const c=document.querySelector(`.avcard[data-av="${AVOPEN}"]`);c&&c.focus({preventScroll:true})}
document.querySelectorAll('.avcard').forEach(c=>c.addEventListener('click',()=>showAv(c.dataset.av)));
$('av-back').addEventListener('click',closeAv);
$('av-choose').addEventListener('click',()=>{setAvatar(AVOPEN);showAv(AVOPEN);setTimeout(closeAv,450)});
$('av-other').addEventListener('click',()=>showAv(BEASTS[(BEASTS.indexOf(AVOPEN)+1)%BEASTS.length]));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('avpage').hidden)closeAv()});

// Each event has its own beast: picked with the goal, otherwise sprints get the Grizzly and longer races the Orca.
function defaultBeast(ev){const d=parseInt(ev,10)||0;return d<=100?'bear':'orca'}
function beastFor(ev){const g=(typeof S!=='undefined'&&S&&S.goals||[]).find(x=>x.event===ev);return g&&BEASTS.includes(g.beast)?g.beast:defaultBeast(ev)}
