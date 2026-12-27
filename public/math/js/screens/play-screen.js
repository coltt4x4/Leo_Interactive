import { el, clear } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { activeProfile, save } from '../core/state.js';
import { buildQueue, reviewQueue, makeRng } from '../game/session.js';
import { runPlay } from '../game/play.js';
import { checkBadges } from '../game/achievements.js';
import { go } from '../core/router.js';
import { stagePool, stageStars, stageUnlocked, worldTitle, mascot } from '../game/journey.js';

export const title = () => t('screen.play');

export function render(host, params) {
  const profile = activeProfile();
  const mode = params.mode || 'practice';
  const world = params.world || profile.world;
  const count = mode==='adventure' && params.stage===5 ? stagePool(world,5).length : params.count || (mode === 'assess' ? 12 : mode === 'adventure' ? 8 : 10);

  clear(host);
  const card = el('div', { class: 'card quest-intro art-'+world });
  if(mode==='adventure' && params.stage && !stageUnlocked(profile,world,params.stage)){go('world',{world,mode:'adventure'},{replace:true});return;}
  card.append(mascot('quest-leo'));
  card.append(el('p',{class:'eyebrow'},worldTitle(world)+(params.stage?' · '+t('screen.stage',{n:params.stage}):'')));
  card.append(el('h2', {}, t('mode.' + mode)));
  card.append(el('p', {}, t('mode.' + mode + '.sub')));

  const startBtn = el('button', { type: 'button', class: 'btn' }, t('btn.start'));
  const opts = el('div', {});

  if (mode === 'adventure') {
    const timedBox = el('label', { class: 'switch' },
      el('input', { type: 'checkbox', id: 'opt-timed' }), el('span', {}, t('label.optionalTimer')));
    const seedInput = el('input', { type: 'text', id: 'opt-seed', value: profile.prefs.seed || '', placeholder: t('label.seedPlaceholder'), maxlength: 24 });
    opts.append(timedBox, el('div', { class: 'field' }, el('label', { for: 'opt-seed' }, t('label.seed')), seedInput));
  }

  startBtn.addEventListener('click', () => {
    const seed = opts.querySelector('#opt-seed')?.value || '';
    const timed = !!opts.querySelector('#opt-timed')?.checked;
    const queue = mode === 'review'
      ? reviewQueue(profile, world, count)
      : buildQueue({ profile, world, topicId: params.topicId, count, seed, rng: makeRng(seed), topicIds: mode==='adventure'&&params.stage?stagePool(world,params.stage):undefined });
    clear(host);
    runPlay(host, {
      profile, mode, world, topicId: params.topicId, stage: params.stage, count, seed, queue,
      timed, rng: makeRng(seed),
      priorStars: params.stage?stageStars(profile,world,params.stage):0,
      onNextStage: params.stage && params.stage<5 ? ()=>go('play',{...params,stage:params.stage+1},{replace:true}) : null,
      onReplay: () => go("play",params,{replace:true}),
      onFinish: res => {
        if (mode === 'adventure' && params.stage) {
          const key = `${world}.stage${params.stage}`;
          profile.adventure[key] = Math.max(stageStars(profile,world,params.stage), res.stars);
          checkBadges(profile);
          save(profile);
        }
      }
    });
  });

  card.append(opts, el('div', { class: 'btn-row' }, startBtn,
    el('button', { type: 'button', class: 'btn ghost', onclick: () => go('world', { world, mode }) }, t('btn.cancel'))));
  host.append(card);
}
