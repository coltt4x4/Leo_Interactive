import { el, clear } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { WORLD_BY_ID, topicsOf, TOPICS } from '../curriculum/worlds.js';
import { activeProfile, save, isMastered, needsPractice } from '../core/state.js';
import { go } from '../core/router.js';
import { worldTitle, worldStars, stageStars, stageUnlocked, stagePool, mascot, starStrip } from '../game/journey.js';

export const title = () => t('screen.world');
export function render(host, params) {
  const profile=activeProfile();
  const world=WORLD_BY_ID[params.world]||WORLD_BY_ID[profile.world];
  profile.world=world.id;save(profile);
  const mode=params.mode||'adventure';
  clear(host);
  host.append(el('section',{class:'world-hero art-'+world.id},el('div',{class:'hero-content'},el('p',{class:'eyebrow'},t('screen.gradeLabel',{grade:world.grade})),el('h2',{},worldTitle(world.id)),el('p',{},resolve({key:world.blurbKey})),el('span',{class:'wallet'},'★ '+t('journey.stars',{n:worldStars(profile,world.id),total:15}))),mascot('world-leo')));
  const mrow=el('div',{class:'mode-switch',role:'group','aria-label':t('label.mode')});
  for(const id of ['adventure','learn','practice','review','assess']){
    mrow.append(el('button',{type:'button',class:'btn'+(mode===id?'':' secondary'),'aria-pressed':String(mode===id),onclick:()=>go('world',{world:world.id,mode:id},{replace:true})},t('mode.'+id)));
  }
  host.append(mrow);
  if(mode==='adventure'){
    const map=el('section',{class:'journey-map art-'+world.id},el('div',{class:'map-heading'},el('h2',{},t('journey.map')),el('p',{},t('journey.mapHelp'))));
    const path=el('div',{class:'map-path'});
    for(let s=1;s<=5;s++){
      const n=stageStars(profile,world.id,s), unlocked=stageUnlocked(profile,world.id,s);
      const topics=stagePool(world.id,s).map(id=>t(TOPICS[id].nameKey));
      const btn=el('button',{type:'button',class:'map-stop'+(n?' is-complete':'')+(!unlocked?' is-locked':''),disabled:!unlocked, 'aria-label':t('screen.stage',{n:s})+' — '+(unlocked?t('journey.stars',{n,total:3}):t('journey.locked')),onclick:()=>go('play',{mode:'adventure',world:world.id,stage:s,count:8})},
        el('span',{class:'map-medallion','aria-hidden':'true'},n?'✓':unlocked?(s===5?'✦':String(s)):'🔒'),
        el('span',{class:'map-stop-copy'},el('strong',{},s===5?t('journey.finalChallenge'):t('screen.stage',{n:s})),el('small',{},s===5?t('journey.mixed'):topics.join(' · ')),starStrip(n)));
      path.append(btn);
    }
    map.append(path);host.append(map);
  } else if(mode==='review'||mode==='assess'){
    host.append(el('section',{class:'card'},el('h2',{},t('mode.'+mode)),el('p',{},t('mode.'+mode+'.sub')),el('button',{class:'btn',type:'button',onclick:()=>go('play',{mode,world:world.id})},t('btn.start'))));
  }
  const topics=el('section',{class:'card topics-panel'},el('h2',{},t('screen.topics')));
  const grid=el('div',{class:'grid wide'});
  topicsOf(world.id).forEach(tp=>{
    const mastered=isMastered(profile,tp.id), weak=needsPractice(profile,tp.id);
    grid.append(el('button',{type:'button',class:'tile topic-tile'+(mastered?' is-mastered':''),onclick:()=>mode==='learn'?go('lesson',{topicId:tp.id}):go('play',{mode:mode==='adventure'?'practice':mode,world:world.id,topicId:tp.id})},
      el('span',{class:'topic-icon','aria-hidden':'true'},tp.icon),el('span',{},t(tp.nameKey)),el('small',{class:'sub'},mastered?t('label.mastered'):weak?t('label.needsPractice'):tp.ccss.join(' · '))));
  });
  topics.append(grid);host.append(topics);
}
