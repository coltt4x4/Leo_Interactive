import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { resolve } from '../core/i18n.js';
import { sfx } from '../core/audio.js';

/** Ordering activity with move-up / move-down buttons (drag-free, keyboard friendly). */
export function mount(host, q, api) {
  let order = api.rng.shuffle(q.data.items.map((it, i) => i));
  const list = el('ol', { class: 'sortlist' });

  function draw() {
    list.textContent = '';
    order.forEach((itemIdx, pos) => {
      const item = q.data.items[itemIdx];
      const li = el('li', {},
        el('span', { style: 'flex:1' }, resolve(item.label)),
        el('button', { type: 'button', 'aria-label': t('a11y.moveUp'), disabled: pos === 0, onclick: () => move(pos, -1) }, '▲'),
        el('button', { type: 'button', 'aria-label': t('a11y.moveDown'), disabled: pos === order.length - 1, onclick: () => move(pos, 1) }, '▼')
      );
      list.append(li);
    });
  }
  function move(pos, dir) {
    const to = pos + dir;
    if (to < 0 || to >= order.length) return;
    [order[pos], order[to]] = [order[to], order[pos]];
    sfx.tap(); draw(); list.children[to].querySelector('button').focus();
  }
  draw();
  host.append(list);

  return {
    focus() { list.querySelector('button:not([disabled])')?.focus(); },
    answer() { return order.map(i => q.data.items[i].v); },
    hasAnswer() { return true; },
    validate(value) { return JSON.stringify(value) === JSON.stringify(q.data.sorted); },
    reveal() {},
    hint() { return api.resolve(q.hints[0] || { key: 'h.sortBySize' }); },
    steps() { return q.steps.map(api.resolve); },
    reset() { order = api.rng.shuffle(q.data.items.map((_, i) => i)); draw(); }
  };
}
