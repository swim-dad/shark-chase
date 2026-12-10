// ================= backup reminder, install (the Strengths view is parked: STR-L01, tag classic) =================

function backupNotice(){const n=S.rows.length,days=S.lastBackup?Math.floor((Date.now()-Date.parse(S.lastBackup))/DAY):null,snz=S.backupSnooze&&Date.parse(S.backupSnooze)>Date.now();
  const due=n>=5&&!snz&&(days==null||(days>=30&&(S.dirty||0)>0)||(S.dirty||0)>=25);
  $('home-bk').hidden=!due;if(!due)return;
  $('home-bk-t').innerHTML=days==null?`<b>Save a backup?</b> Everything lives only on this ${/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'device'}. A backup file keeps ${n} races safe and moves them to a new device.`:`<b>Time for a backup.</b> ${S.dirty} change${S.dirty>1?'s':''} since the last one on ${MN[new Date(S.lastBackup).getMonth()]} ${new Date(S.lastBackup).getDate()}.`}
$('home-bk-save').addEventListener('click',()=>$('m-export').click());
$('home-bk-later').addEventListener('click',()=>{S.backupSnooze=new Date(Date.now()+7*DAY).toISOString();persist();$('home-bk').hidden=true});

// ----- install -----
let DEFERRED=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function installUI(){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('m-install').hidden=standalone()||!/^https?:/.test(location.protocol);$('m-inst-ios').hidden=!ios;$('m-inst-and').hidden=ios;$('m-inst-btn').hidden=!DEFERRED}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFERRED=e;if(TAB==='more'&&!$('main').hidden)installUI()});
$('m-inst-btn').addEventListener('click',async()=>{if(!DEFERRED)return;DEFERRED.prompt();await DEFERRED.userChoice;DEFERRED=null;installUI()});
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
