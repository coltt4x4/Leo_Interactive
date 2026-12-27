import {makeQuestion,levelFor} from './session.js';
import { sameAnswer } from '../math/check.js';
import { el, clear, focusFirst } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { createActivity } from '../activities/index.js';
import { announce } from '../core/a11y.js';
import { sfx, speak } from '../core/audio.js';
import { recordAttempt, save, isMastered } from '../core/state.js';
import { TOPICS } from '../curriculum/worlds.js';
import { checkBadges } from './achievements.js';
import { go } from '../core/router.js';
import { mascot, worldTitle, starStrip } from './journey.js';
import { renderWorkboard } from './workboard.js';

export function runPlay(host, cfg) {
  const { profile, mode, world, topicId, count = 10, seed = '', queue, onFinish } = cfg;
  const rng = cfg.rng;
  let index = 0, correctCount = 0, answered = false;
  const timed = !!cfg.timed && mode === 'adventure';
  let timerId = null, secondsLeft = queue.length*30, finished=false;

  const head = el('div', { class: 'card quest-head art-'+world });
  const gems=el('span',{class:'quest-gems'},'');
  head.append(el('div',{class:'quest-title'},el('strong',{},worldTitle(world)),gems));
  const bar = el('div', { class: 'progressbar' }, el('span', { style: 'width:0%' }));
  const meta = el('p', { class: 'chips' });
  head.append(bar, meta);

  const card = el('div', { class: 'card quest-card' });
  const leo=mascot('answer-leo');
  const leoMessage=el('span',{class:'leo-message'},t('journey.encourage'));
  const companion=el('div',{class:'quest-companion'},leo,leoMessage);
  card.append(companion);
  const promptEl = el('p', { class: 'prompt', id: 'q-prompt' });
  const activityHost = el('div', { class: 'stage' });
  const feedback = el('div', { class: 'feedback', role: 'status' }, t('fb.pickAnswer'));
  const hintBoard = el('div', { id:'visual-hint', hidden:true });
  const stepsEl = el('div', { id:'worked-steps', hidden:true });
  const btnRow = el('div', { class: 'btn-row' });
  card.append(promptEl, activityHost, feedback, hintBoard, stepsEl, btnRow);
  host.append(head, card);

  const btnCheck = el('button', { type: 'button', class: 'btn' }, t('btn.check'));
  const btnHint = el('button', { type: 'button', class: 'btn secondary' }, t('btn.hint'));
  const btnExplain = el('button', { type: 'button', class: 'btn ghost', 'aria-controls': 'worked-steps', 'aria-expanded': 'false' }, t('btn.explain'));
  const btnNext = el('button', { type: 'button', class: 'btn', hidden: true }, t('btn.next'));
  const btnQuit = el('button', { type: 'button', class: 'btn ghost' }, t('btn.exit'));
  btnRow.append(btnCheck, btnHint, btnExplain, btnNext, btnQuit);

  let activity = null;
  const api = {
    t, resolve, rng, announce,
    touch: matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0,
    same: sameAnswer,
    promptText: () => promptEl.textContent
  };
  function updateHead() {
    bar.firstChild.style.width = `${((index+(answered?1:0)) / queue.length) * 100}%`;
    gems.textContent=t('journey.correctCount',{n:correctCount});
    const topic = TOPICS[queue[Math.min(index, queue.length - 1)].topicId];
    clear(meta);
    meta.append(
      el('span', { class: 'chip' }, t('label.question', { n: Math.min(index + 1, queue.length), total: queue.length })),
      el('span', { class: 'chip' }, resolve({ key: topic.nameKey })),
      el('span', { class: 'chip' }, t('label.level', { level: queue[Math.min(index, queue.length - 1)].level })),
      ...(timed ? [el('span', { class: 'chip' }, t('label.timeLeft', { s: secondsLeft }))] : [])
    );
  }

  function load() {
    answered = false;
    leo.className='leo-mascot answer-leo';leoMessage.textContent=t('journey.encourage');
    clear(activityHost);
    feedback.className = 'feedback';
    feedback.textContent = t('fb.pickAnswer');
    stepsEl.hidden = true; clear(stepsEl);
    hintBoard.hidden = true; clear(hintBoard);
    btnExplain.setAttribute('aria-expanded', 'false'); btnExplain.textContent = t('btn.explain');
    btnNext.hidden = true; btnCheck.disabled = false;

    if (index >= queue.length) return finish();
    let q = queue[index];
    if(profile.prefs.adaptive && mode!=='assess' && index>0) q=queue[index]=makeQuestion(q.topicId,levelFor(profile,q.topicId),rng);
    promptEl.textContent = resolve(q.prompt) || t('q.answerTheQuestion');
    promptEl.id = 'q-prompt';
    activityHost.setAttribute('aria-describedby', 'q-prompt');
    activity = createActivity(q.activity).mount(activityHost, q, api);
    updateHead();
    speak(promptEl.textContent);
    setTimeout(() => activity.focus(), 30);
  }

  function showFeedback(ok) {
    const q = queue[index];
    feedback.className = 'feedback ' + (ok ? 'good' : 'bad');
    clear(feedback);
    feedback.append(el('span', { class: 'icon', 'aria-hidden': 'true' }, ok ? '✓' : '↺'));
    feedback.append(document.createTextNode(ok ? t('fb.correct') : t('fb.notYet')));
    if (ok) { leo.className='leo-mascot answer-leo leo-cheer';leoMessage.textContent=t('journey.cheer');sfx.correct(); announce(t('fb.correct')); }
    else {
      leo.className='leo-mascot answer-leo leo-encourage';leoMessage.textContent=t('journey.tryAgain');sfx.gentle();
      feedback.append(el('div', { style: 'font-weight:500;margin-top:.35rem' },
        t('fb.gentleNudge', { answer: displayAnswer(q.answer) })));
      announce(t('fb.notYet'), true);
    }
  }

  function displayAnswer(a) {
    if (a == null) return '';
    if (typeof a === 'object') {
      if ('n' in a && 'd' in a) return `${a.n}/${a.d}`;
      if ('h' in a) return `${a.h}:${String(a.m).padStart(2, '0')}`;
      if ('x' in a) return `(${a.x}, ${a.y})`;
      if ('q' in a) return t('fb.quotientRemainder', { q: a.q, r: a.r });
      return Array.isArray(a) ? a.join(', ') : JSON.stringify(a);
    }
    return String(a);
  }

  btnCheck.addEventListener('click', () => {
    if (answered || finished) return;
    if (!activity.hasAnswer()) { announce(t('fb.needAnswer'), true); feedback.textContent = t('fb.needAnswer'); return; }
    const ok = activity.validate(activity.answer());
    answered = true;
    activity.reveal(ok);
    showFeedback(ok);
    if (ok) correctCount++;
    const topic = TOPICS[queue[index].topicId];
    recordAttempt(profile, { topicId: topic.id, correct: ok, difficulty: queue[index].level, mode, topicName: t(topic.nameKey) });
    const earned = checkBadges(profile);
    if (earned.length) { save(profile); sfx.badge(); announce(t('badge.earned', { name: t(earned[0].nameKey) })); }
    btnCheck.disabled = true;
    btnNext.hidden = false;
    btnNext.focus();
    updateHead();
  });

  btnHint.addEventListener('click', () => {
    const h = activity.hint();
    feedback.className = 'feedback';
    feedback.textContent = '💡 ' + h;
    clear(hintBoard);
    const board = renderWorkboard(queue[index], true);
    hintBoard.hidden = !board || !stepsEl.hidden;
    if (board) hintBoard.append(board);
    announce(h);
    speak(h);
  });

  btnExplain.addEventListener('click', () => {
    const show = stepsEl.hidden;
    clear(stepsEl);
    if (show) {
      const question=queue[index], board=renderWorkboard(question);
      hintBoard.hidden=true; clear(hintBoard);
      if (board) stepsEl.append(board);
      // Keep the original written explanations for topics without a board,
      // and for word problems where the story-to-equation reasoning matters.
      if (!board || (!board.querySelector('.concept-visual') && (question.prompt?.key?.startsWith('wp.') || question.prompt?.key?.startsWith('q.missing')))) {
        const list=el('ol',{class:'steps worked-steps'});
        activity.steps().forEach(s => list.append(el('li', {}, s)));
        stepsEl.append(list);
      }
    }
    stepsEl.hidden = !show;
    btnExplain.setAttribute('aria-expanded', String(show));
    btnExplain.textContent = t(show ? 'worked.hide' : 'btn.explain');
    if (show) announce(t('fb.stepsShown'));
  });

  btnNext.addEventListener('click', () => { index++; load(); });
  btnQuit.addEventListener('click', () => go('world', { world, mode }));

  host.addEventListener('keydown', e => {
    if (!e.defaultPrevented && !finished && e.key === 'Enter' && !e.shiftKey && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      (btnNext.hidden ? btnCheck : btnNext).click();
    }
  });

  function finish() {
    if(finished)return; finished=true; clearInterval(timerId);
    bar.firstChild.style.width = '100%';
    clear(head); clear(card);
    const pct = queue.length ? Math.round((correctCount / queue.length) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    head.append(el('h2', {}, t(cfg.stage?(stars?'journey.stageComplete':'journey.stageRetry'):'screen.doneTitle')));
    card.classList.add('quest-result');
    card.append(mascot('result-leo'),el('div',{class:'reward-chest','aria-hidden':'true'},stars?'✦':'◇'));
    if(cfg.stage)card.append(el('p',{class:'reward-earned'},t('journey.newStars',{n:Math.max(0,stars-(cfg.priorStars||0))})));
    card.append(
      el('p', { class: 'stars', 'aria-label': t('label.starsCount', { n: stars }) }, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars)),
      el('p', {}, t('screen.doneScore', { correct: correctCount, total: queue.length, pct })),
      el('p', {}, t('screen.doneMessage'))
    );
    const row = el('div', { class: 'btn-row' });
    row.append(
      el('button', { type: 'button', class: 'btn', onclick: () => go('world', { world, mode }) }, t('btn.backToWorld')),
      el('button', { type: 'button', class: 'btn secondary', onclick: () => cfg.onReplay?.() }, t('btn.playAgain'))
    );
    if(cfg.stage&&stars&&cfg.onNextStage)row.prepend(el('button',{type:'button',class:'btn hero-cta',onclick:cfg.onNextStage},t('journey.nextStage')));
    card.append(row);
    announce(t('screen.doneScore', { correct: correctCount, total: queue.length, pct }));
    if (onFinish) onFinish({ correct: correctCount, total: queue.length, stars });
  }

  load();
  if(timed){const deadline=Date.now()+secondsLeft*1000;timerId=setInterval(()=>{if(!host.isConnected){clearInterval(timerId);return;}secondsLeft=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!secondsLeft){finish();return;}updateHead();},250);}
  focusFirst(card);
  return { finish };
}
