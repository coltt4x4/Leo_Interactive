import { el, clear } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { renderVisual } from './visuals.js';
import { sfx } from '../core/audio.js';

/** Click-to-pair matching. No drag required, so it works with touch, mouse and keyboard. */
export function mount(host, q, api) {
  const pairs = q.data.pairs;
  const left = el('div', { class: 'col', role: 'list' });
  const right = el('div', { class: 'col', role: 'list' });
  const state = { links: new Map(), pending: null };

  const shuffledRight = api.rng.shuffle(pairs.map(p => p.dots));

  pairs.forEach((p, i) => {
    const b = el('button', { type: 'button', class: 'opt', role: 'listitem', 'aria-pressed': 'false', dataset: { side: 'l', idx: String(i) },
      onclick: () => pick('l', i) }, String(p.n));
    left.append(b);
  });
  shuffledRight.forEach((d, i) => {
    const b = el('button', { type: 'button', class: 'opt', role: 'listitem', 'aria-pressed': 'false', dataset: { side: 'r', idx: String(i), dots: String(d) },
      onclick: () => pick('r', i) }, renderVisual('counters', { n: d, rows: 1 }) || String(d));
    right.append(b);
  });

  function pick(side, idx) {
    if (state.pending && state.pending.side !== side) {
      const li = state.pending.side === 'l' ? state.pending.idx : idx;
      const ri = state.pending.side === 'r' ? state.pending.idx : idx;
      const lNode = left.children[li], rNode = right.children[ri];
      const dots = Number(rNode.dataset.dots);
      const num = Number(pairs[li].n);
      state.links.set(li, { rIdx: ri, dots, correct: dots === num });
      [lNode, rNode].forEach(n => { n.setAttribute('aria-pressed', 'true'); n.classList.add(dots === num ? 'correct' : 'incorrect'); });
      sfx.gentle();
      state.pending = null;
    } else if (state.pending && state.pending.side === side && state.pending.idx === idx) {
      state.pending = null;
      [...left.children, ...right.children].forEach(n => n.setAttribute('aria-pressed', 'false'));
    } else {
      state.pending = { side, idx };
      [...left.children, ...right.children].forEach(n => n.setAttribute('aria-pressed', 'false'));
      (side === 'l' ? left.children[idx] : right.children[idx]).setAttribute('aria-pressed', 'true');
    }
    api.announce(t('a11y.matchPicked', { side: t(side === 'l' ? 'label.number' : 'label.group') }));
  }

  host.append(el('div', { class: 'match-grid' },
    el('div', { class: 'pane' }, el('h3', {}, t('label.number')), left),
    el('div', { class: 'pane' }, el('h3', {}, t('label.group')), right)));

  return {
    focus() { left.firstChild?.focus(); },
    answer() { return [...state.links.values()]; },
    hasAnswer() { return state.links.size === pairs.length; },
    validate() { return state.links.size === pairs.length && [...state.links.values()].every(l => l.correct); },
    reveal() {},
    hint() { return api.resolve(q.hints[0] || { key: 'h.matchOneByOne' }); },
    steps() { return q.steps.map(api.resolve); },
    reset() { state.links.clear(); state.pending = null;
      [...left.children, ...right.children].forEach(n => { n.classList.remove('correct', 'incorrect'); n.setAttribute('aria-pressed', 'false'); }); }
  };
}
