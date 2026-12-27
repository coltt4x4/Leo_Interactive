import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { WORLDS, topicsOf } from '../curriculum/worlds.js';

export const WORLD_ORDER = ['k','g1','g2','g3','g4','g5'];
export function worldTitle(id) { return t('journey.world.' + id); }
export function stageStars(profile, world, stage) {
  return Math.max(0, Math.min(3, Math.floor(Number(profile.adventure?.[world+'.stage'+stage]) || 0)));
}
export function stageUnlocked(profile, world, stage) {
  return stage === 1 || stageStars(profile,world,stage-1)>0;
}
export function worldStars(profile, world) {
  return [1,2,3,4,5].reduce((n,s)=>n+stageStars(profile,world,s),0);
}
export function totalStars(profile) { return WORLD_ORDER.reduce((n,w)=>n+worldStars(profile,w),0); }
export function stagePool(world,stage) {
  const ids=topicsOf(world).map(p=>p.id);
  if(stage===5 || !stage) return ids;
  return ids.slice(Math.floor((stage-1)*ids.length/4),Math.floor(stage*ids.length/4));
}
export function nextStage(profile,world) {
  return [1,2,3,4,5].find(s=>!stageStars(profile,world,s)&&stageUnlocked(profile,world,s)) || 5;
}
export function mascot(extra='') {
  return el('img',{class:'leo-mascot '+extra,src:'assets/leo-mascot.webp',alt:'', 'aria-hidden':'true', draggable:'false'});
}
export function starStrip(count,max=3) {
  return el('span',{class:'journey-stars','aria-label':t('journey.stars',{n:count,total:max})},'★'.repeat(count)+'☆'.repeat(max-count));
}
export function worldArt(id,cls='') {
  return el('div',{class:'world-art art-'+id+' '+cls,'aria-hidden':'true'});
}
export function worldSummary(profile,id) {
  const w=WORLDS.find(w=>w.id===id);
  return t('screen.gradeLabel',{grade:w.grade})+' · '+t('journey.stars',{n:worldStars(profile,id),total:15});
}
