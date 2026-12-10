// ----- Beast mode avatars -----
const AV={
  bear:{name:'Grizzly',kind:'The Powerhouse',tag:'Explodes off the blocks and overpowers the water.',type:'Speed',
    stats:[['Start',5],['Top speed',5],['Power',4],['Endurance',2]],best:['50 Free','100 Free'],
    pow:[['Explosive start','first one off the blocks and off every wall.'],['All-out speed','built for short races where every tenth counts.'],['Closer','turns a tight finish into a win.']],
    fact:'Real grizzlies can charge at up to 35 mph in short bursts.'},
  orca:{name:'Orca',kind:'The Distance Hunter',tag:'Never stops. Never slows. Gets stronger every lap.',type:'Middle distance',
    stats:[['Endurance',5],['Pacing',5],['Top speed',4],['Power',4]],best:['200 Free','200 IM'],
    pow:[['Negative splits','faster at the end of the race than the start.'],['Relentless pace','wears the competition down lap after lap.'],['Strong turns','every wall is a chance to gain ground.']],
    fact:'Orcas can travel up to 100 miles in a day, and great white sharks clear out when orcas show up.'}};
AV.badger={name:'Honey',kind:'The Fighter',tag:'Never backs down. Fights for every hundredth.',type:'Gritty 100s',
  stats:[['Intensity',5],['Start',5],['Power',5],['Endurance',1]],best:['100 Fly','100 Breast','100 Back'],
  pow:[['All gas','no pacing, just go from the first stroke.'],['Fearless','bigger, faster swimmers in the next lane? Doesn\'t care.'],['Digs in','when the last 25 hurts, Honey swims harder.']],
  fact:'Honey badgers raid beehives for honey and shrug off stings that would stop almost anything else.'};
AV.turtle={name:'Turtle',kind:'The Long Hauler',tag:'Steady and strong. Swims for days and never quits.',type:'Distance',
  stats:[['Endurance',5],['Pacing',5],['Strength',4],['Top speed',2]],best:['500 Free','400 IM'],
  pow:[['Steady stroke','the same pace on the last lap as the first.'],['Built strong','armored shell and flippers made for the long haul.'],['Goes the distance','the longer the race, the better it gets.']],
  fact:'Green sea turtles swim more than 1,000 miles across the ocean to get back to the beach where they hatched.'};
// the four beasts, sprint to distance (CHASE-15); with no beast picked, Grizzly for 50s and 100s, Orca for longer (CHASE-14)
const BEASTS=['bear','badger','orca','turtle'];
function setAvatar(k){$('f-avatar').value=k;document.querySelectorAll('#gs .avcard').forEach(c=>c.setAttribute('aria-checked',c.dataset.av===k))}
// the goal sheet: a tap picks the beast for this event (CHASE-14)
document.querySelectorAll('.avcard').forEach(c=>c.addEventListener('click',()=>{setAvatar(c.dataset.av);if(typeof beastHint==='function')beastHint()}));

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
