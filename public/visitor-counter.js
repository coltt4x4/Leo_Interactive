// One anonymous count per homepage document load; no cookies or browser storage.
(async () => {
  const output = document.getElementById('homepage-views');
  if (!output || !['/', '/index.html'].includes(location.pathname) ||
      location.origin !== 'https://leo-interactive.coltt4x4.workers.dev') return;
  // Do not count offline loads or speculative prerenders until actually visible.
  if (document.prerendering) {
    await new Promise(resolve => document.addEventListener('prerenderingchange', resolve, { once: true }));
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('/api/homepage-view', {
      method: 'POST',
      headers: { 'X-Leo-Counter': '1' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'error',
      signal: controller.signal
    });
    if (!response.ok) return;
    const { total } = await response.json();
    if (Number.isSafeInteger(total) && total >= 1) {
      output.textContent = new Intl.NumberFormat(document.documentElement.lang || undefined).format(total);
    }
  } catch {
    // The site is fully usable when counting is unavailable. Never invent a total.
  } finally {
    clearTimeout(timer);
  }
})();
