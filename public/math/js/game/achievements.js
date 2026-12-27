import { t } from '../core/i18n.js';
import { worldStars } from './journey.js';
import { WORLDS, topicsOf } from '../curriculum/worlds.js';

export const BADGES = [
  { id: 'first-step', icon: '👣', nameKey: 'badge.firstStep', test: p => p.totalAttempts >= 1 },
  { id: 'ten-right', icon: '⭐', nameKey: 'badge.tenRight', test: p => p.totalCorrect >= 10 },
  { id: 'fifty-right', icon: '🌟', nameKey: 'badge.fiftyRight', test: p => p.totalCorrect >= 50 },
  { id: 'hundred-right', icon: '🏅', nameKey: 'badge.hundredRight', test: p => p.totalCorrect >= 100 },
  { id: 'explorer', icon: '🧭', nameKey: 'badge.explorer', test: p => WORLDS.filter(w => worldStars(p,w.id)>0 || p.stars[w.id]>0).length >= 3 },
  { id: 'garden-keeper', icon: '🌱', nameKey: 'badge.gardenKeeper', worldTest: 'k' },
  { id: 'forest-ranger', icon: '🌲', nameKey: 'badge.forestRanger', worldTest: 'g1' },
  { id: 'island-scout', icon: '🏝️', nameKey: 'badge.islandScout', worldTest: 'g2' },
  { id: 'mountain-climber', icon: '⛰️', nameKey: 'badge.mountainClimber', worldTest: 'g3' },
  { id: 'kingdom-builder', icon: '🏰', nameKey: 'badge.kingdomBuilder', worldTest: 'g4' },
  { id: 'galaxy-navigator', icon: '🪐', nameKey: 'badge.galaxyNavigator', worldTest: 'g5' },
  { id: 'curious-mind', icon: '🔍', nameKey: 'badge.curiousMind', test: p => Object.keys(p.progress.topics).length >= 12 },
  { id: 'steady-practice', icon: '📚', nameKey: 'badge.steadyPractice', test: p => p.totalAttempts >= 100 && (p.totalCorrect / p.totalAttempts) >= 0.7 }
];

function masteredIn(p, worldId) {
  const ids = topicsOf(worldId).map(x => x.id);
  return ids.filter(id => {
    const st = p.progress.topics[id];
    return st && st.attempts >= 8 && st.correct / st.attempts >= 0.85;
  }).length;
}

export function checkBadges(p) {
  const earned = [];
  for (const b of BADGES) {
    if (p.badges[b.id]) continue;
    let ok = false;
    if (b.test) ok = b.test(p);
    else if (b.worldTest) ok = masteredIn(p, b.worldTest) >= topicsOf(b.worldTest).length;
    if (ok) { p.badges[b.id] = { at: Date.now() }; earned.push(b); }
  }
  return earned;
}

export function badgeList(p) {
  return BADGES.map(b => ({ ...b, earned: !!p.badges[b.id], at: p.badges[b.id]?.at || 0 }));
}
