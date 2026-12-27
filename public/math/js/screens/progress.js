import { el, clear } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { activeProfile, save, topicStat, accuracy, isMastered, deleteProfile } from '../core/state.js';
import { WORLDS, topicsOf } from '../curriculum/worlds.js';
import { exportProfile, downloadJSON, validateImport, sanitizeImported } from '../game/portability.js';
import { go } from '../core/router.js';
import { get, set } from '../core/storage.js';
import { announce } from '../core/a11y.js';

export const title = () => t('nav.progress');

export function render(host) {
  const p = activeProfile();
  clear(host);

  const summary = el('div', { class: 'card' });
  const acc = p.totalAttempts ? Math.round((p.totalCorrect / p.totalAttempts) * 100) : 0;
  summary.append(el('h2', {}, t('nav.progress')),
    el('p', {}, t('screen.attemptSummary', { attempts: p.totalAttempts, correct: p.totalCorrect, acc })));
  host.append(summary);

  WORLDS.forEach(w => {
    const card = el('div', { class: 'card' });
    card.append(el('h3', {}, `${w.icon} ${resolve({ key: w.nameKey })}`));
    const table = el('table', { class: 'data' });
    table.append(el('thead', {}, el('tr', {},
      el('th', {}, t('label.topic')), el('th', {}, t('label.attempts')),
      el('th', {}, t('label.accuracy')), el('th', {}, t('label.status')))));
    const body = el('tbody');
    topicsOf(w.id).forEach(topic => {
      const id=topic.id;
      const st = topicStat(p, id);
      const a = accuracy(p, id);
      body.append(el('tr', {},
        el('td', {}, resolve({ key: topic.nameKey })),
        el('td', {}, String(st.attempts)),
        el('td', {}, a == null ? '—' : Math.round(a * 100) + '%'),
        el('td', {}, isMastered(p, id) ? '★ ' + t('label.mastered') : st.attempts ? t('label.inProgress') : '—')));
    });
    table.append(body);
    card.append(table);
    host.append(card);
  });

  const tools = el('div', { class: 'card' });
  tools.append(el('h3', {}, t('screen.dataTools')));
  const fileInput = el('input', { type: 'file', accept: 'application/json', 'aria-label': t('btn.import') });
  const status = el('p', { role: 'status' });
  tools.append(el('div', { class: 'btn-row' },
    el('button', { type: 'button', class: 'btn secondary', onclick: () => {
      downloadJSON(exportProfile(p), 'leo-math-progress.json'); announce(t('screen.exported'));
    } }, t('btn.export')),
    fileInput,
    el('button', { type: 'button', class: 'btn ghost', onclick: () => {
      const f = fileInput.files[0];
      if (!f) { status.textContent = t('screen.noFile'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          const v = validateImport(data);
          if (!v.ok) { status.textContent = t('screen.importFailed', { errors: v.errors.join('; ') }); announce(status.textContent, true); return; }
          const clean = sanitizeImported(data);
          const idx = get('profiles.index', []);
          idx.push(clean.id);
          set('profiles.index',idx);
          save(clean);
          set('profiles.active',clean.id);
          status.textContent = t('screen.imported'); announce(t('screen.imported'));
          go('home', {}, { replace: true });
        } catch (e) { status.textContent = t('screen.importFailed', { errors: 'invalid JSON' }); }
      };
      reader.readAsText(f);
    } }, t('btn.import'))), status);

  tools.append(el('div', { class: 'btn-row' },
    el('button', { type: 'button', class: 'btn warn', onclick: () => {
      if (confirm(t('screen.confirmDelete'))) { deleteProfile(p.id); go('home', {}, { replace: true }); }
    } }, t('btn.deleteProfile'))));
  host.append(tools);
}
