/* Gestion Terrain Or — fonctionnement hors connexion
   Les fichiers de l'application sont gardés en mémoire ; à chaque ouverture en ligne,
   la dernière version est récupérée en arrière-plan. Les données restent dans le téléphone. */
const CACHE='gestion-or-v1';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const cached=await c.match(req,{ignoreSearch:true});
    const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r;}).catch(()=>null);
    if(cached){e.waitUntil(net);return cached;}
    const r=await net;
    if(r)return r;
    if(req.mode==='navigate')return (await c.match('./index.html'))||(await c.match('./'));
    return Response.error();
  }));
});
