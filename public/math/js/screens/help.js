import { el, clear } from '../core/dom.js';
import { t } from '../core/i18n.js';

export const title = () => t('nav.help');

export function render(host) {
  clear(host);
  const card = el('div', { class: 'card' });
  card.append(el('h2', {}, t('nav.help')));
  const sections = [
    ['help.keyboard', ['help.key1', 'help.key2', 'help.key3', 'help.key4']],
    ['help.touch', ['help.touch1', 'help.touch2']],
    ['help.accessibility', ['help.a11y1', 'help.a11y2', 'help.a11y3', 'help.a11y4', 'help.a11y5']],
    ['help.offline', ['help.offline1', 'help.offline2']],
    ['help.privacy', ['help.privacy1', 'help.privacy2']]
  ];
  sections.forEach(([h, keys]) => {
    card.append(el('h3', {}, t(h)));
    const ul = el('ul');
    keys.forEach(k => ul.append(el('li', {}, t(k))));
    card.append(ul);
  });
  host.append(card);
}
