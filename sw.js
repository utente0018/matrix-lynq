/* Matrix Lynq — service worker: fa funzionare l'app anche senza internet.
   Quando cambi la versione in index.html, cambia anche VERSION qui sotto. */
const VERSION = '3.0.1';
const CACHE = 'matrixlynq-' + VERSION;
const FONTS = 'matrixlynq-fonts';
const SHELL = [
  './',
  './index.html',
  './styles.css?v=' + VERSION,
  './app.js?v=' + VERSION,
  './quotes.js?v=' + VERSION,
  './gatto.js?v=' + VERSION,
  './gatto3d.js?v=' + VERSION,
  './video.js?v=' + VERSION,
  './conf.js?v=' + VERSION,
  './nuvola.js?v=' + VERSION,
  './misura.js?v=' + VERSION,
  './gatto/hello.webp',
  './gatto/cheer.webp',
  './gatto/happy.webp',
  './gatto/party.webp',
  './gatto/worried.webp',
  './gatto/sad.webp',
  './gatto/sleep.webp',
  './gatto/focus.webp',
  './gatto/cielo-spenta.webp',
  './gatto/nebbia-spenta.webp',
  './gatto/cielo-1.webp',
  './gatto/nebbia-1.webp',
  './gatto/cielo-2.webp',
  './gatto/nebbia-2.webp',
  './gatto/cielo-3.webp',
  './gatto/nebbia-3.webp',
  './gatto/cielo-4.webp',
  './gatto/nebbia-4.webp',
  './gatto/cielo-5.webp',
  './gatto/nebbia-5.webp',
  // le foto delle altre età, dei premi e dei cieli premio si salvano la prima volta che servono
  './gatto/c-hello.webp',
  './gatto/c-cheer.webp',
  './gatto/c-happy.webp',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('matrixlynq-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // caratteri di Google: usa la copia salvata e aggiornala in background
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // pagina: prima la rete (così arrivano gli aggiornamenti), senza rete la copia salvata
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }

  // file dell'app: prima la copia salvata, poi la rete
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
