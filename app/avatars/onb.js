// ----- Walkthrough (ONB): what you do, the chase, then overview pages for the shark, the beasts and the GOAT; a card opens each one's full page -----
AV.shark={name:'The Shark',kind:'Your goal',tag:'The shark is your goal. It swims your goal time and never slows down.',
  stats:[['Hunger',5],['Patience',5],['Mercy',0],['Unc',5]],
  bestTitle:'Pick it for each event',best:['USA B to AAAA','Sectionals','States','Your own cuts','Your own time'],
  powTitle:'How the chase works',pow:[['Set it','when you set a goal for an event, pick its shark: a time standard or your own time.'],['Chase it','each race shows how far behind the shark you are.'],['Beast mode','get close and you turn into your beast. You pick how close.'],['GOAT mode','beat it and you are the GOAT. Then pick a faster shark.']],
  fact:'Great white sharks can swim in bursts of up to 25 mph.',art:'__SHARKART__'};
AV.goat={name:'The GOAT',kind:'Ahead of the shark',tag:'You beat the shark. Now you are the greatest of all time.',
  stats:[['Speed',5],['Aura',5],['Focus',5]],
  bestTitle:'How to unlock',best:['Beat your shark','Any event','Any stroke'],
  powTitle:'GOAT powers',pow:[['Out in front','your lane shows the GOAT ahead of the shark.'],['Level up','pick a faster shark and start a new chase.'],['Rare air','goats climb where nothing else can. So can your times.']],
  fact:'Mountain goats climb cliffs so steep they look straight up, and their babies can stand within minutes of being born.',art:'__GOATART__'};
const ONB_N=5;let ONB_DONE=null,ONB_I=0,ONB_PICK=null;   // ONB_PICK: the beast tapped on Pick your beast (CHASE-14)
// each character hands off to the next one (faces filled in from ART when the walkthrough opens)
const ONB_HAND={shark:['Catch me and your beast becomes the <b>GOAT</b>.',['goat']],bear:['Love the tough 100s? Meet Honey.',['badger']],badger:['Longer races? Meet Orca.',['orca']],
  orca:['Even longer? Meet Turtle.',['turtle']],turtle:['Back to speed? Meet Grizzly.',['bear']],goat:['Then pick a faster shark. The chase starts again ↺',['shark']]};
