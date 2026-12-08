// Shark Chase service worker: works offline, picks up new versions when online.
const VERSION='__VERSION__',APPVER=__APPVER__;   // APPVER: the PR number the app shows (REL-02); the open page reads it to offer an update (REL-19)
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='sc-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;
  // SYNC-32: a file or text shared to the installed app (Android's share sheet): keep it for the page, then open the page
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share-in')){e.respondWith((async()=>{try{const f=await r.formData(),items=[];
      for(const x of f.getAll('file'))if(x&&typeof x.text==='function')items.push({name:x.name||'',text:await x.text()});
      const t=[f.get('text'),f.get('title')].filter(x=>typeof x==='string'&&x).join(' ');if(t)items.push({name:'',text:t});
      await (await caches.open('sc-share')).put('./share-in.json',new Response(JSON.stringify(items)))}catch(x){}
    return Response.redirect(new URL('./#share-in',self.registration.scope).href,303)})());return}
  if(r.method!=='GET'||new URL(r.url).pathname.endsWith('/sw.js'))return;
  // the page itself: try the network first so updates arrive, fall back to the saved copy offline
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const copy=res.clone();caches.open(VERSION).then(c=>c.put('./index.html',copy));return res}).catch(()=>caches.match('./index.html')));return}
  // everything else (icons, fonts): saved copy first, then the network
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(VERSION).then(c=>c.put(r,copy))}return res})))});
