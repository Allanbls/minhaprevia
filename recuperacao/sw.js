/* Guarda os textos e as fotos para o estudo abrir sem internet. Os vídeos continuam vindo da rede.
   Ao publicar uma versão nova, troque o número aqui e no index.html. */
const V = '15', CACHE = 'recuperacao-' + V;
const BASE = ['/recuperacao', ...['estilo.css', 'dados.js', 'passos.js', 'citas.js', 'resumos.js', 'app.js'].map(f => `/recuperacao/${f}?v=${V}`), '/missao/spectral-400.woff2', '/missao/spectral-600.woff2', '/missao/logo-120.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('recuperacao-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// a página manda a lista das 12 fotos pequenas depois que termina de abrir
self.addEventListener('message', e => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(e.data.map(async u => { if (!await c.match(u)) try { await c.put(u, await fetch(u, { mode: 'no-cors', referrerPolicy: 'no-referrer' })); } catch (x) {} }))));
});
const rede = (r, ms) => new Promise((ok, erro) => { const t = setTimeout(erro, ms); fetch(r).then(x => { clearTimeout(t); ok(x); }, erro); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    if (!/^\/recuperacao\/?$/.test(u.pathname)) return;
    // primeiro a versão nova; sem resposta em 4 segundos, abre a guardada
    return e.respondWith(rede(e.request, 4000).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put('/recuperacao', c)); } return r; }).catch(async () => await caches.match('/recuperacao') || fetch(e.request)));
  }
  if (u.origin === location.origin && (/^\/recuperacao\//.test(u.pathname) || /^\/missao\/.*\.(woff2|webp)$/.test(u.pathname))) return e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  // foto grande sem internet: usa a pequena, que está guardada
  if (u.pathname.startsWith('/imgs/')) e.respondWith(fetch(e.request).catch(async () => await caches.match(u.href.replace(/!\d+%2C/, '!320%2C')) || Response.error()));
});
