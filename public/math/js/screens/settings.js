import { el, clear } from '../core/dom.js';
import { t, LANGS, setLang, getLang } from '../core/i18n.js';
import { activeProfile, save } from '../core/state.js';
import { applyPrefs } from '../core/a11y.js';
import { setAudioPrefs, speak } from '../core/audio.js';
import { go } from '../core/router.js';

export const title = () => t('nav.settings');

export function render(host) {
  const p = activeProfile();
  clear(host);
  const card = el('div', { class: 'card' });
  card.append(el('h2', {}, t('nav.settings')));

  function persist() { save(p); applyPrefs(p.prefs); setAudioPrefs(p.prefs); }

  const langSel = el('select', { 'aria-label': t('label.language') });
  LANGS.forEach(([code, name]) => langSel.append(el('option', { value: code, selected: code === getLang() }, name)));
  langSel.addEventListener('change', () => { p.prefs.lang = langSel.value; setLang(langSel.value); persist(); go('settings', {}, { replace: true }); });
  card.append(field(t('label.language'), langSel));

  const diff = el('select', { 'aria-label': t('label.difficulty') });
  [[1, 'label.beginner'], [2, 'label.developing'], [3, 'label.advanced']].forEach(([v, k]) =>
    diff.append(el('option', { value: v, selected: p.prefs.difficulty === v }, t(k))));
  diff.addEventListener('change', () => { p.prefs.difficulty = +diff.value; persist(); });
  card.append(field(t('label.difficulty'), diff));

  card.append(toggle(t('label.adaptive'), p.prefs.adaptive, v => { p.prefs.adaptive = v; persist(); }));
  card.append(toggle(t('label.sound'), p.prefs.sound, v => { p.prefs.sound = v; persist(); }));
  card.append(toggle(t('label.speech'), p.prefs.speech, v => { p.prefs.speech = v; persist(); if (v) speak(t('fb.speechTest')); }));
  card.append(range(t('label.volume'), 0, 1, 0.1, p.prefs.volume, v => { p.prefs.volume = v; persist(); }));
  card.append(range(t('label.rate'), 0.6, 1.6, 0.1, p.prefs.rate, v => { p.prefs.rate = v; persist(); }));
  card.append(toggle(t('label.highContrast'), p.prefs.contrast, v => { p.prefs.contrast = v; persist(); }));
  card.append(toggle(t('label.reducedMotion'), p.prefs.motion === 'reduced', v => { p.prefs.motion = v ? 'reduced' : 'full'; persist(); }));
  card.append(range(t('label.textSize'), 0.85, 1.8, 0.05, p.prefs.textScale, v => { p.prefs.textScale = v; persist(); }));

  host.append(card);
  host.append(el('div', { class: 'btn-row' }, el('button', { type: 'button', class: 'btn ghost', onclick: () => go('home') }, t('btn.done'))));
}

const field = (label, control) => el('div', { class: 'field' }, el('label', {}, label), control);
function toggle(label, checked, fn) {
  const input = el('input', { type: 'checkbox', checked, id: 'tg-' + label.replace(/\W/g, '') });
  input.addEventListener('change', () => fn(input.checked));
  return el('div', { class: 'field' }, el('label', { class: 'switch', for: input.id }, input, el('span', {}, label)));
}
function range(label, min, max, stepv, value, fn) {
  const out = el('output', {}, String(value));
  const input = el('input', { type: 'range', min, max, step: stepv, value, 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = input.value; fn(parseFloat(input.value)); });
  return el('div', { class: 'field' }, el('label', {}, label), input, out);
}
