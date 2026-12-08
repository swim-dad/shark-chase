// ================= same-room sync: the Send / Get chooser, QR codes, files shared to the app (SYNC-29–33) =================

// ----- SYNC-31: Home's strip, Settings' Sync card and "Send to …" after a review ask how, then go -----
function sxOpen(mode){const send=mode==='send';$('sx-send').hidden=!send;$('sx-get').hidden=send;$('e-sx').textContent='';
  if(send&&!sendSids().length){location.hash='sync';return}   // no swimmer ticked: the Sync screen says why
  const ph=[...document.querySelectorAll('#s-phones input:checked')].map(i=>(DEV.peers[i.value]||{}).name||'Another device');
  $('sx-h').textContent=send?'Send your changes':'Get changes';
  $('sx-sub').textContent=send?[ph.length?`To ${andList(ph)}.`:'',multi()?$('s-who').textContent:''].filter(Boolean).join(' '):'From another device with Shark Chase.';
  $('sx-sub').hidden=!$('sx-sub').textContent;
  $('sx-nmbox').hidden=!send||!!DEV.name;$('sx-nm').value='';
  const d=$('sx');if(!d.open)d.showModal();$('sx-h').focus()}
// a device with no name names itself here, so the other device knows who the changes are from (SYNC-21)
function sxName(){if(DEV.name)return true;const v=$('sx-nm').value.trim().slice(0,24);
  if(!v){$('e-sx').textContent='Name this device first.';$('sx-nm').focus();return false}DEV.name=v;saveDev();applyAccess();return true}
$('sx-qr').addEventListener('click',()=>{if(!sxName())return;$('sx').close();qrShow()});
$('sx-file').addEventListener('click',()=>{if(!sxName())return;$('sx').close();$('s-send').click()});
$('sx-copy').addEventListener('click',()=>{if(!sxName())return;$('sx').close();$('s-copy').click()});
$('sx-scan').addEventListener('click',()=>{$('sx').close();qsOpen()});
// a file chosen here is checked straight away; the Sync screen keeps "choose several, then check" (SYNC-09)
$('sx-in').addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;const got=[],bad=[];
  for(const f of fs){try{got.push(normFile(JSON.parse(await f.text()),f.name))}catch(x){bad.push(x&&x.message==='newer'?NEWER_MSG:`${f.name} isn't a Shark Chase changes file or backup.`)}}
  if(!got.length){$('e-sx').textContent=[...new Set(bad)].join(' ');return}
  $('sx').close();PENDING_FILES.push(...got.map(f=>({f})));runCheck(PENDING_FILES.map(x=>x.f));if(bad.length)$('e-sync').textContent=[...new Set(bad)].join(' ')});
$('sx-paste').addEventListener('click',async()=>{const t=await clip();
  if(!/SHARKCHASE[01]:/.test(t)){$('sx').close();location.hash='sync';$('e-sync').textContent='Paste the text from the other device here, then tap Load pasted changes.';setTimeout(()=>{$('s-paste').scrollIntoView({block:'center'});$('s-paste').focus({preventScroll:true})},80);return}
  $('sx').close();try{await loadCode(t)}catch(x){toast(codeErr(x))}});
$('sx-x').addEventListener('click',()=>$('sx').close());
$('sx-more').addEventListener('click',()=>$('sx').close());

// ----- SYNC-30: show the changes as a QR code; several codes take turns when there's more than one fits -----
const QR_CHUNK=500,QR_MAX=30,QR_MS=350;
let QRT=0,QRLOCK=null;
async function qrShow(full){$('e-sync').textContent='';const ids=sendSids();if(!ids.length)return;if(!DEV.name&&!takeName()&&needName('qr'))return;
  const B=full?null:codeBase(ids),code=await toCode(payload({sids:ids,since:B})),n=Math.ceil(code.length/QR_CHUNK);
  if(n>QR_MAX){toast('That’s too much for a code. Share a file instead.');return}
  const sess=Math.random().toString(36).slice(2,6);
  const frames=n===1?[code]:Array.from({length:n},(_,i)=>`SC/${sess}/${i+1}/${n}/`+code.slice(i*QR_CHUNK,(i+1)*QR_CHUNK));
  const ph=[...document.querySelectorAll('#s-phones input:checked')].map(i=>(DEV.peers[i.value]||{}).name).filter(Boolean);
  $('qr-h').textContent=`Scan this on ${ph.length?andList(ph):'the other device'}`;
  $('qr-what').textContent=B?`Only what’s changed since ${shortDate(B.m)}. ${ph.length>1?'They have':'It has'} everything before that.`:'Everything, so it works on any device.';
  $('qr-all').hidden=!B;
  clearInterval(QRT);let i=0;const show=()=>{qrDraw(frames[i]);$('qr-n').textContent=n>1?`Part ${i+1} of ${n} · keep it steady`:'';i=(i+1)%n};show();
  if(n>1)QRT=setInterval(show,QR_MS);
  const d=$('qr');if(!d.open)d.showModal();$('qr-h').focus();
  try{if(navigator.wakeLock&&!QRLOCK){const l=await navigator.wakeLock.request('screen');   // keep the screen on while it's scanned
    if(!d.open||QRLOCK){l.release().catch(()=>{});return}QRLOCK=l;l.addEventListener('release',()=>{if(QRLOCK===l)QRLOCK=null})}}catch(e){}}
