# Leo Sushi Mania — Kitchen Edition v0.3.0 publication

Approved test candidate: v0.3.0 Kitchen Conveyor, SHA-256 of the original standalone: b79901f3db2ab533b1d8e9b732647a76de5c2d51ee067ce7522130da3854e815.

Hosted at /sushi/. The page uses the same self-contained game, with only a return-to-all-games link, site title/icon, and service worker registration disabled in embedded mode. No further network requests are needed for the playable content. The current placeholder artwork and audio are unchanged. Original game and Matter.js MIT notices are embedded and available at /sushi/LICENSE.txt. Art on the homepage card is rendered from the actual game; no third-party illustration has been included.

Verification before publishing: all approved 18 sushi varieties passed native-canvas/Matter.js placement tests, level progression and four viewport sizes. Hosted HTML scripts parsed and its menu, start, pointer drag/release, pause/resume, score and height worked in a simulated DOM + native Canvas harness. Actual browser/mobile acceptance of the hosted revision remains to be checked.

No changes to any other game, worker, visitor counter, analytics scope, Cloudflare configuration, or D1 database. To roll back, revert the publication commit through the normal GitHub/Cloudflare workflow.
