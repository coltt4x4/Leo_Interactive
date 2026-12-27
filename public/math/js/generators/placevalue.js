import { makeQ, hint, step, mcOptions } from './util.js';

export function tensOnes(topic, { level, rng }) {
  const tens = rng.int(1, level === 1 ? 5 : 9);
  const ones = rng.int(0, 9);
  const n = tens * 10 + ones;
  const ask = rng.int(1, 3);
  const ans = ask === 1 ? n : ask === 2 ? tens : ones;
  return makeQ(topic, level, 'entry', { tens, ones }, ans, {
    prompt: ask === 1 ? { key: 'q.whatNumber', tens, ones } : ask === 2 ? { key: 'q.howManyTens', tens, ones } : { key: 'q.howManyOnes', tens, ones },
    hints: [hint('h.tensAreRods')],
    steps: [step('s.tensOnesAnswer', { tens, ones, n })],
    visual: { kind: 'baseten', tens, ones }
  });
}

export function placeValue3(topic, { level, rng }) {
  const n = rng.int(level === 1 ? 100 : 200, 999);
  const place = rng.pick(['ones', 'tens', 'hundreds']);
  const digit = place === 'ones' ? n % 10 : place === 'tens' ? Math.floor(n / 10) % 10 : Math.floor(n / 100);
  const opts = mcOptions(rng, digit, rng.distractors(digit, 3, { min: 0, max: 9 }).map(Number));
  return makeQ(topic, level, 'mc', { n, place, options: opts }, digit, {
    prompt: { key: 'q.digitInPlace', n, placeKey: 'place.' + place },
    hints: [hint('h.placeValueChart')],
    steps: [step('s.placeAnswer', { n, digit })]
  });
}

export function decimalPlace(topic, { level, rng }) {
  const whole = rng.int(1, 999);
  const d1 = rng.int(0, 9), d2 = rng.int(0, 9), d3 = level === 3 ? rng.int(0, 9) : 0;
  const value = `${whole}.${d1}${d2}${level === 3 ? d3 : ''}`;
  const place = rng.pick(level === 3 ? ['tenths', 'hundredths', 'thousandths'] : ['tenths', 'hundredths']);
  const digit = place === 'tenths' ? d1 : place === 'hundredths' ? d2 : d3;
  const opts = mcOptions(rng, digit, rng.distractors(digit, 3, { min: 0, max: 9 }).map(Number));
  return makeQ(topic, level, 'mc', { value, place, options: opts }, digit, {
    prompt: { key: 'q.digitInDecimal', value, placeKey: 'place.' + place },
    hints: [hint('h.decimalPlaces')],
    steps: [step('s.decimalPlaceAnswer', { value, digit })]
  });
}

export function decimals(topic, { level, rng }) {
  const mode = rng.int(1, 3);
  if (mode === 1) {
    let a = rng.int(1, 99) + rng.int(0, 9) / 10;
    let b = rng.int(1, 99) + rng.int(0, 9) / 10;
    const ans = Math.round((a + b) * 10) / 10;
    return makeQ(topic, level, 'entry', { a: a.toFixed(1), b: b.toFixed(1) }, ans, {
      prompt: { key: 'q.addDec', a: a.toFixed(1), b: b.toFixed(1) },
      accept: [String(ans), ans.toFixed(1)],
      hints: [hint('h.alignDecimals')],
      steps: [step('s.decAddAnswer', { ans })]
    });
  }
  if (mode === 2) {
    const a = rng.int(20, 99) + rng.int(1, 9) / 10;
    const b = rng.int(1, 19) + rng.int(0, 9) / 10;
    const ans = Math.round((a - b) * 10) / 10;
    return makeQ(topic, level, 'entry', { a: a.toFixed(1), b: b.toFixed(1) }, ans, {
      prompt: { key: 'q.subDec', a: a.toFixed(1), b: b.toFixed(1) },
      accept: [String(ans), ans.toFixed(1)],
      hints: [hint('h.alignDecimals')],
      steps: [step('s.decSubAnswer', { ans })]
    });
  }
  const a = (rng.int(1, 9) + rng.int(0, 9) / 10).toFixed(1);
  const b = (rng.int(1, 9) + rng.int(0, 9) / 10).toFixed(1);
  const ans = Number(a) > Number(b) ? 'a' : Number(a) < Number(b) ? 'b' : 'equal';
  return makeQ(topic, level, 'mc', {
    a, b, options: [{ label: a, value: 'a' }, { label: b, value: 'b' }, { label: { key: 'opt.equal' }, value: 'equal' }]
  }, ans, {
    prompt: { key: 'q.whichGreaterDec', a, b },
    hints: [hint('h.compareTenthsFirst')],
    steps: [step('s.decCompareAnswer', { a, b })]
  });
}

export function decimalOps(topic, { level, rng }) {
  const dp = level === 1 ? 1 : 2;
  const scale = Math.pow(10, dp);
  const a = rng.int(10, 900) / scale, b = rng.int(10, 90) / scale;
  const mul = rng.bool();
  const raw = mul ? a * b : a + b;
  const ans = Math.round(raw * 1e6) / 1e6;
  return makeQ(topic, level, 'entry', { a: a.toFixed(dp), b: b.toFixed(dp), op: mul ? '×' : '+' }, ans, {
    prompt: mul ? { key: 'q.mulDec', a: a.toFixed(dp), b: b.toFixed(dp) } : { key: 'q.addDec', a: a.toFixed(dp), b: b.toFixed(dp) },
    accept: [String(ans), ans.toFixed(dp + 1), ans.toFixed(dp + 2)],
    hints: [hint(mul ? 'h.countDecimalPlaces' : 'h.alignDecimals')],
    steps: [step('s.decOpsAnswer', { ans })]
  });
}
