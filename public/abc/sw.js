// Scope and cache namespace are tied to this game directory, never other apps.
const SCOPE = new URL(self.registration.scope);
const PREFIX = 'leo-interactive-abc-' + SCOPE.pathname + '-';
const CACHE = PREFIX + 'v0.1.9-navigation-fix-2-english-audio';
const FILES = [
  './', './css/main.css', './css/responsive.css', './css/accessibility.css',
  './js/app.js', './js/router.js', './js/language.js', './js/storage.js', './js/matching.js',
  './js/speech.js', './js/en-pronunciation.js', './js/piper-recordings.js', './js/multilingual-recordings.js',
  './languages/en.json', './languages/es.json', './languages/fr.json', './languages/de.json', './manifest.webmanifest', './assets/icons/leo-logo.svg',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png',
  './assets/illustrations/apple.webp',
  './assets/illustrations/ball.webp',
  './assets/illustrations/cat.webp',
  './assets/illustrations/dog.webp',
  './assets/illustrations/elephant.webp',
  './assets/illustrations/fish.webp',
  './assets/illustrations/giraffe.webp',
  './assets/illustrations/house.webp',
  './assets/illustrations/ice-cream.webp',
  './assets/illustrations/jellyfish.webp',
  './assets/illustrations/kangaroo.webp',
  './assets/illustrations/lion.webp',
  './assets/illustrations/monkey.webp',
  './assets/illustrations/nest.webp',
  './assets/illustrations/orange.webp',
  './assets/illustrations/panda.webp',
  './assets/illustrations/queen.webp',
  './assets/illustrations/rabbit.webp',
  './assets/illustrations/snake.webp',
  './assets/illustrations/tiger.webp',
  './assets/illustrations/umbrella.webp',
  './assets/illustrations/violin.webp',
  './assets/illustrations/whale.webp',
  './assets/illustrations/xylophone.webp',
  './assets/illustrations/yak.webp',
  './assets/illustrations/zebra.webp',
  './assets/illustrations/airplane.webp',
  './assets/illustrations/dolphin.webp',
  './assets/illustrations/flower.webp',
  './assets/illustrations/iguana.webp',
  './assets/illustrations/kiwi.webp',
  './assets/illustrations/rhea.webp',
  './assets/illustrations/bear.webp',
  './assets/illustrations/cheese.webp',
  './assets/illustrations/grapes.webp',
  './assets/illustrations/wombat.webp',
  './assets/illustrations/shoe.webp',
  './assets/illustrations/hedgehog.webp',
  './assets/illustrations/juice.webp',
  './assets/illustrations/bowling-pin.webp',
  './assets/illustrations/factory.webp',
  './assets/illustrations/chameleon.webp',
  './assets/illustrations/jacket.webp',
  './assets/illustrations/mouse.webp',
  './assets/illustrations/eagle-owl.webp',
  './assets/illustrations/pear.webp',
  './assets/illustrations/yo-yo.webp'
].map(path => new URL(path, SCOPE).href);
const INDEX = SCOPE.href;
const LEGACY_INDEX = new URL('./index.html', SCOPE).pathname;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const isEntry = request.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === LEGACY_INDEX);
  if (!isEntry && !FILES.includes(url.href)) return;
  event.respondWith((async () => {
    if (isEntry) {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch { /* Offline: use the canonical cached entry. */ }
      try {
        const cached = await caches.match(INDEX, {cacheName: CACHE});
        if (cached && !cached.redirected) return cached;
      } catch { /* Cache unavailable. */ }
      return new Response('ABC Learning Adventure is unavailable offline. Reconnect and reload.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
    try {
      const cached = await caches.match(request, {cacheName: CACHE});
      if (cached && !cached.redirected) return cached;
    } catch { /* Fall back to the network. */ }
    return fetch(request);
  })());
});
