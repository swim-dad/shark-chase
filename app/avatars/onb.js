// ----- Walkthrough (ONB-12): Set and track goals (Meet the shark opens its page), Chase the shark (Maya turns into Honey, ONB-19), Pick your beast; a card opens its full page -----
AV.shark={name:'The Shark',kind:'Your goal',tag:'The shark is your goal. It swims your goal time and never slows down.',
  stats:[['Hunger',5],['Patience',5],['Mercy',0],['Unc',5]],
  bestTitle:'Pick it for each event',best:['USA B to AAAA','Sectionals','States','Your own cuts','Your own time'],
  powTitle:'How the chase works',pow:[['Set it','when you set a goal for an event, pick its shark: a time standard or your own time.'],['Chase it','each race shows how far behind the shark you are.'],['Beast mode','get close and you lock in: you go into beast mode and turn into your beast. You pick how close.'],['GOAT mode','beat it and you are the GOAT. Then pick a faster shark.']],
  fact:'Great white sharks can swim in bursts of up to 25 mph.',art:'__SHARKART__'};
AV.goat={name:'The GOAT',kind:'Ahead of the shark',tag:'You beat the shark. Now you are the greatest of all time.',
  stats:[['Speed',5],['Aura',5],['Focus',5]],
  bestTitle:'How to unlock',best:['Beat your shark','Any event','Any stroke'],
  powTitle:'GOAT powers',pow:[['Out in front','your lane shows the GOAT ahead of the shark.'],['Level up','pick a faster shark and start a new chase.'],['Rare air','goats climb where nothing else can. So can your times.']],
  fact:'Mountain goats climb cliffs so steep they look straight up, and their babies can stand within minutes of being born.',art:'__GOATART__'};
const ONB_N=3;let ONB_DONE=null,ONB_I=0,ONB_PICK=null;   // ONB_PICK: the beast tapped on Pick your beast (CHASE-14)
const ONB_TAG={bear:['beast','Beast mode','The powerhouse · within 3%'],orca:['beast','Beast mode','The distance hunter · within 3%'],badger:['beast','Beast mode','The fighter · within 3%'],turtle:['beast','Beast mode','The long hauler · within 3%'],goat:['goat','GOAT','Caught it · ahead of the shark']};
// the Next button names the next screen; the short half shows on phones
// (ONB-20; once set up, the last one says Done: it goes back to the app, not to setup)
// page 2's says Meet the beasts and, the first time (no swimmer set up yet), stays disabled until every one of Maya's meets has been seen (ONB_SEEN)
const ONB_NEXT=[['Chase the shark','Chase'],['Meet the beasts','Meet the beasts'],['Set up your swimmer','Set up']];let ONB_SEEN=new Set();
const onbLocked=()=>ONB_SEEN.size<5&&!(typeof S!=='undefined'&&S);
// Next on page 2 is disabled (not hidden) until all five meets are seen; swipes, dots and arrow keys stop at page 2 too
function onbNextLock(i){const b=$('onb-next');if(!b)return;const lk=i===1&&onbLocked();b.disabled=lk;b.title=lk?'See all of Maya’s meets first':'';
  const d=$('onb-dots')&&$('onb-dots').children[2];if(d)d.disabled=onbLocked()}
