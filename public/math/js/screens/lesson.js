import { el, clear } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { TOPICS } from '../curriculum/worlds.js';
import { activeProfile, save } from '../core/state.js';
import { makeQuestion, makeRng, levelFor } from '../game/session.js';
import { createActivity } from '../activities/index.js';
import { go } from '../core/router.js';
import { announce } from '../core/a11y.js';
import { sameAnswer } from '../math/check.js';
import { speak } from '../core/audio.js';
import { renderWorkboard } from '../game/workboard.js';

export const title = () => t('screen.lesson');

export function render(host, params) {
  const profile = activeProfile();
  const topic = TOPICS[params.topicId];
  if (!topic) return go('home');
  clear(host);

  const info = el('div', { class: 'card' });
  info.append(
    el('h2', {}, `${topic.icon} ${resolve({ key: topic.nameKey })}`),
    el('p', {}, resolve({ key: topic.explainKey })),
    el('p', { class: 'chips' }, topic.ccss.map(c => el('span', { class: 'chip' }, c)))
  );
  const speakBtn = el('button', { type: 'button', class: 'btn ghost' }, t('btn.readAloud'));
  speakBtn.addEventListener('click', () => speak(info.textContent));
  info.append(speakBtn);
  host.append(info);

  // Worked example with a fixed seed so the demo is stable and reproducible.
  const demo = makeQuestion(topic.id, topic.levels[0], makeRng('demo:' + topic.id));
  const ex = el('div', { class: 'card' });
  ex.append(el('h3', {}, t('screen.workedExample')));
  ex.append(el('p', { class: 'prompt' }, resolve(demo.prompt)));
  const demoHost = el('div', { class: 'stage' });
  ex.append(demoHost);
  const api = makeApi();
  const ctrl = createActivity(demo.activity).mount(demoHost, demo, api);
  const showBtn = el('button', { type: 'button', class: 'btn secondary', 'aria-controls': 'lesson-worked-steps', 'aria-expanded': 'false' }, t('btn.showSteps'));
  const steps = el('div', { id: 'lesson-worked-steps', hidden: true });
  showBtn.addEventListener('click', () => {
    const show = steps.hidden;
    clear(steps);
    if (show) {
      const board=renderWorkboard(demo);
      if(board)steps.append(board);
      if (!board || (!board.querySelector('.concept-visual') && (demo.prompt?.key?.startsWith('wp.') || demo.prompt?.key?.startsWith('q.missing')))) {
        const list=el('ol',{class:'steps worked-steps'});
        demo.steps.map(resolve).filter(Boolean).forEach(s => list.append(el('li', {}, s)));
        steps.append(list);
      }
    }
    steps.hidden = !show;
    showBtn.setAttribute('aria-expanded', String(show));
    showBtn.textContent = t(show ? 'worked.hide' : 'btn.showSteps');
  });
  ex.append(showBtn, steps);
  host.append(ex);

  // Try it yourself
  const tryCard = el('div', { class: 'card' });
  tryCard.append(el('h3', {}, t('screen.tryIt')));
  let q = makeQuestion(topic.id, levelFor(profile, topic.id), makeRng());
  const promptEl = el('p', { class: 'prompt' }, resolve(q.prompt));
  const actHost = el('div', { class: 'stage' });
  const fb = el('div', { class: 'feedback', role: 'status' }, t('fb.pickAnswer'));
  const check = el('button', { type: 'button', class: 'btn' }, t('btn.check'));
  const next = el('button', { type: 'button', class: 'btn secondary' }, t('btn.next'));
  const hintBtn = el('button', { type: 'button', class: 'btn ghost' }, t('btn.hint'));
  const tryHint=el('div',{hidden:true});
  check.addEventListener('click', () => {
    if(!tryCtrl.hasAnswer()){fb.textContent=t("fb.needAnswer");return;}
    const ok = tryCtrl.validate(tryCtrl.answer());
    fb.className = 'feedback ' + (ok ? 'good' : 'bad');
    fb.textContent = ok ? '✓ ' + t('fb.correct') : '↺ ' + t('fb.tryAnother');
    announce(fb.textContent);
  });
  hintBtn.addEventListener('click', () => {
    fb.className = 'feedback'; fb.textContent = '💡 ' + tryCtrl.hint();
    clear(tryHint); const board=renderWorkboard(q,true); tryHint.hidden=!board;if(board)tryHint.append(board);
  });
  next.addEventListener('click', () => {
    const nq = makeQuestion(topic.id, levelFor(profile, topic.id), makeRng()); q=nq;
    clear(tryHint);tryHint.hidden=true;
    clear(actHost);
    promptEl.textContent = resolve(nq.prompt);
    tryCtrl=createActivity(nq.activity).mount(actHost, nq, api);
    fb.className = 'feedback'; fb.textContent = t('fb.pickAnswer');
  });
  tryCard.append(promptEl, actHost, fb, tryHint, el('div', { class: 'btn-row' }, check, hintBtn, next));
  let tryCtrl=createActivity(q.activity).mount(actHost, q, api);
  host.append(tryCard);

  profile.lessons[topic.id] = Date.now(); save(profile);
  const back = el('div', { class: 'btn-row' });
  back.append(el('button', { type: 'button', class: 'btn ghost', onclick: () => go('world', { world: topic.world, mode: 'learn' }) }, t('btn.backToWorld')));
  host.append(back);
}

function makeApi() {
  return {
    t, resolve, rng: makeRng(), announce, touch: matchMedia('(pointer:coarse)').matches,
    promptText: () => '',
    same: sameAnswer
  };
}
