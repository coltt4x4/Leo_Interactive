import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { sv } from '../core/dom.js';
import { sfx } from '../core/audio.js';
import { mount as entryMount } from './entry.js';

/** Tap-to-count objects, then confirm with numeric entry. Fully keyboard operable. */
export function mount(host, q, api) {
  const { n, kind: item = 'apple', rows: originalRows = 1 } = q.data;
  const rows = Math.max(originalRows, Math.ceil(n / (api.touch ? 5 : 10)));
  let tapped = 0, locked = false;
  const perRow = Math.ceil(n / rows);
  const cell = 52, pad = 10;
  const svg = sv('svg', { viewBox: `0 0 ${pad * 2 + perRow * cell} ${pad * 2 + rows * cell}`,
    role: 'group', 'aria-label': t('a11y.countObjects'), style: 'max-width:100%;height:auto' });

  for (let i = 0; i < n; i++) {
    const cx = pad + (i % perRow) * cell + cell / 2, cy = pad + Math.floor(i / perRow) * cell + cell / 2;
    const g = sv('g', { tabindex: '0', role: 'button', 'aria-label': t('a11y.countItem', { i: i + 1 }),
      style: 'cursor:pointer', 'data-i': String(i) });
    g.append(sv('circle', { cx, cy, r: 19, fill: '#fff', stroke: '#20302a', 'stroke-width': 2 }));
    g.append(sv('text', { x: cx, y: cy + 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 'bold', fill: '#20302a' }, ({apple:'🍎',star:'⭐',leaf:'🍃',fish:'🐟'})[item]||'◆'));
    const mark = () => {
      if (locked || g.dataset.done === '1') return;
      g.dataset.done = '1'; tapped++;
      g.querySelector('circle').setAttribute('fill', '#4f9d69');
      g.querySelector('text').textContent = String(tapped);
      sfx.tap(); api.announce(t('a11y.counted', { count: tapped }));
    };
    g.addEventListener('click', mark);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(); } });
    svg.append(g);
  }
  host.append(el('div', { class: 'visual' }, svg));
  const entryHost = el('div', {});
  host.append(entryHost);
  const inner = entryMount(entryHost, { ...q, visual: null }, api);

  return {
    focus: () => inner.focus(),
    answer: () => inner.answer(),
    hasAnswer: () => inner.hasAnswer(),
    validate: v => inner.validate(v),
    reveal: c => { locked = true; inner.reveal(c); },
    hint: () => inner.hint(),
    steps: () => inner.steps(),
    reset: () => { tapped = 0; locked = false; svg.querySelectorAll('g').forEach(g => { g.dataset.done = ''; g.querySelector('circle').setAttribute('fill', '#fff'); g.querySelector('text').textContent = ({apple:'🍎',star:'⭐',leaf:'🍃',fish:'🐟'})[item]||'◆'; }); inner.reset(); }
  };
}
