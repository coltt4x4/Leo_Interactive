import { TOPICS, WORLDS } from './worlds.js';
import { GENERATORS } from '../generators/index.js';

/** Coverage registry — used by the Parent/Teacher screen and by tests. */
export function coverage() {
  return WORLDS.map(w => ({
    world: w.id, grade: w.grade, nameKey: w.nameKey,
    topics: w.topics.map(t => ({
      id: t.id, nameKey: t.nameKey, ccss: t.ccss, levels: t.levels,
      activity: t.activity, generator: t.gen,
      generatorReady: typeof GENERATORS[t.gen] === 'function'
    }))
  }));
}

export function allTopicIds() { return Object.keys(TOPICS); }

export function selfTest() {
  const problems = [];
  for (const row of coverage()) for (const t of row.topics) if (!t.generatorReady) problems.push(`Missing generator: ${t.id}`);
  const seen = new Set();
  for (const id of allTopicIds()) { if (seen.has(id)) problems.push(`Duplicate topic id ${id}`); seen.add(id); }
  return problems;
}
