import { makeQ, hint, step, mcOptions } from './util.js';
import { R } from '../math/rational.js';

export function fractionShapes(topic, { level, rng }) {
  const den = rng.pick(level === 1 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8]);
  const num = rng.int(1, den - 1);
  const shape = rng.pick(['circle', 'bar', 'rect']);
  return makeQ(topic, level, 'builder', { den, num, shape }, { n: num, d: den }, {
    prompt: { key: 'q.shadedFraction' },
    accept: [`${num}/${den}`, R(num, den).toString()],
    hints: [hint('h.countParts')],
    steps: [step('s.fractionParts', { num, den })],
    visual: { kind: 'fraction', shape, num, den }
  });
}

export function fractionLine(topic, { level, rng }) {
  const den = rng.pick([2, 3, 4, 5, 6, 8]);
  const num = rng.int(1, den * 2 - 1);
  return makeQ(topic, level, 'builder', { den, num, mode: 'point' }, { n: num, d: den }, {
    prompt: { key: 'q.pointOnLine', den },
    accept: [`${num}/${den}`, R(num, den).toString()],
    hints: [hint('h.divideIntoParts')],
    steps: [step('s.lineAnswer', { num, den })],
    visual: { kind: 'numline', den, num }
  });
}

export function equivalentFractions(topic, { level, rng }) {
  const base = R(rng.int(1, 5), rng.pick([2, 3, 4, 5]));
  const k = rng.int(2, level === 1 ? 3 : 6);
  const askNumerator = rng.bool();
  const num = base.n * k, den = base.d * k;
  const ans = askNumerator ? num : den;
  const opts = mcOptions(rng, ans, rng.distractors(ans, 3, { min: 1 }).map(Number));
  return makeQ(topic, level, 'mc', {
    a: base.n, b: base.d, c: askNumerator ? '?' : den, d: askNumerator ? den : '?', e: ans, options: opts
  }, ans, {
    prompt: { key: 'q.equivalent', a: base.n, b: base.d, c: askNumerator ? '?' : den, d: askNumerator ? den : '?' },
    hints: [hint('h.multiplyTopAndBottom', { k })],
    steps: [step('s.eqFracAnswer', { k, ans })]
  });
}

export function compareFractions(topic, { level, rng }) {
  const d1 = rng.pick(level === 1 ? [2, 3, 4] : [3, 4, 5, 6, 8]);
  let r1 = R(rng.int(1, d1 - 1), d1), d2 = d1, r2;
  if (level >= 2) { d2 = rng.pick([2, 3, 4, 5, 6, 8].filter(x => x !== d1)); r2 = R(rng.int(1, d2 - 1), d2); }
  else { r2 = R(rng.int(1, d1 - 1), d1); }
  if (r1.eq(r2)) r2 = R(1, d2);
  const cmp = r1.cmp(r2);
  const ans = cmp > 0 ? 'a' : cmp < 0 ? 'b' : 'equal';
  return makeQ(topic, level, 'mc', {
    a: `${r1.n}/${r1.d}`, b: `${r2.n}/${r2.d}`,
    options: [{ label: `${r1.n}/${r1.d}`, value: 'a' }, { label: `${r2.n}/${r2.d}`, value: 'b' }, { label: { key: 'opt.equal' }, value: 'equal' }]
  }, ans, {
    prompt: { key: 'q.whichFractionGreater', a: `${r1.n}/${r1.d}`, b: `${r2.n}/${r2.d}` },
    hints: [hint('h.sameDenominatorOrBenchmarks')],
    steps: [step('s.cmpFracAnswer', { a: r1.toString(), b: r2.toString() })],
    visual: { kind: 'twoFractions', a: { num: r1.n, den: r1.d }, b: { num: r2.n, den: r2.d } }
  });
}

export function addSubLikeFractions(topic, { level, rng }) {
  const add = rng.bool();
  const den = rng.pick([3, 4, 5, 6, 8]);
  const n1 = rng.int(1, den - 2), n2 = rng.int(1, den - 1);
  let num, whole = 0;
  if (add) { num = n1 + n2; } else { num = Math.abs(n1 - n2); }
  const r = R(num, den);
  const ansStr = r.isInt() ? String(r.n) : r.toString();
  return makeQ(topic, level, 'entry', { n1, n2, den, op: add ? '+' : '−' }, ansStr, {
    prompt: add ? { key: 'q.addLikeFrac', a: n1, b: n2, den } : { key: 'q.subLikeFrac', a: Math.max(n1, n2), b: Math.min(n1, n2), den },
    accept: [ansStr, r.toMixed()],
    hints: [hint('h.denominatorsStaySame')],
    steps: [step('s.likeFracAnswer', { ans: ansStr })],
    visual: { kind: 'fraction', shape: 'bar', num: Math.min(num, den), den }
  });
}

export function addSubUnlike(topic, { level, rng }) {
  const pairs = [[2, 3], [2, 4], [3, 4], [2, 5], [3, 5], [4, 6], [2, 6], [3, 6]];
  const [d1, d2] = rng.pick(pairs);
  const n1 = rng.int(1, d1 - 1), n2 = rng.int(1, d2 - 1);
  const r = R(n1, d1).add(R(n2, d2));
  const ans = r.toString();
  return makeQ(topic, level, 'entry', { n1, d1, n2, d2 }, ans, {
    prompt: { key: 'q.addUnlikeFrac', a: n1, b: d1, c: n2, d: d2 },
    accept: [ans, r.toMixed()],
    hints: [hint('h.findCommonDenominator', { d1, d2 })],
    steps: [step('s.unlikeAnswer', { ans })]
  });
}

export function multiplyFractionWhole(topic, { level, rng }) {
  const den = rng.pick([2, 3, 4, 5]);
  const num = rng.int(1, den - 1);
  const whole = rng.int(2, level === 1 ? 3 : 6);
  const r = R(num * whole, den);
  const ans = r.toString();
  return makeQ(topic, level, 'entry', { num, den, whole }, ans, {
    prompt: { key: 'q.fracTimesWhole', num, den, whole },
    accept: [ans, r.toMixed()],
    hints: [hint('h.repeatedAddition')],
    steps: [step('s.fracWholeAnswer', { ans })],
    visual: { kind: 'fraction', shape: 'bar', num: Math.min(num * whole, den), den }
  });
}

export function multiplyFractions(topic, { level, rng }) {
  const d1 = rng.pick([2, 3, 4, 5]), d2 = rng.pick([2, 3, 4, 5]);
  const n1 = rng.int(1, d1 - 1), n2 = rng.int(1, d2 - 1);
  const r = R(n1, d1).mul(R(n2, d2));
  const ans = r.toString();
  return makeQ(topic, level, 'entry', { n1, d1, n2, d2 }, ans, {
    prompt: { key: 'q.fracTimesFrac', a: n1, b: d1, c: n2, d: d2 },
    accept: [ans, r.toMixed()],
    hints: [hint('h.topTimesTop')],
    steps: [step('s.fracMulAnswer', { ans })]
  });
}

export function divideUnitFractions(topic, { level, rng }) {
  const den = rng.pick([2, 3, 4, 5]);
  const whole = rng.int(1, level === 1 ? 2 : 4);
  const r = R(whole * den, 1).div(R(1, den));
  const ans = String(r.n);
  return makeQ(topic, level, 'entry', { whole, den }, ans, {
    prompt: { key: 'q.howManyUnitFractions', whole, den },
    hints: [hint('h.howManyPieces')],
    steps: [step('s.unitFracAnswer', { ans })]
  });
}
