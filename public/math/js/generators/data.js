import { makeQ, hint, step, mcOptions } from './util.js';

function makeGraph(rng, level) {
  const cats = rng.shuffle(['🍎', '🍌', '🍇', '🍊', '🍓']).slice(0, level === 1 ? 3 : 4);
  const scale = level === 1 ? 1 : rng.pick([2, 5, 10]);
  const values = rng.sample(Array.from({length: level === 1 ? 6 : 10}, (_, i) => (i + 1) * scale), cats.length);
  return { cats, values, scale, picture: level === 1 };
}

export function barGraph(topic, { level, rng }) {
  const g = makeGraph(rng, level);
  const mode = rng.int(1, 3);
  const i = rng.int(0, g.cats.length - 1);
  let ans, prompt;
  if (mode === 1) { ans = g.values[i]; prompt = { key: 'q.graphValue', index: i + 1 }; }
  else if (mode === 2) {
    const j = (i + 1) % g.cats.length;
    ans = Math.abs(g.values[i] - g.values[j]);
    const [larger, smaller] = g.values[i] >= g.values[j] ? [i, j] : [j, i];
    prompt = { key: 'q.graphDifference', index: larger + 1, index2: smaller + 1 };
  } else {
    const max = Math.max(...g.values), min = Math.min(...g.values);
    ans = g.cats[g.values.indexOf(max)];
    prompt = { key: 'q.graphMost' };
  }
  const opts = typeof ans === 'number'
    ? mcOptions(rng, ans, rng.distractors(ans, 3, { min: 0 }).map(Number))
    : mcOptions(rng, ans, rng.sample(g.cats.filter(c => c !== ans), 3));
  return makeQ(topic, level, 'mc', { graph: g, index: i, options: opts }, ans, {
    prompt, hints: [hint('h.readTheBar')], steps: [step('s.graphAnswer', { ans })],
    visual: { kind: 'graph', ...g }
  });
}

export function scaledGraph(topic, { level, rng }) {
  const g = makeGraph(rng, 3);
  const i = rng.int(0, g.cats.length - 1);
  const ans = g.values[i];
  const opts = mcOptions(rng, ans, rng.distractors(ans, 3, { min: 0, spread: g.scale * 2 }).map(Number));
  return makeQ(topic, level, 'mc', { graph: g, index: i, options: opts }, ans, {
    prompt: { key: 'q.scaledGraphValue', index: i + 1, scale: g.scale },
    hints: [hint('h.eachMarkIs', { scale: g.scale })],
    steps: [step('s.scaledAnswer', { ans })],
    visual: { kind: 'graph', ...g }
  });
}
