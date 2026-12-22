const cacheName='green-training-7'
const shell=['/hub/','/hub.css','/hub.js','/rehearse.js','/manifest.webmanifest','/icon-192.png','/icon-512.png','/','/app.js','/style.css','/citizen/','/command/','/portal.js','/portal.css','/theme.js','/theme.css','/console/','/console/app.js','/console/style.css','/console/operations.js','/console/vendor/leaflet.css','/console/vendor/leaflet.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('green-training-')&&key!==cacheName)await caches.delete(key);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||!shell.includes(u.pathname))return
 e.respondWith(fetch(e.request).then(async r=>{
  if(r.ok)await (await caches.open(cacheName)).put(e.request,r.clone())
  return r
 }).catch(()=>caches.match(e.request)))
})
