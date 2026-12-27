import { makeQ, hint, step, mcOptions } from './util.js';

export function measureLength(topic, { level, rng }) {
  const unit = rng.pick([{ key: 'u.cm' }, { key: 'u.in' }]);
  const a = rng.int(2, 10), b = rng.int(2, 10);
  const ans = a + b;
  return makeQ(topic, level, 'entry', { a, b, unit: unit.key }, ans, {
    prompt: { key: 'q.combineLengths', a, b, unit: unit.key },
    hints: [hint('h.addLengths')],
    steps: [step('s.lengthAnswer', { ans })],
    visual: { kind: 'bars', values: [a, b], unit: unit.key }
  });
}

export function measureUnits(topic, { level, rng }) {
  const conv = [
    { from: 'ft', to: 'in', factor: 12 }, { from: 'yd', to: 'ft', factor: 3 },
    { from: 'cm', to: 'mm', factor: 10 }, { from: 'm', to: 'cm', factor: 100 }
  ];
  const c = rng.pick(conv.slice(0, level === 1 ? 2 : 4));
  const n = rng.int(2, level === 1 ? 5 : 9);
  return makeQ(topic, level, 'entry', { n, from: c.from, to: c.to }, n * c.factor, {
    prompt: { key: 'q.convertUnits', n, fromKey: 'u.' + c.from, toKey: 'u.' + c.to },
    hints: [hint('h.multiplyByFactor', { factor: c.factor })],
    steps: [step('s.convertAnswer', { ans: n * c.factor })]
  });
}

export function measureConversions(topic, { level, rng }) {
  const conv = [
    { from: 'ft', to: 'in', factor: 12 }, { from: 'yd', to: 'ft', factor: 3 },
    { from: 'cm', to: 'mm', factor: 10 }, { from: 'm', to: 'cm', factor: 100 },
    { from: 'lb', to: 'oz', factor: 16 }, { from: 'L', to: 'mL', factor: 1000 }
  ];
  const c = rng.pick(conv);
  const n = rng.int(2, level === 1 ? 4 : 8);
  return makeQ(topic, level, 'entry', { n, from: c.from, to: c.to }, n * c.factor, {
    prompt: { key: 'q.convertUnits', n, fromKey: 'u.' + c.from, toKey: 'u.' + c.to },
    hints: [hint('h.multiplyByFactor', { factor: c.factor })],
    steps: [step('s.convertAnswer', { ans: n * c.factor })]
  });
}

export function moneyCount(topic, { level, rng }) {
  const coins = [];
  const pool = level === 1 ? [1, 5, 10, 25] : [1, 5, 10, 25, 100];
  const count = level === 1 ? rng.int(2, 4) : rng.int(3, 6);
  for (let i = 0; i < count; i++) coins.push(rng.pick(pool));
  const total = coins.reduce((a, b) => a + b, 0);
  return makeQ(topic, level, 'entry', { coins, total }, total, {
    prompt: { key: 'q.howMuchMoney' },
    accept: [String(total), (total / 100).toFixed(2)],
    hints: [hint('h.countByLargestFirst')],
    steps: [step('s.moneyAnswer', { total })],
    visual: { kind: 'coins', coins }
  });
}

export function clockTime(topic, { level, rng }) {
  const h = rng.int(1, 12), m = level === 1 ? rng.pick([0, 30]) : rng.pick([0, 15, 30, 45]);
  return makeQ(topic, level, 'builder', { h, m, mode: 'read' }, { h, m }, {
    prompt: { key: 'q.whatTime' },
    accept: [`${h}:${String(m).padStart(2, '0')}`, `${h}:${String(m).padStart(2, '0')} AM`],
    hints: [hint('h.shortHandHour')],
    steps: [step('s.clockAnswer', { h, m })],
    visual: { kind: 'clock', h, m }
  });
}

export function clockFive(topic, { level, rng }) {
  const h = rng.int(1, 12), m = rng.int(0, 11) * 5;
  const mode = rng.int(1, 2);
  if (mode === 1) {
    return makeQ(topic, level, 'builder', { h, m, mode: 'read' }, { h, m }, {
      prompt: { key: 'q.whatTime' },
      accept: [`${h}:${String(m).padStart(2, '0')}`],
      hints: [hint('h.countByFives')],
      steps: [step('s.clockAnswer', { h, m })],
      visual: { kind: 'clock', h, m }
    });
  }
  return makeQ(topic, level, 'builder', { h, m, mode: 'set' }, { h, m }, {
    prompt: { key: 'q.setClock', h, m },
    accept: [`${h}:${String(m).padStart(2, '0')}`],
    hints: [hint('h.setHands')],
    steps: [step('s.clockSetAnswer', { h, m })],
    visual: { kind: 'clock', h: 12, m: 0 }
  });
}

export function elapsedTime(topic, { level, rng }) {
  const h1 = rng.int(1, 11), m1 = rng.pick([0, 15, 30, 45]);
  const addMin = rng.pick([15, 30, 45, 60, 90]);
  let total = h1 * 60 + m1 + addMin;
  const h2 = Math.floor(total / 60) % 12 || 12, m2 = total % 60;
  const ansMin = addMin;
  return makeQ(topic, level, 'entry', { h1, m1, h2, m2 }, ansMin, {
    prompt: { key: 'q.elapsedBetween', h1, m1, h2, m2 },
    accept: [String(ansMin), `${Math.floor(ansMin / 60)} h ${ansMin % 60}`],
    hints: [hint('h.countAheadOnClock')],
    steps: [step('s.elapsedAnswer', { ansMin })],
    visual: { kind: 'twoClocks', a: { h: h1, m: m1 }, b: { h: h2, m: m2 } }
  });
}