function onbSlide(k,i){const a=AV[k],n=ONB_N,beast=k in ONB_TAG&&k!=='goat',tg=ONB_TAG[k];
  return`<article class="onb-slide avslide" data-k="${k}" aria-roledescription="slide" aria-label="${i+1} of ${n}: ${a.name}">
  <div class="av-art">${a.art.replace(/id="/g,`id="o${k}`).replace(/url\(#/g,`url(#o${k}`)}</div><div class="av-body">
  <p class="av-kind">${tg?`<span class="av-badge ${tg[0]}">${tg[1]}</span>${tg[2]}`:a.kind}</p><h2 class="av-h" tabindex="-1">${a.name}</h2><p class="av-tag">${a.tag}</p>
  <div class="av-stats">${a.stats.map(([s,v])=>`<div class="av-stat"><span>${s}</span><span class="av-pips" role="img" aria-label="${s}: ${v} out of 5">${[1,2,3,4,5].map(j=>`<i class="${j<=v?'on':''}"></i>`).join('')}</span></div>`).join('')}</div>
  <h3 class="av-sh">${a.bestTitle||'Best for'}</h3><div class="av-best">${a.type?`<span class="av-type">${a.type}</span>`:''}${a.best.map(e=>`<span>${e}</span>`).join('')}</div>
  <h3 class="av-sh">${a.powTitle||'Superpowers'}</h3><ul class="av-pow">${a.pow.map(([b,t])=>`<li><b>${b}:</b> ${t}</li>`).join('')}</ul>
  <p class="av-fact"><svg class="av-fi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg><span><b>Did you know?</b>${a.fact}</span></p>
  ${beast?`<button type="button" class="btn onb-choose sw-only" data-av="${k}"></button><p class="onb-pick"><b>One beast, every event.</b> Your beast is the same in every event. Want a different one for an event? Pick it when you set that goal. No beast picked? 50s and 100s get the Grizzly and longer races get the Orca.</p>`:''}
  </div></article>`}
const ONB_BEASTS=[['bear','#e8590c'],['badger','#f5a300'],['orca','#1971c2'],['turtle','#14a0a6']];
// a beast card: tap it to make that beast yours (CHASE-14), "Meet it ›" opens its page
function onbBeastCards(){return ONB_BEASTS.map(([k,c])=>`<div class="bk-card bk-beast" data-k="${k}" style="--bk:${c}"><button type="button" class="bk-sel" aria-pressed="false">
  <span class="bk-art"><img data-art="${k}" alt=""></span><span class="bk-txt"><b class="bk-name">${AV[k].name}</b><span class="bk-kind">${AV[k].kind}</span>
  <span class="bk-tag">${AV[k].tag}</span><span class="bk-best">${bestLine(k)}</span><span class="bk-mine sw-only"></span></span></button><button type="button" class="bk-go">Meet it ›</button></div>`).join('')}
function onbDet(k){const d=$('onb-det');if(!k){d.hidden=true;d.innerHTML='';const c=document.querySelector('.bk-card[data-k="'+onbDet.k+'"]')||document.querySelector('.og-meet');const f=c&&(c.matches('button')?c:c.querySelector('.bk-go'));f&&f.focus({preventScroll:true});return}
  onbDet.k=k;d.innerHTML=`<button type="button" class="bk-back" id="bk-back">‹ ${k==='shark'||k==='goat'?'Back':'All beasts'}</button>`+onbSlide(k,0).replace(/ aria-label="[^"]*"/,` aria-label="${AV[k].name}"`);
  onbSync();d.hidden=false;const sl=d.querySelector('.onb-slide');sl.scrollTop=0;d.querySelector('.av-h').focus({preventScroll:true})}
// the pick shows on the cards, the line under them and the beast's own page
function onbSync(){const p=ONB_PICK,par=typeof PAR==='function'&&typeof S!=='undefined'&&S&&PAR();
  document.querySelectorAll('.onb-choose').forEach(b=>{const k=b.dataset.av,on=p===k;b.textContent=on?`✓ ${AV[k].name} is your beast`:`Make ${AV[k].name} your beast`;b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('#onb-bk-grid .bk-beast').forEach(c=>{const on=p===c.dataset.k;c.classList.toggle('on',on);c.querySelector('.bk-sel').setAttribute('aria-pressed',on);c.querySelector('.bk-mine').textContent=on?'✓ Your beast':'Tap to pick'});
  {const l=$('onb-bk-lead');l.dataset.sw=l.dataset.sw||l.innerHTML;l.innerHTML=par?'Every swimmer picks a beast to <b>unleash</b> to get started. They can choose a different beast for each event when they set their goals.':l.dataset.sw}
  $('onb-bk-line').innerHTML=par?(p?`${esc(P().name)}’s beast is ${AV[p].name} in every event without its own. <b>Tap one to meet it.</b>`:'Each swimmer picks a beast. <b>Tap one to meet it.</b>'):p?`<b>${AV[p].name} is your beast in every event.</b> Want a different one for an event? Pick it when you set that goal.`:'<b>Tap a beast to make it yours.</b>'}
// tap again to unpick (first run only); once set up (Replay the intro) a pick is saved to the open swimmer straight away,
// never on a view-only phone, and tapping your own beast changes nothing
function onbPick(k){const set=typeof S!=='undefined'&&S;if(set&&(ONB_PICK===k||typeof DEV!=='undefined'&&DEV.access==='view'))return;
  ONB_PICK=ONB_PICK===k?null:k;if(set&&typeof setMyBeast==='function')setMyBeast(ONB_PICK);onbSync()}
(function(){const tr=$('onb-track');$('onb-bk-grid').innerHTML=onbBeastCards();
    $('onb-det').addEventListener('click',e=>{const ch=e.target.closest('.onb-choose');if(ch){if(ONB_PICK!==ch.dataset.av)onbPick(ch.dataset.av);return}if(e.target.closest('#bk-back'))onbDet()});
  tr.addEventListener('click',e=>{if(e.target.closest('.og-meet')){onbDet('shark');return}const g=e.target.closest('.bk-go'),sel=e.target.closest('.bk-sel'),c=e.target.closest('.bk-card[data-k]');if(!c)return;
    if(sel){if(typeof S!=='undefined'&&S&&typeof PAR==='function'&&PAR())onbDet(c.dataset.k);else onbPick(c.dataset.k)}else if(g||c.matches('button'))onbDet(c.dataset.k)});
  const n=tr.children.length;$('onb-dots').innerHTML=[...Array(n)].map((_,i)=>`<button type="button" aria-label="Page ${i+1}"></button>`).join('');
  const go=i=>{i=Math.max(0,Math.min(n-1,i));if(i>1&&onbLocked())i=1;tr.scrollTo({left:i*tr.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  const upd=()=>{const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));if(i>1&&onbLocked()){go(1);return}onbNextLock(i);if(i===ONB_I&&tr.dataset.ready)return;ONB_I=i;tr.dataset.ready=1;
    [...$('onb-dots').children].forEach((d,j)=>d.setAttribute('aria-current',j===i?'step':'false'));
    [...tr.children].forEach((s,j)=>{s.setAttribute('aria-hidden',j!==i);s.inert=j!==i});
    const nx=i===n-1&&typeof S!=='undefined'&&S?['Done','Done']:ONB_NEXT[Math.min(i,ONB_NEXT.length-1)];$('onb-next').innerHTML=`<span class="nl">${nx[0]}</span><span class="ns">${nx[1]}</span> ›`;
    $('onb-skip').style.visibility=i===n-1?'hidden':'visible';$('onb-back').style.visibility=i?'visible':'hidden'};
  let t;tr.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(upd,60)},{passive:true});
  addEventListener('resize',()=>{if($('onb').hidden)return;tr.scrollLeft=ONB_I*tr.clientWidth;clearTimeout(window.onbRT);window.onbRT=setTimeout(()=>onbTf(ONB_TF,'keep'),200)});
  $('onb-dots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go([...b.parentNode.children].indexOf(b))});
  $('onb-next').addEventListener('click',()=>ONB_I>=n-1?onbClose():go(ONB_I+1));
  $('onb-skip').addEventListener('click',onbClose);$('onb-back').addEventListener('click',()=>go(ONB_I-1));
  document.addEventListener('keydown',e=>{if($('onb').hidden)return;if(!$('onb-det').hidden&&e.key!=='Escape')return;if(e.key==='ArrowRight')go(ONB_I+1);else if(e.key==='ArrowLeft')go(ONB_I-1);else if(e.key==='Escape'){if(!$('onb-det').hidden)onbDet();else onbClose()}});
  window.onbGo=go;window.onbUpd=upd})();
// Chase the shark (ONB-19): Maya, a made-up 13-year-old, swims five meets in the 50 Free against a 28.19 shark. The picture shows her
// change into Honey (calm, charging, then the change: shake, half-way, flash, Honey), the shark sweating, then the GOAT celebration;
// under the words the real chase lane at that time, Honey in the water (renderPool's beast), with the goal riding on the shark.
// Her season (a meet per step) drives it. It's her story, so swimmer and grown-up view read the same.
const ONB_SH=28.19,ONB_TFS=[
  [30.40,'Sep','Maya','First meet: 30.40','The shark is 2.21s ahead. That’s normal: it’s supposed to be hard to catch. Also, yes, the shark is pooping in the pool. Gross.'],
  [29.30,'Oct','Powering up','She PR’d: 29.30','Every PR charges her up. Her eyes start to glow. She’s 0.26s from locking in.'],
  [28.95,'Dec','Beast mode','Beast mode!','28.95 is within 3% of her goal. Maya locks in and goes into beast mode: she turns into her beast, Honey. The last few tenths are the hardest to drop, and Honey never backs down.'],
  [28.40,'Jan','The hunt','The shark is sweating.','28.40. Now every drop scares it. It looks back, starts to sweat, then panics. It knows she’s coming.'],
  [28.10,'Feb','GOAT','Maya’s the GOAT.','28.10. She beat the shark! Next she picks a faster shark and the chase starts again. Your chase works the same way.']];
let ONB_TF=0;
// run: play the change (only when stepping into beast mode, or Again); reduced motion shows Honey straight away
function onbTf(i,run){i=Math.max(0,Math.min(ONB_TFS.length-1,i||0));ONB_TF=i;ONB_SEEN.add(i);onbNextLock(ONB_I);const [t,,tag,h,p]=ONB_TFS[i],f=$('onb-tf'),last=ONB_TFS.length-1;if(!f)return;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(run!=='keep'){f.classList.remove('run');f.dataset.s=i;if(run&&i===2&&!still){void f.offsetWidth;f.classList.add('run')}}
  $('onb-tf-tag').textContent=tag;$('onb-tf-h').textContent=h;$('onb-tf-p').textContent=p;
  [...$('onb-season').children].forEach((li,j)=>{const b=li.firstChild;li.className=j<i?'done':j===i?'now':'';b.setAttribute('aria-current',j===i?'step':'false')});
  $('onb-tf-go').innerHTML=i===last?'Watch it again ↺':`Maya’s next meet <span aria-hidden="true">›</span>`;$('onb-tf-again').hidden=i!==2||still;
  // the GOAT: the celebration page's own scene (GOAT-04), copied with its own ids so the hidden original can't steal its fills
  const g=$('onb-tf-goat');if(i===4&&!g.firstChild){const src=document.querySelector('#gcel .gc-art svg');if(src)g.innerHTML=uniqIds(src.outerHTML,'otf')+'<p class="tf-stamp">GOAT!</p>'}
  const box=$('onb-pool');if(!box||typeof renderPool!=='function')return;
  renderPool(box,[{e:'50 Free',p:{s:t},t:{s:ONB_SH},pct:3,beast:'badger'}]);
  const ln=box.querySelector('.plane');if(!ln)return;ln.tabIndex=-1;const rot=ln.querySelectorAll('.ppack>.rot')[1];if(!rot)return;
  const x=parseFloat((rot.style.transform.match(/translate\(([\d.]+)px/)||[])[1]||0);
  rot.insertAdjacentHTML('beforebegin',`<span class="sktag" style="left:${Math.round(x-80)}px">Goal ${fmt(ONB_SH)}</span>`)}
$('onb-season').innerHTML=ONB_TFS.map(([t,m],j)=>`<li><button type="button" aria-label="Meet ${j+1}, ${m}: ${t.toFixed(2)}"><span>${m}</span><b>${t.toFixed(2)}</b></button></li>`).join('');
$('onb-season').addEventListener('click',e=>{const b=e.target.closest('button');if(b)onbTf([...$('onb-season').children].indexOf(b.parentNode),true)});
$('onb-tf-go').addEventListener('click',()=>onbTf(ONB_TF===ONB_TFS.length-1?0:ONB_TF+1,true));
$('onb-tf-again').addEventListener('click',()=>onbTf(2,true));
function showOnb(done){ONB_DONE=done||null;if(typeof S!=='undefined'&&S)ONB_PICK=myBeast();onbSync();const o=$('onb'),tr=$('onb-track');o.hidden=false;document.body.style.overflow='hidden';
  if(typeof ART!=='undefined'){o.querySelectorAll('img[data-face]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.face+'_face']||ART[i.dataset.face]});o.querySelectorAll('img[data-art]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.art]})}
  ONB_SEEN=new Set();onbTf(0);
  tr.scrollLeft=0;[...tr.children].forEach(s=>s.scrollTop=0);delete tr.dataset.ready;ONB_I=-1;onbUpd();
  const h=o.querySelector('.onb-h');h&&h.focus({preventScroll:true})}
function onbClose(){$('onb').hidden=true;$('onb-det').hidden=true;if(typeof stopPool==='function')stopPool();document.body.style.overflow='';const d=ONB_DONE;ONB_DONE=null;if(d)d();else{const l=$('onb-open');l&&l.focus({preventScroll:true})}}
$('onb-open')&&$('onb-open').addEventListener('click',()=>showOnb());
// Settings → How it works (ONB-17): the three screens again, back to Settings after; nothing is erased
document.addEventListener('click',e=>{if(e.target.closest('#m-how'))showOnb(()=>{const b=$('m-how');b&&b.focus({preventScroll:true})})});
