import { el, clear } from '../core/dom.js';
import { t, resolve, setLang } from '../core/i18n.js';
import { WORLDS, topicsOf } from '../curriculum/worlds.js';
import { listProfiles, loadProfile, createProfile, setActive, activeProfile, save, isMastered } from '../core/state.js';
import { go, reset } from '../core/router.js';
import { applyPrefs, announce } from '../core/a11y.js';
import { setAudioPrefs } from '../core/audio.js';
import { worldTitle, worldStars, totalStars, nextStage, worldArt, mascot, worldSummary } from '../game/journey.js';

export const title = () => t('app.title');
export function render(host) {
  let profile=activeProfile();
  if(!profile){profile=createProfile(t('profile.player'));setActive(profile.id);}
  setLang(profile.prefs.lang);applyPrefs(profile.prefs);setAudioPrefs(profile.prefs);
  clear(host);
  const select=el('select',{'aria-label':t('label.profile'),onchange:e=>{setActive(e.target.value);reset('home');}});
  listProfiles().forEach(id=>{const p=loadProfile(id);if(p)select.append(el('option',{value:id,selected:id===profile.id},p.label));});
  const profilebar=el('div',{class:'journey-profile'},el('div',{class:'profile-control'},select,el('button',{class:'btn secondary',type:'button',onclick:()=>{createProfile(t('profile.player')+' '+(listProfiles().length+1));reset('home');announce(t('profile.created'));}},t('btn.newProfile'))),el('div',{class:'wallet'},el('span',{class:'wallet-star','aria-hidden':'true'},'★'),t('journey.stars',{n:totalStars(profile),total:90})));
  host.append(profilebar);
  const hero=el('section',{class:'journey-hero art-'+profile.world},
    el('div',{class:'hero-content'},
      el('p',{class:'eyebrow'},t('journey.greeting',{name:profile.label})),
      el('h2',{},t('journey.heroTitle')),
      el('p',{},t('journey.heroSub')),
      el('button',{class:'btn hero-cta',type:'button',onclick:()=>go('world',{world:profile.world,mode:'adventure'})},t('journey.continue'),el('span',{'aria-hidden':'true'},' →')),
      el('small',{},worldTitle(profile.world)+' · '+t('screen.stage',{n:nextStage(profile,profile.world)}))),
    mascot('hero-leo'));
  host.append(hero);
  const explorer=el('section',{class:'world-section'},el('div',{class:'section-heading'},el('h2',{},t('screen.chooseWorld')),el('span',{class:'eyebrow'},t('journey.sixWorlds'))));
  const grid=el('div',{class:'world-grid'});
  WORLDS.forEach(w=>{
    const mastered=topicsOf(w.id).filter(tp=>isMastered(profile,tp.id)).length;
    const n=worldStars(profile,w.id);
    grid.append(el('button',{type:'button',class:'world-card art-'+w.id, 'aria-label':worldTitle(w.id)+' — '+worldSummary(profile,w.id),onclick:()=>{profile.world=w.id;save(profile);go('world',{world:w.id,mode:'adventure'});}},
      el('span',{class:'world-grade'},t('screen.gradeLabel',{grade:w.grade})),
      el('div',{class:'world-card-bottom'},el('strong',{},worldTitle(w.id)),el('span',{class:'world-description'},t(w.blurbKey)),
        el('div',{class:'world-meter',role:'progressbar','aria-valuemin':0,'aria-valuemax':15,'aria-valuenow':n,'aria-label':t('journey.stars',{n,total:15})},el('i',{style:'width:'+(n/15*100)+'%'})),
        el('span',{class:'world-card-stats'},'★ '+n+'/15 · '+t('screen.masteredCount',{n:mastered,total:topicsOf(w.id).length})))));
  });
  explorer.append(grid);host.append(explorer);
  const modes=el('section',{class:'card mode-panel'},el('h2',{},t('screen.chooseMode')));
  const modegrid=el('div',{class:'mode-grid'});
  for(const [id,icon] of [['learn','📖'],['practice','✏️'],['review','↻'],['assess','✓']]){
    modegrid.append(el('button',{type:'button',class:'mode-card',onclick:()=>go(id==='review'||id==='assess'?'play':'world',{world:profile.world,mode:id})},el('span',{class:'mode-icon','aria-hidden':'true'},icon),el('span',{},el('strong',{},t('mode.'+id)),el('small',{},t('mode.'+id+'.sub')))));
  }
  modes.append(modegrid);host.append(modes);
  const links=el('div',{class:'btn-row support-links'});
  for(const [id,key] of [['progress','nav.progress'],['achievements','nav.achievements'],['parent','nav.parent'],['help','nav.help']])links.append(el('button',{class:'btn ghost',type:'button',onclick:()=>go(id)},t(key)));
  host.append(links);
}
