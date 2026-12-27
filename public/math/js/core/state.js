import { get, set, del } from './storage.js';

const IDX = 'profiles.index';
const ACTIVE = 'profiles.active';

export function defaultPrefs() {
  return {
    lang: 'en', difficulty: 1, adaptive: true, sound: true, speech: false,
    volume: 0.6, rate: 1, contrast: false, motion: 'full', textScale: 1,
    currency: 'USD', seed: ''
  };
}

export function newProfile(label = 'Player 1') {
  const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  return {
    id, label, createdAt: Date.now(), schema: 1,
    world: 'k', prefs: defaultPrefs(),
    progress: { topics: {} }, stars: {}, badges: {},
    lessons: {}, adventure: {}, review: [], history: [], totalCorrect: 0, totalAttempts: 0
  };
}

export function listProfiles() { return get(IDX, []); }

export function createProfile(label) {
  const p = newProfile(label);
  const idx = listProfiles(); idx.push(p.id); set(IDX, idx); set(ACTIVE, p.id); save(p);
  return p;
}

export function loadProfile(id) {
  const p = get('profile:' + id, null);
  if (!p) return null;
  p.prefs = { ...defaultPrefs(), ...(p.prefs || {}) };
  p.progress ||= { topics: {} }; p.progress.topics ||= {};
  p.stars ||= {}; p.badges ||= {}; p.lessons ||= {}; p.adventure ||= {};
  p.review ||= []; p.history ||= [];
  p.totalAttempts ||= 0; p.totalCorrect ||= 0; if(!['k','g1','g2','g3','g4','g5'].includes(p.world))p.world='k';
  return p;
}

export function save(p) { set('profile:' + p.id, p); }

export function activeProfile() {
  const id = get(ACTIVE, null);
  return (id && loadProfile(id)) || null;
}

export function setActive(id) { set(ACTIVE, id); }

export function deleteProfile(id) {
  set(IDX, listProfiles().filter(x => x !== id));
  del('profile:'+id);
  if (get(ACTIVE, null) === id) {
    const rest = listProfiles();
    set(ACTIVE, rest[0] || null);
  }
}

export function topicStat(p, topicId) {
  return p.progress.topics[topicId] || { attempts: 0, correct: 0, level: p.prefs.difficulty, recent: [], last: 0 };
}

export function recordAttempt(p, { topicId, correct, difficulty, mode, topicName }) {
  const st = topicStat(p, topicId);
  st.attempts++; if (correct) st.correct++;
  st.recent = [...(st.recent || []), !!correct].slice(-10);
  st.last = Date.now(); st.difficulty = difficulty; st.topicName = topicName;
  p.progress.topics[topicId] = st;
  p.totalAttempts++; if (correct) p.totalCorrect++;
  p.history.push({ t: Date.now(), topicId, correct: !!correct, mode, d: difficulty });
  if (p.history.length > 400) p.history.splice(0, p.history.length - 400);

  if (!p.prefs.adaptive) st.level = p.prefs.difficulty;
  else {
    const last = st.recent.slice(-4);
    if (last.length === 4) {
      const acc = last.filter(Boolean).length / 4;
      if (acc >= 0.8) st.level = Math.min(3, st.level + 1);
      else if (acc <= 0.4) st.level = Math.max(1, st.level - 1);
    }
  }
  // Review queue: topics that are shaky rise to the front.
  const acc = st.attempts ? st.correct / st.attempts : 1;
  p.review = [topicId, ...p.review.filter(x => x !== topicId)];
  if (acc >= 0.9 && st.attempts >= 10) p.review = p.review.filter(x => x !== topicId);
  save(p);
  return st;
}

export function accuracy(p, topicId) {
  const st = topicStat(p, topicId);
  return st.attempts ? st.correct / st.attempts : null;
}

export function isMastered(p, topicId) {
  const st = topicStat(p, topicId);
  return st.attempts >= 8 && (st.correct / st.attempts) >= 0.85;
}

export function needsPractice(p, topicId) {
  const st = topicStat(p, topicId);
  return st.attempts >= 4 && (st.correct / st.attempts) < 0.65;
}
