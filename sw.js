// Guarda o app no aparelho para abrir mesmo sem internet.
// Mude a versão sempre que publicar uma atualização.
const CACHE = 'ficha-v4';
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

// Instala baixando os arquivos direto do servidor (sem usar cópias antigas do navegador).
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Busca na internet com limite de tempo; se demorar ou estiver sem sinal, usa a cópia guardada.
function fromNetwork(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(req, { cache: 'no-cache' }).then(
      r => {
        clearTimeout(t);
        resolve(r);
      },
      err => {
        clearTimeout(t);
        reject(err);
      },
    );
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;

  if (sameOrigin) {
    // Arquivos do app: versão nova primeiro (assim a atualização aparece na hora).
    const key = req.mode === 'navigate' ? './' : req;
    e.respondWith(
      fromNetwork(req, 3000)
        .then(r => {
          if (r.ok) {
            const cp = r.clone();
            caches.open(CACHE).then(c => c.put(key, cp));
          }
          return r;
        })
        .catch(() => caches.match(key).then(hit => hit || caches.match(req))),
    );
    return;
  }

  // Fontes e outros arquivos de fora: cópia guardada primeiro.
  e.respondWith(
    caches.match(req).then(
      hit =>
        hit ||
        fetch(req).then(r => {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put(req, cp));
          return r;
        }),
    ),
  );
});
