# Math Adventure K–5 — website integration

Published runtime from private Math Adventure repository's approved v2 RC1, commit `bc7fe774ce3c22ac61b32930f854c14a5442e23c`. All 75 original runtime files were verified against Git blob SHAs before integration. Tony approved releasing Math Adventure under the same MIT license as Leo Interactive; the original site's license text is copied to `public/math/LICENSE.txt`. The private source repository and baseline branches are not modified by this website release.

## Integration

- Homepage game card with original Counting Kingdom artwork and Leo mascot, leading to `/math/`.
- Game runs under `public/math/`; game links, CSS, art, module imports and PWA manifest are relative to that folder. Header includes an All Games link to `../#games`.
- Scope-specific Math service worker cache and canonical directory start URL; it cannot delete ABC caches.
- No changes to the existing games, visitor counter, database, Worker, production analytics, Cloudflare configuration or deployment integration. The new math game does not add analytics or third-party requests.
- Existing public site policy and credit remain unchanged.

## Local verification (headless Chromium)

Passed: homepage's three game cards and images; Math game starts, displays six worlds and answers first question correctly; navigation, 390px touch layout and keypad; Math service-worker scope and offline reload; independent ABC cache retained; All Games link returns to homepage (no Math service-worker control); local origin sends no production counter/analytics requests. No page/console/HTTP errors during smoke check. Physical mobile Safari remains unverified.

## Rollback

The prior production repository state is commit `91809e7e3beb5ee6b61dd0e703945c3a65becf9a`. If needed, revert the site integration commit/PR using a new Git commit; do not reset history or touch the D1 database. Cloudflare Workers Builds should deploy the updated production branch. Avoid clearing unrelated site storage/ABC caches.

Production build/live verification is separate from the local check.
