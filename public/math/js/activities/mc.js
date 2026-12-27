import { el, clear } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { renderVisual } from './visuals.js';
import { sfx, speak } from '../core/audio.js';

export function mount(host, q, api) {
  const state = { selected: null, locked: false };
  const list = el('div', { class: 'opt-list', role: 'group', 'aria-label': t('a11y.options') });
  const nodes = [];

  (q.options || []).forEach((opt, i) => {
    const label = resolve(opt.label);
    const btn = el('button', {
      type: 'button', class: 'opt', 'aria-pressed': 'false',
      'data-value': String(opt.value),
      onclick: () => select(i)
    },
      el('span', { class: 'mark', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)),
      el('span', {}, label)
    );
    nodes.push({ btn, opt });
    list.append(btn);
  });

  function select(i) {
    if (state.locked) return;
    state.selected = i;
    nodes.forEach((n, j) => n.btn.setAttribute('aria-pressed', String(j === i)));
    sfx.tap();
    speak(resolve(nodes[i].opt.label));
  }

  host.append(list);
  if (q.visual) { const v = renderVisual(q.visual.kind, q.visual); if (v) host.append(el('div', { class: 'visual' }, v)); }

  return {
    focus() { nodes[0]?.btn.focus(); },
    answer() { return state.selected == null ? null : nodes[state.selected].opt.value; },
    hasAnswer() { return state.selected != null; },
    validate(value) { return String(value) === String(q.answer); },
    reveal(correct) {
      state.locked = true;
      nodes.forEach((n, j) => {
        const isRight = String(n.opt.value) === String(q.answer);
        if (isRight) { n.btn.classList.add('correct'); n.btn.append(el('span', { class: 'mark', 'aria-hidden': 'true' }, '✓')); }
        else if (j === state.selected && !correct) { n.btn.classList.add('incorrect'); n.btn.append(el('span', { class: 'mark', 'aria-hidden': 'true' }, '•')); }
      });
    },
    hint() { return q.hints.length ? resolve(q.hints[0]) : ''; },
    steps() { return q.steps.map(resolve); },
    reset() { state.selected = null; state.locked = false; clear(list); },
    setPromptText() {}
  };
}
