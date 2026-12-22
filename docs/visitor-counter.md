# Leo Interactive traffic reporting — deployment approval required

## Scope and privacy

The homepage footer displays an aggregate **Homepage views** count, not unique people or site-wide visits. A reload may count again; disabled JavaScript, blocked requests, offline use and failed writes can undercount. Automated clients can inflate a public counter; origin checks discourage accidental cross-site increments, not deliberate abuse. There is no historical backfill. The counter starts at zero when the migration is applied, and only reports actual successful increments. No cookies, fingerprints, persistent visitor identifiers, stored IP addresses, user-agent records, referral URLs or individual event history are used by this implementation. The existing theme setting and all game storage are unchanged. Cloudflare still operates the network service; review account-level request logging separately. Worker observability is disabled in the proposed configuration.

The ABC game and externally hosted Circus Rooster remain untouched. This counter measures homepage loads only. For private traffic reporting across the homepage and ABC, use Cloudflare Web Analytics after approval. The separate GitHub Pages origin is not automatically included.

## Before merging/deploying

The owner has approved the Cloudflare setup and confirmed the singleton row was initialized to zero in the dashboard. Do not reset it. Preview configuration omits the production database binding; the server and browser additionally allow counting only on https://leo-interactive.coltt4x4.workers.dev. Keep the account on Workers Free, and do not enable billable services or upgrade. Create a D1 database called `leo-interactive-counter` in the correct account. Capture the actual database ID from Cloudflare; no placeholder ID should be deployed. Add this to wrangler.jsonc alongside the existing fields:

```json
"d1_databases": [
  {
    "binding": "VISITOR_COUNTER",
    "database_name": "leo-interactive-counter",
    "database_id": "<actual database ID>",
    "migrations_dir": "migrations"
  }
]
```

From an authorized environment with Wrangler (official Cloudflare CLI) and the correct account selected, run:

```sh
npx wrangler d1 migrations apply leo-interactive-counter --remote
```

Then review the deployment branch and deploy through the existing Git integration, or the owner's existing authorized deployment process. Keep production routes unchanged. The selective Worker route applies only to /api/homepage-view; files are served as static assets as before. Without the binding, the endpoint returns 503 and the footer shows Unavailable. The site itself remains usable. Do not reset the database on redeploy.

Cloudflare Workers Free and D1 Free are quota-limited. Confirm plan and current quotas in the dashboard before activation. Do not upgrade to resolve limits. A failed count must remain unavailable; never estimate it.

## Private Web Analytics (separate approval)

In the Cloudflare dashboard open Web Analytics, Add a site, and select or enter `leo-interactive.coltt4x4.workers.dev`. For manual installation, copy the actual site-specific beacon from Manage site; add it once to the homepage and ABC HTML before the closing body tag. If Cloudflare supports automatic setup for this hostname, use that instead of adding a duplicate. Verify private reporting in the dashboard. If editing ABC HTML, review its service-worker caching/versioning and test Safari before deploying; keep all language files and achievements intact. No token, account credentials or additional third-party scripts are included in this branch. The dashboard's page-view and visit metrics will differ from the homepage-only public counter. Counts may be blocked or sampled and are not historical before activation.

Sources:
- https://developers.cloudflare.com/web-analytics/about/
- https://developers.cloudflare.com/web-analytics/get-started/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/

## Acceptance / rollback

Run the isolated local checks from the repository root with Node 24+: `node tests/visitor-counter.mjs`. These use an in-memory SQLite database and mocked browser/Worker bindings, never production data.

- On previews, the production counter is deliberately disabled and no D1 binding is supplied. Verify that the preview footer reports Unavailable and that no production row is changed. Test counting locally against isolated in-memory SQLite, then verify real page views on the production hostname.
- Check missing binding, network failure, blocked requests and invalid responses display Unavailable without breaking the page.
- Confirm no cookies, identifiers, or individual records are created by the counter; inspect the singleton row only.
- Confirm GET and cross-origin POST do not mutate the total.
- Test dark/light theme, mobile Safari, ABC languages/audio/offline operation, local achievements, links and Circus Rooster.
- If enabling private analytics, verify its beacon is present once per included page and the dashboard reports traffic.
- For rollback, revert the deployment commit or use the existing Worker rollback procedure. Preserve the database so counts are not lost. Disable the analytics site or remove the beacon separately if appropriate.
