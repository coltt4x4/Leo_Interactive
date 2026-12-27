import { el, clear } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { coverage } from '../curriculum/registry.js';
import { activeProfile } from '../core/state.js';

export const title = () => t('nav.parent');

export function render(host) {
  clear(host);
  const intro = el('div', { class: 'card' });
  intro.append(el('h2', {}, t('nav.parent')), el('div', { class: 'prose' },
    el('p', {}, t('parent.intro1')), el('p', {}, t('parent.intro2')), el('p', {}, t('parent.intro3'))));
  host.append(intro);

  const privacy = el('div', { class: 'card' });
  privacy.append(el('h3', {}, t('parent.privacy')), el('p', {}, t('parent.privacyBody')));
  host.append(privacy);

  const map = el('div', { class: 'card' });
  map.append(el('h3', {}, t('parent.curriculumMap')));
  coverage().forEach(row => {
    const d = el('details', {}, el('summary', {}, `${row.grade} — ${resolve({ key: row.nameKey })}`));
    const ul = el('ul');
    row.topics.forEach(tp => ul.append(el('li', {},
      el('strong', {}, resolve({ key: tp.nameKey })), ' — ', tp.ccss.join(', '),
      el('em', {}, ` (${t('label.levels', { lo: tp.levels[0], hi: tp.levels[1] })})`))));
    d.append(ul);
    map.append(d);
  });
  host.append(map);

  const tips = el('div', { class: 'card' });
  tips.append(el('h3', {}, t('parent.tips')));
  const ul = el('ul');
  ['parent.tip1', 'parent.tip2', 'parent.tip3', 'parent.tip4', 'parent.tip5'].forEach(k => ul.append(el('li', {}, t(k))));
  tips.append(ul);
  host.append(tips);
}
