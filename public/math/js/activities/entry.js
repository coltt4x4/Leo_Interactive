import { el, clear } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { renderVisual } from './visuals.js';
import { sfx, speak } from '../core/audio.js';

export function mount(host, q, api) {
  const input = el('input', {
    type: 'text', inputmode: q.meta?.twoPart || typeof q.answer === 'string' && q.answer.includes('/') ? 'text' : 'decimal', autocomplete: 'off', enterkeyhint: 'done',
    'aria-label': t('a11y.answerField'), maxlength: 14
  });
  const keypad = el('div', { class: 'keypad' });
  ['1','2','3','4','5','6','7','8','9','0','.','/',' ','r','−','←','C'].forEach(k => {
    keypad.append(el('button', { type: 'button', onclick: () => press(k) }, k));
  });

  function press(k) {
    if (k === 'C') input.value = '';
    else if (k === '←') input.value = input.value.slice(0, -1);
    else if (k === '−') input.value = input.value.startsWith('-') ? input.value.slice(1) : '-' + input.value;
    else input.value += k;
    sfx.tap(); input.focus();
  }

  const row = el('div', { class: 'entry' }, input);
  host.append(row);
  if (api.touch && q.activity !== 'word') host.append(keypad);
  if (q.visual) { const v = renderVisual(q.visual.kind, q.visual); if (v) host.append(el('div', { class: 'visual' }, v)); }

  return {
    focus() { input.focus(); input.select(); },
    answer() { return input.value.trim(); },
    hasAnswer() { return input.value.trim() !== ''; },
    validate(value) { return api.same(value, q.answer, q.accept); },
    reveal() {},
    hint() { return q.hints.length ? api.resolve(q.hints[0]) : ''; },
    steps() { return q.steps.map(api.resolve); },
    reset() { input.value = ''; },
    speakPrompt() { speak(api.promptText()); }
  };
}
