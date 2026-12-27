import { makeQ, hint, step } from './util.js';

export function countObjects(topic, { level, rng }) {
  const max = [10, 20, 30][level - 1];
  const n = rng.int(Math.min(3, max), max);
  const kind = rng.pick(['apple', 'star', 'leaf', 'fish']);
  const rows = level === 1 ? 1 : 2;
  return makeQ(topic, level, 'count', { n, kind, rows }, n, {
    prompt: { key: 'q.count' },
    hints: [hint('h.countOneByOne')],
    steps: [step('s.countAll', { n })],
    visual: { kind: 'counters', n, item: kind, rows }
  });
}

export function recognizeNumber(topic, { level, rng }) {
  const max = [10, 20, 50][level - 1];
  const n = rng.int(0, max);
  const values = rng.distractors(n, 3, { min: 0, max: max + 3 });
  const opts = [{ label: String(n), value: n }];
  for (const v of values) opts.push({ label: v, value: Number(v) });
  const showDots = level === 1;
  return makeQ(topic, level, 'mc', {
    showNumber: !showDots, n, dots: showDots ? n : 0,
    options: rng.shuffle(opts)
  }, n, {
    prompt: showDots ? { key: 'q.howManyDots' } : { key: 'q.readNumber', n },
    hints: [hint('h.readLeftToRight')],
    steps: [step('s.isNumber', { n })],
    visual: showDots ? {kind:'counters',n,item:'circle',rows:1} : null
  });
}

export function matchQuantity(topic, { level, rng }) {
  const hi = level === 1 ? 5 : 10;
  const nums = rng.sample([...Array(hi).keys()].slice(1), 4);
  const pairs = nums.map(n => ({ n, dots: n }));
  return makeQ(topic, level, 'match', { pairs }, null, {
    prompt: { key: 'q.matchPairs' },
    hints: [hint('h.matchOneByOne')],
    steps: pairs.map(p => step('s.matchPair', { n: p.n })),
    meta: { ordered: true }
  });
}

export function compareQty(topic, { level, rng }) {
  let a = rng.int(1, level === 1 ? 6 : 10), b = rng.int(1, level === 1 ? 6 : 10);
  if (a === b && rng.bool()) b = Math.min(10, b + 1);
  const answer = a > b ? 'more' : a < b ? 'less' : 'equal';
  return makeQ(topic, level, 'mc', {
    a, b,
    options: [
      { label: { key: 'opt.more' }, value: 'more' },
      { label: { key: 'opt.less' }, value: 'less' },
      { label: { key: 'opt.equal' }, value: 'equal' }
    ]
  }, answer, {
    prompt: { key: 'q.compareGroups', a, b },
    hints: [hint('h.countEachGroup')],
    steps: [step('s.compareGroups', { a, b, answerKey: 'opt.' + answer })],
    visual: { kind: 'twoGroups', a, b }
  });
}

export function compareMeasure(topic, { level, rng }) {
  const unit = rng.pick([{ key: 'u.cm' }, { key: 'u.in' }]);
  let a = rng.int(2, 12), b = rng.int(2, 12);
  if (a === b) b += 1;
  const answer = a > b ? 'longer' : 'shorter';
  return makeQ(topic, level, 'mc', {
    a, b, unit: unit.key,
    options: [
      { label: { key: 'opt.longer' }, value: 'longer' },
      { label: { key: 'opt.shorter' }, value: 'shorter' },
      { label: { key: 'opt.equal' }, value: 'equal' }
    ]
  }, answer, {
    prompt: { key: 'q.compareLengths', a, b, unit: unit.key },
    hints: [hint('h.lineUpEnds')],
    steps: [step('s.compareLengths', { a, b, answerKey: 'opt.' + answer })],
    visual: { kind: 'bars', values: [a, b], unit: unit.key }
  });
}

export function sortPattern(topic, { level, rng }) {
  const mode = rng.int(1, 2);
  if (mode === 1) {
    const start = rng.int(1, 9), stepv = level === 1 ? 1 : rng.int(1, 3);
    const seq = [0, 1, 2, 3].map(i => start + i * stepv);
    const answer = start + 4 * stepv;
    return makeQ(topic, level, 'entry', { seq, answer }, answer, {
      prompt: { key: 'q.nextInPattern', seq: seq.join(', ') },
      hints: [hint('h.lookForRule')],
      steps: [step('s.patternRule', { stepv }), step('s.patternAnswer', { answer })]
    });
  }
  const items = rng.shuffle([
    { label: { key: 'opt.small' }, v: 1 }, { label: { key: 'opt.medium' }, v: 2 }, { label: { key: 'opt.large' }, v: 3 }
  ]);
  const sorted = items.slice().sort((x, y) => x.v - y.v);
  return makeQ(topic, level, 'sort', { items: items.map(i => ({ label: i.label, v: i.v })), sorted: sorted.map(i => i.v) },
    sorted.map(i => i.v), {
      prompt: { key: 'q.sortSmallToLarge' },
      hints: [hint('h.sortBySize')],
      steps: [step('s.sortDone')]
    });
}

export function numberSequence(topic,{level,rng}) {
  const start = rng.int(0, level === 1 ? 5 : 15);
  const by = 1;
  const seq = [start,start+by,start+2*by];
  const answer = start+3*by;
  return makeQ(topic,level,'entry',{seq},answer,{prompt:{key:'q.nextInPattern',seq:seq.join(', ')},hints:[hint('h.countOn')],steps:[step('s.patternAnswer',{answer})]});
}
