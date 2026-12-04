/* Service worker : actif seulement si CFG.PWA = true (voir assets/js/config.js).
   Stratégie : réseau d'abord (les mises à jour s'appliquent aussitôt), cache en secours hors connexion.
   Les données (Supabase) et les polices ne sont jamais mises en cache. */
importScripts("assets/js/config.js");
const CACHE="sami-"+CFG.V;
const CORE=["index.html","utilisateur.html","admin.html","superadmin.html","manifest.webmanifest","assets/css/app.css","assets/js/config.js","assets/js/loader.js","assets/icons/logo.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sami-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==self.location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))));
});
