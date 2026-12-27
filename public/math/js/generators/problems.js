import { makeQ, hint, step, pickName } from './util.js';
import { NAMES } from './util.js';

const TPL = {
  add: ['wp.addGot', 'wp.addFound', 'wp.addMore'],
  sub: ['wp.subUsed', 'wp.subLeft', 'wp.subFewer'],
  mul: ['wp.mulBoxes', 'wp.mulRows', 'wp.mulEach'],
  div: ['wp.divShare', 'wp.divGroups'],
  money: ['wp.moneySpend', 'wp.moneySave'],
  frac: ['wp.fracEat', 'wp.fracShare']
};

export function wordProblem(topic, { level, rng }) {
  const kind = rng.pick(['add', 'sub', 'mul', 'div']);
  const name = pickName(rng);
  const key = TPL[kind][rng.int(0, TPL[kind].length - 1)];
  let a, b, ans, prompt;
  if (kind === 'add') {
    a = rng.int(level === 1 ? 3 : 20, level === 1 ? 15 : 250);
    b = rng.int(2, level === 1 ? 8 : 180);
    ans = a + b; prompt = { key, params: { name, a, b } };
  } else if (kind === 'sub') {
    a = rng.int(level === 1 ? 8 : 40, level === 1 ? 20 : 400);
    b = rng.int(2, a - 1); ans = a - b; prompt = { key, params: { name, a, b } };
  } else if (kind === 'mul') {
    a = rng.int(2, level === 1 ? 5 : 12); b = rng.int(2, level === 1 ? 6 : 15);
    ans = a * b; prompt = { key, params: { name, a, b } };
  } else {
    b = rng.int(2, level === 1 ? 5 : 12); ans = rng.int(2, level === 1 ? 6 : 14); a = b * ans;
    prompt = { key, params: { name, a, b } };
  }
  return makeQ(topic, level, 'entry', { kind, a, b }, ans, {
    prompt, hints: [hint('h.underlineQuestion'), hint('h.chooseOperation')],
    steps: [step('s.wordSetup', { a, b }), step('s.wordAnswer', { ans })]
  });
}

export function multiStep(topic, { level, rng }) {
  const name = pickName(rng);
  const a = rng.int(10, 60), b = rng.int(5, 30), c = rng.int(2, 4);
  const ans = (a - b) * c;
  return makeQ(topic, level, 'entry', { a, b, c }, ans, {
    prompt: { key: 'wp.multiStep', params: { name, a, b, c } },
    hints: [hint('h.doFirstStep')],
    steps: [step('s.multiStep1', { a, b, r: a - b }), step('s.multiStep2', { r: a - b, c, ans })]
  });
}

export function realWorld(topic, { level, rng }) {
  const mode = rng.int(1, 3);
  if (mode === 1) {
    const price = rng.int(125, 985), paid = rng.int(price, price + 1000);
    const ans = paid - price;
    return makeQ(topic, level, 'entry', {}, ans, {
      prompt: { key: 'wp.changeFrom', price, paid },
      hints: [hint('h.subtractToFindChange')],
      steps: [step('s.changeAnswer', { ans })]
    });
  }
  if (mode === 2) {
    const len = rng.int(1, 9) + rng.int(0, 9) / 10;
    const times = rng.int(2, 5);
    const ans = Math.round(len * times * 10) / 10;
    return makeQ(topic, level, 'entry', { len: len.toFixed(1), times }, ans, {
      prompt: { key: 'wp.repeatMeasure', len: len.toFixed(1), times },
      accept: [String(ans), ans.toFixed(1), ans.toFixed(2)],
      hints: [hint('h.multiplyDecimals')],
      steps: [step('s.repeatAnswer', { ans })]
    });
  }
  const den = rng.pick([4, 5, 6, 8]);
  const eaten = rng.int(1, den - 1);
  const left = den - eaten;
  const ans = `${left}/${den}`;
  return makeQ(topic, level, 'entry', { den, eaten }, ans, {
    prompt: { key: 'wp.fractionLeft', den, eaten },
    accept: [ans],
    hints: [hint('h.wholeMinusPart')],
    steps: [step('s.fracLeftAnswer', { ans })]
  });
}
