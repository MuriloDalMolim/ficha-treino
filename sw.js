// Guarda o app no aparelho para abrir mesmo sem internet.
// Mude a versão sempre que publicar uma atualização, para o iPhone baixar os arquivos novos.
const CACHE = 'ficha-v2';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'css/base.css',
  'css/editor.css',
  'css/home.css',
  'css/layout.css',
  'css/session.css',
  'css/sheets.css',
  'css/workout.css',
  'js/main.js',
  'js/ui/figure.js',
  'js/ui/router.js',
  'js/ui/sheets.js',
  'js/ui/state.js',
  'js/ui/timers.js',
  'js/actions/events.js',
  'js/actions/flows.js',
  'js/views/editor.js',
  'js/views/history.js',
  'js/views/home.js',
  'js/views/library.js',
  'js/views/session.js',
  'js/views/workout.js',
  'js/data/exercises.js',
  'js/data/poses.js',
  'js/core/stats.js',
  'js/core/store.js',
  'js/core/utils.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Página: tenta a versão nova na internet; sem sinal, usa a guardada.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put('./', cp));
          return r;
        })
        .catch(() => caches.match('./')),
    );
    return;
  }
  // Resto (ícones, fontes): usa o guardado e atualiza em segundo plano.
  e.respondWith(
    caches.match(e.request).then(hit => {
      const net = fetch(e.request)
        .then(r => {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, cp));
          return r;
        })
        .catch(() => hit);
      return hit || net;
    }),
  );
});
