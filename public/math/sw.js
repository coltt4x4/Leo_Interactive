/* Leo Interactive — Math Adventure K–5 : versioned offline worker.
   Subdirectory-safe: every URL is resolved against registration.scope. */
const PREFIX = 'leomath-' + new URL(self.registration.scope).pathname + '-';
const VERSION = PREFIX + 'v2.0.0-site4-all-whiteboards';
const RUNTIME = `${VERSION}-runtime`;
const CORE = [
  '', 'manifest.webmanifest',
  'css/base.css', 'css/components.css', 'css/adventure.css',
  'assets/icon.svg', 'assets/icon-maskable.svg',
  'assets/world-k.webp','assets/world-g1.webp','assets/world-g2.webp','assets/world-g3.webp','assets/world-g4.webp','assets/world-g5.webp','assets/leo-mascot.webp',
  'js/main.js',
  'js/core/dom.js','js/core/i18n.js','js/core/storage.js','js/core/state.js',
  'js/core/a11y.js','js/core/audio.js','js/core/router.js',
  'js/math/rational.js','js/math/random.js','js/math/check.js','js/math/numeral.js',
  'js/curriculum/worlds.js','js/curriculum/registry.js',
  'js/generators/index.js','js/generators/util.js','js/generators/counting.js',
  'js/generators/arithmetic.js','js/generators/placevalue.js','js/generators/fractions.js',
  'js/generators/geometry.js','js/generators/measurement.js','js/generators/data.js',
  'js/generators/problems.js','js/generators/worked-steps.js',
  'js/activities/index.js','js/activities/visuals.js','js/activities/mc.js',
  'js/activities/entry.js','js/activities/count.js','js/activities/match.js',
  'js/activities/sort.js','js/activities/builder.js',
  'js/game/session.js','js/game/journey.js','js/game/workboard.js','js/game/concept-board.js','js/game/play.js','js/game/achievements.js','js/game/portability.js',
  'js/screens/home.js','js/screens/world.js','js/screens/lesson.js','js/screens/play-screen.js',
  'js/screens/achievements.js','js/screens/progress.js','js/screens/parent.js',
  'js/screens/settings.js','js/screens/help.js',
  'js/locales/en.js','js/locales/es.js','js/locales/fr.js','js/locales/de.js',
  'js/locales/pt.js','js/locales/it.js','js/locales/vi.js','js/locales/zh-Hans.js',
  'js/locales/zh-Hant.js','js/locales/ja.js','js/locales/ko.js','js/locales/ar.js','js/locales/hi.js'
];
const url = p => new URL(p, self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c =>
    c.addAll(CORE.map(p => url(p)))
  ));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k.startsWith(PREFIX)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;               // never touch cross-origin
  const scope = self.registration.scope;
  if (!u.href.startsWith(scope)) return;

  // Navigation: serve the matching cached shell to avoid mixing release versions.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const hit=await (await caches.open(VERSION)).match(url('')); if(hit)return hit;
        const fresh = await fetch(req);
        const c = await caches.open(RUNTIME);
        c.put(url(''), fresh.clone()).catch(() => {});
        return fresh;
      } catch (_) {
        return (await (await caches.open(VERSION)).match(url(''))) ||
               (await (await caches.open(RUNTIME)).match(url(''))) || Response.error();
      }
    })());
    return;
  }
  // Static assets: CACHE-FIRST with runtime backfill.
  e.respondWith((async () => {
    const hit = (await (await caches.open(VERSION)).match(req)) || (await (await caches.open(RUNTIME)).match(req));
    if (hit) return hit;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.status === 200 && fresh.type === 'basic') {
        const c = await caches.open(RUNTIME);
        c.put(req, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch (_) { return Response.error(); }
  })());
});
