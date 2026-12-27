import { el, clear } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { activeProfile } from '../core/state.js';
import { badgeList } from '../game/achievements.js';

export const title = () => t('nav.achievements');

export function render(host) {
  const p = activeProfile();
  clear(host);
  const list = badgeList(p);
  const earned = list.filter(b => b.earned).length;
  const card = el('div', { class: 'card' });
  card.append(el('h2', {}, t('nav.achievements')), el('p', {}, t('screen.badgeCount', { earned, total: list.length })));
  const grid = el('div', { class: 'grid' });
  list.forEach(b => grid.append(el('div', { class: 'badge' + (b.earned ? ' earned' : '') },
    el('span', { class: 'emoji', 'aria-hidden': 'true' }, b.earned ? b.icon : '🔒'),
    el('strong', {}, t(b.nameKey)),
    el('span', { class: 'sub' }, t(b.descKey)))));
  card.append(grid);
  host.append(card);
}
