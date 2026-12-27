import { clamp } from '../math/check.js';
import { workedSteps } from './worked-steps.js';

export function makeQ(topic, level, activity, data, answer, extra = {}) {
  const lo = topic.levels[0], hi = topic.levels[1];
  const question = {
    topicId: topic.id, world: topic.world, grade: topic.grade,
    level: clamp(level, lo, hi), activity, data,
    answer, accept: extra.accept || [],
    options: extra.options || data.options || null,
    prompt: extra.prompt || null,
    hints: extra.hints || [],
    steps: extra.steps || [],
    visual: extra.visual || null,
    meta: extra.meta || {}
  };
  question.steps = workedSteps(question) || question.steps;
  return question;
}

export function pickLevel(topic, rng, level) {
  return clamp(level ?? rng.int(topic.levels[0], topic.levels[1]), topic.levels[0], topic.levels[1]);
}

export const NAMES = ['Ari','Bea','Cruz','Dana','Ellis','Fay','Gio','Hana','Ivy','Jonah','Kai','Lena','Mo','Nia','Omar','Priya'];
export const pickName = rng => rng.pick(NAMES);

/** Build MC options from values with guaranteed uniqueness and stable shuffling. */
export function mcOptions(rng, correct, values, toStr = String) {
  const set = new Map();
  set.set(toStr(correct), correct);
  for (const v of values) { const s = toStr(v); if (!set.has(s) && v !== undefined && v !== null) set.set(s, v); }
  const items = rng.shuffle([...set.entries()]).map(([label, value]) => ({ label, value }));
  return items;
}

export function hint(key, params) { return { key, params }; }
export function step(key, params) { return { key, params }; }
