let liveEl, alertEl;

export function initA11y() { liveEl = document.getElementById('live'); alertEl = document.getElementById('alert-live'); }

export function announce(msg, assertive = false) {
  const node = assertive ? alertEl : liveEl;
  if (!node) return;
  node.textContent = '';
  setTimeout(() => { node.textContent = msg; }, 40);
}

export function applyPrefs(prefs) {
  const root = document.documentElement;
  root.dataset.contrast = prefs.contrast ? 'high' : 'normal';
  root.dataset.motion = prefs.motion === 'reduced' ? 'reduced' : 'full';
  root.style.setProperty('--ui-scale', String(Math.min(1.8, Math.max(0.85, prefs.textScale || 1))));
}

export function trapFocus(container, e) {
  const f = [...container.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')]
    .filter(n => !n.disabled && n.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
