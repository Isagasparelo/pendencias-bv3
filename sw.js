// Guarda o site no aparelho para abrir sem internet.
const C = 'pendencias-v1', A = ['./', 'config.js', 'manifest.webmanifest', 'icone.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pendencias-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), k = e.request.mode === 'navigate' ? './' : e.request;
    const rede = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(k, r.clone()); return r; });
    rede.catch(() => {});
    const velho = await c.match(k);
    if (!velho) return rede;
    return Promise.race([rede.catch(() => velho), new Promise(s => setTimeout(() => s(velho), 4000))]);
  })());
});
