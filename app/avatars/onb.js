// ----- Walkthrough (ONB-12): Set and track goals, Chase the shark (you turn into Honey, ONB-14), Pick your beast; a beast card opens its full page -----
const ONB_N=3;let ONB_DONE=null,ONB_I=0,ONB_PICK=null;   // ONB_PICK: the beast tapped on Pick your beast (CHASE-14)
// each character hands off to the next one (faces filled in from ART when the walkthrough opens)
const ONB_HAND={bear:['Love the tough 100s? Meet Honey.',['badger']],badger:['Longer races? Meet Orca.',['orca']],
  orca:['Even longer? Meet Turtle.',['turtle']],turtle:['Back to speed? Meet Grizzly.',['bear']]};
const ONB_TAG={bear:['beast','Beast mode','The powerhouse · within 3%'],orca:['beast','Beast mode','The distance hunter · within 3%'],badger:['beast','Beast mode','The fighter · within 3%'],turtle:['beast','Beast mode','The long hauler · within 3%']};
// the Next button names the next screen; the short half shows on phones
// (ONB-16; once set up, the last one says Done: it goes back to the app, not to setup)
const ONB_NEXT=[['Chase the shark','Chase'],['Pick your beast','Beasts'],['Set up your swimmer','Set up']];
function onbSlide(k,i){const a=AV[k],n=ONB_N,beast=k in ONB_HAND,tg=ONB_TAG[k],[ht,hf]=ONB_HAND[k];
  return`<article class="onb-slide avslide" data-k="${k}" aria-roledescription="slide" aria-label="${i+1} of ${n}: ${a.name}">
  <div class="av-art">${a.art.replace(/id="/g,`id="o${k}`).replace(/url\(#/g,`url(#o${k}`)}</div><div class="av-body">
  <p class="av-kind">${tg?`<span class="av-badge ${tg[0]}">${tg[1]}</span>${tg[2]}`:a.kind}</p><h2 class="av-h" tabindex="-1">${a.name}</h2><p class="av-tag">${a.tag}</p>
  <div class="av-stats">${a.stats.map(([s,v])=>`<div class="av-stat"><span>${s}</span><span class="av-pips" role="img" aria-label="${s}: ${v} out of 5">${[1,2,3,4,5].map(j=>`<i class="${j<=v?'on':''}"></i>`).join('')}</span></div>`).join('')}</div>
  <h3 class="av-sh">${a.bestTitle||'Best for'}</h3><div class="av-best">${a.type?`<span class="av-type">${a.type}</span>`:''}${a.best.map(e=>`<span>${e}</span>`).join('')}</div>
  <h3 class="av-sh">${a.powTitle||'Superpowers'}</h3><ul class="av-pow">${a.pow.map(([b,t])=>`<li><b>${b}:</b> ${t}</li>`).join('')}</ul>
  <p class="av-fact">${a.fact}</p>
  ${beast?`<button type="button" class="btn onb-choose sw-only" data-av="${k}"></button><p class="onb-pick"><b>One beast, every event.</b> Your beast is the same in every event. Want a different one for an event? Pick it when you set that goal. No beast picked? 50s and 100s get the Grizzly and longer races get the Orca.</p>`:''}
  <button type="button" class="onb-hand"><span class="oh-faces">${hf.map(f=>`<img data-face="${f}" alt="">`).join('')}</span><span class="oh-t">${ht}</span><span class="oh-go" aria-hidden="true">›</span></button>
  </div></article>`}
const ONB_BEASTS=[['bear','#e8590c'],['badger','#f5a300'],['orca','#1971c2'],['turtle','#14a0a6']];
// a beast card: tap it to make that beast yours (CHASE-14), "Meet it ›" opens its page
function onbBeastCards(){return ONB_BEASTS.map(([k,c])=>`<div class="bk-card bk-beast" data-k="${k}" style="--bk:${c}"><button type="button" class="bk-sel" aria-pressed="false">
  <span class="bk-art"><img data-art="${k}" alt=""></span><span class="bk-txt"><b class="bk-name">${AV[k].name}</b><span class="bk-kind">${AV[k].kind}</span>
  <span class="bk-tag">${AV[k].tag}</span><span class="bk-best">${bestLine(k)}</span><span class="bk-mine sw-only"></span></span></button><button type="button" class="bk-go">Meet it ›</button></div>`).join('')}
function onbDet(k){const d=$('onb-det');if(!k){d.hidden=true;d.innerHTML='';const c=document.querySelector('.bk-card[data-k="'+onbDet.k+'"]');const f=c&&(c.matches('button')?c:c.querySelector('.bk-go'));f&&f.focus({preventScroll:true});return}
  onbDet.k=k;d.innerHTML=`<button type="button" class="bk-back" id="bk-back">‹ All beasts</button>`+onbSlide(k,0).replace(/ aria-label="[^"]*"/,` aria-label="${AV[k].name}"`);
  d.querySelectorAll('img[data-face]').forEach(i=>{i.src=ART[i.dataset.face+'_face']||ART[i.dataset.face]});
  onbSync();d.hidden=false;const sl=d.querySelector('.onb-slide');sl.scrollTop=0;d.querySelector('.av-h').focus({preventScroll:true})}
// the pick shows on the cards, the line under them and the beast's own page
function onbSync(){const p=ONB_PICK,par=typeof PAR==='function'&&typeof S!=='undefined'&&S&&PAR();
  document.querySelectorAll('.onb-choose').forEach(b=>{const k=b.dataset.av,on=p===k;b.textContent=on?`✓ ${AV[k].name} is your beast`:`Make ${AV[k].name} your beast`;b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('#onb-bk-grid .bk-beast').forEach(c=>{const on=p===c.dataset.k;c.classList.toggle('on',on);c.querySelector('.bk-sel').setAttribute('aria-pressed',on);c.querySelector('.bk-mine').textContent=on?'✓ Your beast':'Tap to pick'});
  {const l=$('onb-bk-lead');l.dataset.sw=l.dataset.sw||l.innerHTML;l.innerHTML=par?'Every swimmer picks a beast to <b>unleash</b>. It’s their beast in every event, and they can change it for any event in Goals.':l.dataset.sw}
  $('onb-bk-line').innerHTML=par?(p?`${esc(P().name)}’s beast is ${AV[p].name} in every event without its own. <b>Tap one to meet it.</b>`:'Each swimmer picks a beast. <b>Tap one to meet it.</b>'):p?`<b>${AV[p].name} is your beast in every event.</b> Want a different one for an event? Pick it when you set that goal.`:'<b>Tap a beast to make it yours.</b>'}
// tap again to unpick (first run only); once set up (Replay the intro) a pick is saved to the open swimmer straight away,
// never on a view-only phone, and tapping your own beast changes nothing
function onbPick(k){const set=typeof S!=='undefined'&&S;if(set&&(ONB_PICK===k||typeof DEV!=='undefined'&&DEV.access==='view'))return;
  ONB_PICK=ONB_PICK===k?null:k;if(set&&typeof setMyBeast==='function')setMyBeast(ONB_PICK);onbSync()}
(function(){const tr=$('onb-track');$('onb-bk-grid').innerHTML=onbBeastCards();
    $('onb-det').addEventListener('click',e=>{const ch=e.target.closest('.onb-choose');if(ch){if(ONB_PICK!==ch.dataset.av)onbPick(ch.dataset.av);return}if(e.target.closest('#bk-back'))onbDet();else if(e.target.closest('.onb-hand'))onbDet(ONB_HAND[onbDet.k][1][0])});
  tr.addEventListener('click',e=>{const g=e.target.closest('.bk-go'),sel=e.target.closest('.bk-sel'),c=e.target.closest('.bk-card[data-k]');if(!c)return;
    if(sel){if(typeof S!=='undefined'&&S&&typeof PAR==='function'&&PAR())onbDet(c.dataset.k);else onbPick(c.dataset.k)}else if(g||c.matches('button'))onbDet(c.dataset.k)});
  const n=tr.children.length;$('onb-dots').innerHTML=[...Array(n)].map((_,i)=>`<button type="button" aria-label="Page ${i+1}"></button>`).join('');
  const go=i=>{i=Math.max(0,Math.min(n-1,i));tr.scrollTo({left:i*tr.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  const upd=()=>{const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));if(i===ONB_I&&tr.dataset.ready)return;ONB_I=i;tr.dataset.ready=1;
    [...$('onb-dots').children].forEach((d,j)=>d.setAttribute('aria-current',j===i?'step':'false'));
    [...tr.children].forEach((s,j)=>{s.setAttribute('aria-hidden',j!==i);s.inert=j!==i});
    const nx=i===n-1&&typeof S!=='undefined'&&S?['Done','Done']:ONB_NEXT[Math.min(i,ONB_NEXT.length-1)];$('onb-next').innerHTML=`<span class="nl">${nx[0]}</span><span class="ns">${nx[1]}</span> ›`;
    $('onb-skip').style.visibility=i===n-1?'hidden':'visible';$('onb-back').style.visibility=i?'visible':'hidden'};
  let t;tr.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(upd,60)},{passive:true});
  addEventListener('resize',()=>{if($('onb').hidden)return;tr.scrollLeft=ONB_I*tr.clientWidth;clearTimeout(window.onbRT);window.onbRT=setTimeout(()=>onbTf(ONB_TF,'keep'),200)});
  $('onb-dots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go([...b.parentNode.children].indexOf(b))});
  $('onb-next').addEventListener('click',()=>ONB_I>=n-1?onbClose():go(ONB_I+1));
  $('onb-skip').addEventListener('click',onbClose);$('onb-back').addEventListener('click',()=>go(ONB_I-1));
  tr.addEventListener('click',e=>{if(e.target.closest('.onb-hand'))ONB_I>=n-1?onbClose():go(ONB_I+1)});
  document.addEventListener('keydown',e=>{if($('onb').hidden)return;if(!$('onb-det').hidden&&e.key!=='Escape')return;if(e.key==='ArrowRight')go(ONB_I+1);else if(e.key==='ArrowLeft')go(ONB_I-1);else if(e.key==='Escape'){if(!$('onb-det').hidden)onbDet();else onbClose()}});
  window.onbGo=go;window.onbUpd=upd})();
// Chase the shark (ONB-14): one swimmer, five drops in the 50 Free against a 28.19 shark. The picture shows her change into Honey
// (calm, charging, then the change: shake, half-way, flash, Honey), the shark sweating, then the GOAT celebration; under it the real
// chase lane at that time, Honey in the water (renderPool's beast), with the goal riding on the shark like everywhere else
const ONB_SH=28.19,ONB_TFS=[
  [30.40,'You','This is you.','Your goal in the 50 Free is 28.19. That’s the shark. Your best is 30.40, so the shark is 2.21s ahead. Also, yes, the shark is pooping in the pool. Gross.'],
  [29.30,'Powering up','Something’s happening.','Every new best charges you up. Your eyes start to glow. You’re 0.26s from beast mode.'],
  [28.95,'Beast mode','Beast mode!','Within 3% of your goal, you turn into your beast. The last few tenths are the hardest to drop, and Honey never backs down. She fights for every hundredth.'],
  [28.40,'The hunt','The shark is sweating.','Now every drop scares it. It looks back, starts to sweat, then panics. It knows you’re coming.'],
  [28.10,'GOAT','You’re the GOAT.','28.10. You beat the shark. Then you pick a faster shark and the chase starts again.']],
// grown-up view's words (VIEW-20): the same steps about "your swimmer"
ONB_TFP=[['Swimmer','This is your swimmer.','Their goal in the 50 Free is 28.19. That’s the shark. Their best is 30.40, so the shark is 2.21s ahead. Also, yes, the shark is pooping in the pool. Gross.'],
  ['Powering up','Something’s happening.','Every new best charges them up. Their eyes start to glow. They’re 0.26s from beast mode.'],
  ['Beast mode','Beast mode!','Within 3% of their goal, they turn into their beast. The last few tenths are the hardest to drop, and Honey never backs down. She fights for every hundredth.'],
  ['The hunt','The shark is sweating.','Now every drop scares it. It looks back, starts to sweat, then panics. It knows they’re coming.'],
  ['GOAT','They’re the GOAT.','28.10. They beat the shark. Then they pick a faster shark and the chase starts again.']];
let ONB_TF=0;
// run: play the change (only when stepping into beast mode, or Again); reduced motion shows Honey straight away
function onbTf(i,run){i=Math.max(0,Math.min(ONB_TFS.length-1,i||0));ONB_TF=i;const par=typeof PAR==='function'&&PAR(),[t,...w]=ONB_TFS[i],[tag,h,p]=par?ONB_TFP[i]:w,f=$('onb-tf');if(!f)return;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(run!=='keep'){f.classList.remove('run');f.dataset.s=i;if(run&&i===2&&!still){void f.offsetWidth;f.classList.add('run')}}
  $('onb-tf-tag').textContent=tag;$('onb-tf-h').textContent=h;$('onb-tf-p').textContent=p;$('onb-tf-n').textContent=`${i+1} of ${ONB_TFS.length}`;
  $('onb-tf-go').textContent=i===ONB_TFS.length-1?'See it again ↺':'Drop time ›';$('onb-tf-back').style.visibility=i?'visible':'hidden';$('onb-tf-again').hidden=i!==2||still;
  // the GOAT: the celebration page's own scene (GOAT-04), copied with its own ids so the hidden original can't steal its fills
  const g=$('onb-tf-goat');if(i===4&&!g.firstChild){const src=document.querySelector('#gcel .gc-art svg');if(src)g.innerHTML=uniqIds(src.outerHTML,'otf')+'<p class="tf-stamp">'+(par?'GOAT!':'You’re the GOAT!')+'</p>'}
  const box=$('onb-pool');if(!box||typeof renderPool!=='function')return;
  renderPool(box,[{e:'50 Free',p:{s:t},t:{s:ONB_SH},pct:3,beast:'badger'}]);
  const ln=box.querySelector('.plane');if(!ln)return;ln.tabIndex=-1;const rot=ln.querySelectorAll('.ppack>.rot')[1];if(!rot)return;
  const x=parseFloat((rot.style.transform.match(/translate\(([\d.]+)px/)||[])[1]||0);
  rot.insertAdjacentHTML('beforebegin',`<span class="sktag" style="left:${Math.round(x-80)}px">Goal ${fmt(ONB_SH)}</span>`)}
$('onb-tf-go').addEventListener('click',()=>onbTf(ONB_TF===ONB_TFS.length-1?0:ONB_TF+1,true));
$('onb-tf-back').addEventListener('click',()=>onbTf(ONB_TF-1));
$('onb-tf-again').addEventListener('click',()=>onbTf(2,true));
function showOnb(done){ONB_DONE=done||null;if(typeof S!=='undefined'&&S)ONB_PICK=myBeast();onbSync();const o=$('onb'),tr=$('onb-track');o.hidden=false;document.body.style.overflow='hidden';
  if(typeof ART!=='undefined'){o.querySelectorAll('img[data-face]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.face+'_face']||ART[i.dataset.face]});o.querySelectorAll('img[data-art]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.art]})}
  onbTf(0);
  tr.scrollLeft=0;[...tr.children].forEach(s=>s.scrollTop=0);delete tr.dataset.ready;ONB_I=-1;onbUpd();
  const h=o.querySelector('.onb-h');h&&h.focus({preventScroll:true})}
function onbClose(){$('onb').hidden=true;$('onb-det').hidden=true;if(typeof stopPool==='function')stopPool();document.body.style.overflow='';const d=ONB_DONE;ONB_DONE=null;if(d)d();else{const l=$('onb-open');l&&l.focus({preventScroll:true})}}
$('onb-open')&&$('onb-open').addEventListener('click',()=>showOnb());
// Settings → How it works (ONB-17): the three screens again, back to Settings after; nothing is erased
document.addEventListener('click',e=>{if(e.target.closest('#m-how'))showOnb(()=>{const b=$('m-how');b&&b.focus({preventScroll:true})})});