const ONB_TAG={bear:['beast','Beast mode','The powerhouse · within 3%'],orca:['beast','Beast mode','The distance hunter · within 3%'],badger:['beast','Beast mode','The fighter · within 3%'],turtle:['beast','Beast mode','The long hauler · within 3%'],goat:['goat','GOAT','Caught it · ahead of the shark']};
// the Next button names the next screen; the short half shows on phones
const ONB_NEXT=[['See the chase','Next'],['Meet the shark','Shark'],['Pick your beast','Beasts'],['Become the GOAT','GOAT'],['Set up your swimmer','Set up']];
function onbSlide(k,i){const a=AV[k],n=ONB_N,beast=k in ONB_HAND&&k!=='shark'&&k!=='goat',tg=ONB_TAG[k],[ht,hf]=ONB_HAND[k];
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
// Overview cards: one per beast on Pick your beast, one each on the shark and GOAT pages; a card opens its full page over the walkthrough
const ONB_BEASTS=[['bear','#e8590c'],['badger','#f5a300'],['orca','#1971c2'],['turtle','#14a0a6']];
function onbCard(k,c,line){return`<button type="button" class="bk-card bk-wide" data-k="${k}" style="--bk:${c}"><span class="bk-art"><img data-art="${k}" alt=""></span>
  <span class="bk-txt"><b class="bk-name">${AV[k].name}</b><span class="bk-kind">${AV[k].kind}</span><span class="bk-tag">${AV[k].tag}</span><span class="bk-best">${line}</span><span class="bk-go">See more ›</span></span></button>`}
// a beast card: tap it to make that beast yours (CHASE-14), "Meet it ›" opens its page
function onbBeastCards(){return ONB_BEASTS.map(([k,c])=>`<div class="bk-card bk-beast" data-k="${k}" style="--bk:${c}"><button type="button" class="bk-sel" aria-pressed="false">
  <span class="bk-art"><img data-art="${k}" alt=""></span><span class="bk-txt"><b class="bk-name">${AV[k].name}</b><span class="bk-kind">${AV[k].kind}</span>
  <span class="bk-tag">${AV[k].tag}</span><span class="bk-best">${bestLine(k)}</span><span class="bk-mine sw-only"></span></span></button><button type="button" class="bk-go">Meet it ›</button></div>`).join('')}
function onbDet(k){const d=$('onb-det');if(!k){d.hidden=true;d.innerHTML='';const c=document.querySelector('.bk-card[data-k="'+onbDet.k+'"]');const f=c&&(c.matches('button')?c:c.querySelector('.bk-go'));f&&f.focus({preventScroll:true});return}
  onbDet.k=k;d.innerHTML=`<button type="button" class="bk-back" id="bk-back">‹ ${k==='shark'||k==='goat'?'Back':'All beasts'}</button>`+onbSlide(k,0).replace(/ aria-label="[^"]*"/,` aria-label="${AV[k].name}"`);
  d.querySelectorAll('img[data-face]').forEach(i=>{i.src=ART[i.dataset.face+'_face']||ART[i.dataset.face]});
  onbSync();d.hidden=false;const sl=d.querySelector('.onb-slide');sl.scrollTop=0;d.querySelector('.av-h').focus({preventScroll:true})}
// the pick shows on the cards, the line under them and the beast's own page
function onbSync(){const p=ONB_PICK,par=typeof PAR==='function'&&typeof S!=='undefined'&&S&&PAR();
  document.querySelectorAll('.onb-choose').forEach(b=>{const k=b.dataset.av,on=p===k;b.textContent=on?`✓ ${AV[k].name} is your beast`:`Make ${AV[k].name} your beast`;b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('#onb-bk-grid .bk-beast').forEach(c=>{const on=p===c.dataset.k;c.classList.toggle('on',on);c.querySelector('.bk-sel').setAttribute('aria-pressed',on);c.querySelector('.bk-mine').textContent=on?'✓ Your beast':'Tap to pick'});
  $('onb-bk-line').innerHTML=par?(p?`${esc(P().name)}’s beast is ${AV[p].name} in every event without its own. <b>Tap one to meet it.</b>`:'Each swimmer picks a beast. <b>Tap one to meet it.</b>'):p?`<b>${AV[p].name} is your beast in every event.</b> Want a different one for an event? Pick it when you set that goal.`:'<b>Tap a beast to make it yours.</b> You can pick a different one for any event when you set its goal.'}
// tap again to unpick (first run only); once set up (Replay the intro) a pick is saved to the open swimmer straight away,
// never on a view-only phone, and tapping your own beast changes nothing
function onbPick(k){const set=typeof S!=='undefined'&&S;if(set&&(ONB_PICK===k||typeof DEV!=='undefined'&&DEV.access==='view'))return;
  ONB_PICK=ONB_PICK===k?null:k;if(set&&typeof setMyBeast==='function')setMyBeast(ONB_PICK);onbSync()}
(function(){const tr=$('onb-track');$('onb-bk-grid').innerHTML=onbBeastCards();
  $('onb-card-shark').innerHTML=onbCard('shark','#12b5a5','Pick one for each event');$('onb-card-goat').innerHTML=onbCard('goat','#6741d9','Unlock: beat your shark');
  $('onb-det').addEventListener('click',e=>{const ch=e.target.closest('.onb-choose');if(ch){if(ONB_PICK!==ch.dataset.av)onbPick(ch.dataset.av);return}if(e.target.closest('#bk-back'))onbDet();else if(e.target.closest('.onb-hand'))onbDet(ONB_HAND[onbDet.k][1][0])});
  tr.addEventListener('click',e=>{const g=e.target.closest('.bk-go'),sel=e.target.closest('.bk-sel'),c=e.target.closest('.bk-card[data-k]');if(!c)return;
    if(sel){if(typeof S!=='undefined'&&S&&typeof PAR==='function'&&PAR())onbDet(c.dataset.k);else onbPick(c.dataset.k)}else if(g||c.matches('button'))onbDet(c.dataset.k)});
  const n=tr.children.length;$('onb-dots').innerHTML=[...Array(n)].map((_,i)=>`<button type="button" aria-label="Page ${i+1}"></button>`).join('');
  const go=i=>{i=Math.max(0,Math.min(n-1,i));tr.scrollTo({left:i*tr.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  const upd=()=>{const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));if(i===ONB_I&&tr.dataset.ready)return;ONB_I=i;tr.dataset.ready=1;
    [...$('onb-dots').children].forEach((d,j)=>d.setAttribute('aria-current',j===i?'step':'false'));
    [...tr.children].forEach((s,j)=>{s.setAttribute('aria-hidden',j!==i);s.inert=j!==i});
    const nx=ONB_NEXT[Math.min(i,ONB_NEXT.length-1)];$('onb-next').innerHTML=`<span class="nl">${nx[0]}</span><span class="ns">${nx[1]}</span> ›`;
    $('onb-skip').style.visibility=i===n-1?'hidden':'visible';$('onb-back').style.visibility=i?'visible':'hidden'};
  let t;tr.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(upd,60)},{passive:true});
  addEventListener('resize',()=>{if($('onb').hidden)return;tr.scrollLeft=ONB_I*tr.clientWidth;clearTimeout(window.onbRT);window.onbRT=setTimeout(onbLanes,200)});
  $('onb-dots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go([...b.parentNode.children].indexOf(b))});
  $('onb-next').addEventListener('click',()=>ONB_I>=n-1?onbClose():go(ONB_I+1));
  $('onb-skip').addEventListener('click',onbClose);$('onb-back').addEventListener('click',()=>go(ONB_I-1));
  tr.addEventListener('click',e=>{if(e.target.closest('.onb-hand'))ONB_I>=n-1?onbClose():go(ONB_I+1)});
  document.addEventListener('keydown',e=>{if($('onb').hidden)return;if(!$('onb-det').hidden&&e.key!=='Escape')return;if(e.key==='ArrowRight')go(ONB_I+1);else if(e.key==='ArrowLeft')go(ONB_I-1);else if(e.key==='Escape'){if(!$('onb-det').hidden)onbDet();else onbClose()}});
  window.onbGo=go;window.onbUpd=upd})();
// The chase slide: the real shark chase lanes, one event at three stages, with the goal time riding on the shark
function onbLanes(){const box=$('onb-pool'),sh=28.19;if(!box||typeof renderPool!=='function')return;
  const caps=[...document.querySelectorAll('.onb-lanes>.lcap, #onb-pool .lcap')];
  renderPool(box,[29.40,28.95,28.05].map(s=>({e:'50 Free',p:{s},t:{s:sh},pct:3})));
  [...box.querySelectorAll('.plane')].forEach((ln,i)=>{if(caps[i])ln.before(caps[i]);ln.tabIndex=-1;
    const rot=ln.querySelectorAll('.ppack>.rot')[1];if(!rot)return;const x=parseFloat((rot.style.transform.match(/translate\(([\d.]+)px/)||[])[1]||0);
    rot.insertAdjacentHTML('beforebegin',`<span class="sktag" style="left:${Math.round(x-80)}px">Goal ${fmt(sh)}</span>`)})}
function showOnb(done){ONB_DONE=done||null;if(typeof S!=='undefined'&&S)ONB_PICK=myBeast();onbSync();const o=$('onb'),tr=$('onb-track');o.hidden=false;document.body.style.overflow='hidden';
  if(typeof ART!=='undefined'){o.querySelectorAll('img[data-face]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.face+'_face']||ART[i.dataset.face]});o.querySelectorAll('img[data-art]').forEach(i=>{if(!i.src)i.src=ART[i.dataset.art]})}
  onbLanes();
  tr.scrollLeft=0;[...tr.children].forEach(s=>s.scrollTop=0);delete tr.dataset.ready;ONB_I=-1;onbUpd();
  const h=o.querySelector('.onb-h');h&&h.focus({preventScroll:true})}
function onbClose(){$('onb').hidden=true;$('onb-det').hidden=true;if(typeof stopPool==='function')stopPool();document.body.style.overflow='';const d=ONB_DONE;ONB_DONE=null;if(d)d();else{const l=$('onb-open');l&&l.focus({preventScroll:true})}}
$('onb-open')&&$('onb-open').addEventListener('click',()=>showOnb());
