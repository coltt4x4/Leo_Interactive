const path = '/api/homepage-view';
const productionOrigin = 'https://leo-interactive.coltt4x4.workers.dev';

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== path) return env.ASSETS.fetch(request);
    // Fail closed on every preview/version URL, even if a production binding is present.
    if (url.origin !== productionOrigin || env.COUNTER_MODE === 'disabled') {
      return json({ error: 'Counter unavailable on previews' }, 503);
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
    // Browser-origin checks deter incidental cross-site requests, not determined bots.
    if (url.search || request.headers.get('Origin') !== url.origin ||
        request.headers.get('X-Leo-Counter') !== '1' ||
        request.headers.get('Sec-Fetch-Site') === 'cross-site') {
      return json({ error: 'Forbidden' }, 403);
    }
    if (!env.VISITOR_COUNTER) return json({ error: 'Counter unavailable' }, 503);
    try {
      // One atomic increment. Only a singleton integer is persisted.
      const row = await env.VISITOR_COUNTER.prepare(
        'UPDATE homepage_counter SET total = total + 1 WHERE id = 1 RETURNING total'
      ).first();
      if (!row || !Number.isSafeInteger(row.total) || row.total < 1) {
        return json({ error: 'Counter unavailable' }, 503);
      }
      return json({ total: row.total });
    } catch {
      return json({ error: 'Counter unavailable' }, 503);
    }
  }
};
