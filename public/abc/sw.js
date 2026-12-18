// Scope and cache namespace are tied to this game directory, never other apps.
const SCOPE = new URL(self.registration.scope);
const PREFIX = 'leo-interactive-abc-' + SCOPE.pathname + '-';
const CACHE = PREFIX + 'v0.1.8-6b9a4da9c2e2';
const FILES = [
  './index.html', './css/main.css', './css/responsive.css', './css/accessibility.css',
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
const INDEX = new URL('./index.html', SCOPE).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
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
  const isEntry = request.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === new URL(INDEX).pathname);
  if (!isEntry && !FILES.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(isEntry ? INDEX : request);
    return cached || fetch(request);
  })());
});
