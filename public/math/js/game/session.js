import { TOPICS, topicsOf, WORLD_BY_ID } from '../curriculum/worlds.js';
import { GENERATORS } from '../generators/index.js';
import { RNG, seedFromString } from '../math/random.js';
import { clamp } from '../math/check.js';

export function makeRng(seed) {
  if (seed) return new RNG(seedFromString(String(seed)));
  return new RNG((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
}

export function levelFor(profile, topicId) {
  const topic = TOPICS[topicId];
  const st = profile.progress.topics[topicId];
  const base = profile.prefs.adaptive && st ? st.level : profile.prefs.difficulty;
  return clamp(base || 1, topic.levels[0], topic.levels[1]);
}

export function makeQuestion(topicId, level, rng) {
  const topic = TOPICS[topicId];
  const gen = GENERATORS[topic.gen];
  if (!gen) throw new Error('No generator for ' + topicId);
  const q = gen(topic, { level: clamp(level, topic.levels[0], topic.levels[1]), rng, topic });
  q.uid = `${topicId}#${rng.count}`;
  return q;
}

/** Builds an ordered list of questions for a session. */
export function buildQueue({ profile, world, topicId, count = 10, seed = '', rng, topicIds }) {
  const r = rng || makeRng(seed || profile.prefs.seed);
  const allowed=topicsOf(world).map(t=>t.id);
  const selected=Array.isArray(topicIds)?topicIds.filter(id=>allowed.includes(id)):[];
  const pool = topicId ? [topicId] : selected.length?selected:allowed;
  const queue = [];
  for (let i = 0; i < count; i++) {
    const id = pool[i % pool.length];
    queue.push(makeQuestion(id, levelFor(profile, id), r));
  }
  return queue;
}

export function reviewQueue(profile, world, count = 8) {
  const ids = topicsOf(world).map(t => t.id);
  const ranked = profile.review.filter(id => ids.includes(id));
  const weak = ids
    .map(id => ({ id, acc: profile.progress.topics[id]?.attempts ? profile.progress.topics[id].correct / profile.progress.topics[id].attempts : 1, n: profile.progress.topics[id]?.attempts || 0 }))
    .filter(x => x.n >= 3 && x.acc < 0.8)
    .sort((a, b) => a.acc - b.acc)
    .map(x => x.id);
  const ordered = [...new Set([...ranked, ...weak])];
  const queue = [];
  for (let i = 0; i < count; i++) {
    const id = ordered.length ? ordered[i % ordered.length] : ids[i % ids.length];
    queue.push(makeQuestion(id, levelFor(profile, id), makeRng()));
  }
  return queue;
}