function qrDraw(text){const q=libQR()(0,'M');q.addData(text,'Byte');q.make();
  const n=q.getModuleCount(),cell=Math.max(4,Math.ceil(640/(n+8))),cv=$('qr-c'),c=cv.getContext('2d');cv.width=cv.height=(n+8)*cell;
  c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*cell,(r+4)*cell,cell,cell)}
function qrClose(){clearInterval(QRT);QRT=0;if(QRLOCK){QRLOCK.release().catch(()=>{});QRLOCK=null}}
$('qr').addEventListener('close',qrClose);
$('qr-done').addEventListener('click',()=>{markSent();renderAll();$('qr').close()});   // like Send: the devices it was for count as caught up (SYNC-20)
$('qr-all').addEventListener('click',()=>qrShow(true));
$('s-qr').addEventListener('click',()=>qrShow());

// ----- SYNC-30: scan a code with the camera; parts can come in any order -----
let QS=null;
async function qsOpen(){const d=$('qs'),v=$('qs-v');$('e-qs').textContent='';$('qs-st').textContent='Starting the camera…';$('qs-bar').hidden=true;$('qs-fill').style.width='0';
  qsStop();QS={parts:{},n:0,sess:'',stop:false};const me=QS;if(!d.open)d.showModal();$('qs-h').focus();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){qsFail('This browser can’t use the camera here. Get the changes as a file or text instead.');return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}
  catch(e){qsFail(e&&e.name==='NotAllowedError'?'Shark Chase isn’t allowed to use the camera. Allow it in this browser’s settings and try again, or get the changes as a file instead.':'The camera didn’t start. Get the changes as a file or text instead.');return}
  if(me.stop){st.getTracks().forEach(t=>t.stop());return}
  me.st=st;v.srcObject=st;try{await v.play()}catch(e){}
  $('qs-st').textContent='Point the camera at the code on the other device.';
  let det=null;try{if('BarcodeDetector' in window&&(await window.BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new window.BarcodeDetector({formats:['qr_code']})}catch(e){}
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const tick=async()=>{if(me.stop)return;let txt='';
    if(v.readyState>=2&&v.videoWidth){const k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight));cv.width=Math.round(v.videoWidth*k);cv.height=Math.round(v.videoHeight*k);cx.drawImage(v,0,0,cv.width,cv.height);
      try{if(det){const r=await det.detect(cv);txt=r[0]&&r[0].rawValue||''}
        else{const r=libJsQR()(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:'dontInvert'});txt=r&&r.data||''}}catch(e){}}
    if(me.stop)return;if(txt&&await qsGot(txt))return;
    me.t=setTimeout(tick,det?90:140)};
  tick()}
function qsFail(m){$('qs-st').textContent='';$('e-qs').textContent=m}
async function qsGot(t){if(/^SHARKCHASE[01]:/.test(t))return qsDone(t);
  const m=t.match(/^SC\/(\w+)\/(\d+)\/(\d+)\/(.+)$/);if(!m){$('qs-st').textContent='That’s not a Shark Chase code. Point the camera at the code on the other device.';return false}
  if(QS.sess!==m[1]){QS.sess=m[1];QS.parts={};QS.n=+m[3]}   // a new code (shown again): start over
  QS.parts[m[2]]=m[4];const got=Object.keys(QS.parts).length;
  $('qs-bar').hidden=false;$('qs-fill').style.width=Math.round(100*got/QS.n)+'%';$('qs-st').textContent=`Got ${got} of ${QS.n} parts. Hold steady…`;
  if(got<QS.n)return false;
  return qsDone(Array.from({length:QS.n},(_,i)=>QS.parts[i+1]).join(''))}
async function qsDone(code){$('qs').close();try{await loadCode(code,'Scanned code')}catch(x){toast(codeErr(x))}return true}
function qsStop(){if(!QS)return;QS.stop=true;clearTimeout(QS.t);if(QS.st)QS.st.getTracks().forEach(t=>t.stop());$('qs-v').srcObject=null;QS=null}
$('qs').addEventListener('close',qsStop);
$('qs-x').addEventListener('click',()=>$('qs').close());
$('s-scan').addEventListener('click',qsOpen);

// ----- SYNC-32: Android's share sheet can send a file or text to the installed app; sw.js keeps it for the page -----
async function shareIn(){if(!S||!window.caches)return;let items;
  try{const c=await caches.open('sc-share'),r=await c.match('./share-in.json');if(!r)return;items=await r.json();await c.delete('./share-in.json')}catch(e){return}
  const got=[],bad=[];for(const it of Array.isArray(items)?items:[]){const t=String(it&&it.text||'').trim(),code=/SHARKCHASE[01]:/.test(t);
    if(!code&&!it.name&&!/^[[{]/.test(t))continue;   // a title or message that came along with the file
    try{got.push(code?normFile(await fromCode(t),'Shared text'):normFile(JSON.parse(t),it.name||'Shared file'))}catch(x){bad.push(x&&x.message==='newer'?NEWER_MSG:'That isn’t a Shark Chase changes file or code.')}}
  if(got.length)bad.length=0;
  if(got.length||bad.length)location.hash='sync';   // the result shows there
  if(got.length){PENDING_FILES.push(...got.map(f=>({f})));runCheck(PENDING_FILES.map(x=>x.f))}
  if(bad.length)$('e-sync').textContent=[...new Set(bad)].join(' ')}
