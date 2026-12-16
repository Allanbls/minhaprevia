const V='fiado-v3';
const FILES=['./','index.html','manifest.webmanifest','assets/logo-escura.png','assets/am-logo.png','assets/fonts/bricolage-grotesque-latin-800-normal.woff2','assets/fonts/poppins-latin-700-normal.woff2','assets/fonts/poppins-latin-800-italic.woff2','assets/favicon.png','assets/apple-touch-icon.png','assets/icon-192.png','assets/icon-512.png',
'assets/fonts/rubik-latin-400-normal.woff2','assets/fonts/rubik-latin-500-normal.woff2','assets/fonts/rubik-latin-600-normal.woff2','assets/fonts/rubik-latin-700-normal.woff2','assets/fonts/rubik-latin-800-normal.woff2','assets/fonts/rubik-latin-800-italic.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
});
