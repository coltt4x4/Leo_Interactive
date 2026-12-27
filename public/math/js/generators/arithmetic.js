import { makeQ, hint, step, mcOptions, pickName } from './util.js';
import { NAMES } from './util.js';

export function addSub10(topic, { level, rng }) {
  const add = level === 1;
  let a, b, ans;
  if (add) { a = rng.int(0, level === 1 ? 5 : 7); b = rng.int(1, 10 - a); ans = a + b; }
  else { a = rng.int(2, 10); b = rng.int(1, a); ans = a - b; }
  const op = add ? '+' : '−';
  return makeQ(topic, level, 'entry', {
    a, b, op, showTenFrame: level <= 2, tenFrame: add ? { total: ans, filled: b, base: a } : null
  }, ans, {
    prompt: add ? { key: 'q.add', a, b } : { key: 'q.sub', a, b },
    hints: [hint(add ? 'h.countOn' : 'h.countBack', { a, b })],
    steps: [step(add ? 's.addResult' : 's.subResult', { a, b, ans })],
    visual: level <= 2 ? { kind: 'tenframe', filled: ans, second: add ? a : null } : null
  });
}

export function addSub20(topic, { level, rng }) {
  const add = rng.bool();
  let a, b, ans;
  if (add) { a = rng.int(level === 1 ? 2 : 6, 12); b = rng.int(1, 20 - a); ans = a + b; }
  else { a = rng.int(8, 20); b = rng.int(1, a - 1); ans = a - b; }
  return makeQ(topic, level, 'entry', { a, b, op: add ? '+' : '−' }, ans, {
    prompt: add ? { key: 'q.add', a, b } : { key: 'q.sub', a, b },
    hints: [hint('h.makeTen', { a, b })],
    steps: [step(add ? 's.addResult' : 's.subResult', { a, b, ans })]
  });
}

export function count120(topic, { level, rng }) {
  const mode = rng.int(1, 3);
  if (mode === 1) {
    const start = rng.int(10, 70), by = level === 1 ? 10 : rng.pick([2, 5, 10]);
    const seq = [start, start + by, start + 2 * by];
    return makeQ(topic, level, 'entry', { seq }, start + 3 * by, {
      prompt: { key: 'q.skipCount', seq: seq.join(', '), by },
      hints: [hint('h.countBy', { by })],
      steps: [step('s.skipAnswer', { answer: start + 3 * by })]
    });
  }
  if (mode === 2) {
    const n = rng.int(20, 120);
    return makeQ(topic, level, 'entry', {}, n + 1, {
      prompt: { key: 'q.oneMore', n },
      hints: [hint('h.countOn')],
      steps: [step('s.plusOne', { n, ans: n + 1 })]
    });
  }
  const n = rng.int(30, 120);
  return makeQ(topic, level, 'entry', {}, n - 1, {
    prompt: { key: 'q.oneLess', n },
    hints: [hint('h.countBack')],
    steps: [step('s.minusOne', { n, ans: n - 1 })]
  });
}

export function missingNumber(topic, { level, rng }) {
  const add = rng.bool();
  const hi = [10, 20, 100][level - 1];
  let a, b, c, ans, promptKey;
  if (add) { ans = rng.int(1, hi - 2); a = rng.int(1, hi - ans); b = a + ans; promptKey = 'q.missingAddend'; }
  else { c = rng.int(2, hi); ans = rng.int(1, c - 1); b = c - ans; promptKey = 'q.missingSubtrahend'; }
  const shown = add ? { a, result: b } : { a: c, result: b };
  return makeQ(topic, level, 'entry', shown, ans, {
    prompt: add ? { key: 'q.missingAddend', a, result: b } : { key: 'q.missingSubtrahend', a: c, result: b },
    hints: [hint('h.useSubtraction', { a: c, result: b })],
    steps: [step('s.missingAnswer', { ans })]
  });
}

export function compareNumbers(topic, { level, rng }) {
  const hi = [20, 100, 1000][level - 1];
  let a = rng.int(1, hi), b = rng.int(1, hi);
  if (a === b) b = Math.max(1, b - 1);
  const answer = a > b ? 'a' : b > a ? 'b' : 'equal';
  return makeQ(topic, level, 'mc', {
    a, b,
    options: [
      { label: String(a), value: 'a' }, { label: String(b), value: 'b' }, { label: { key: 'opt.equal' }, value: 'equal' }
    ]
  }, answer, {
    prompt: { key: 'q.whichGreater', a, b },
    hints: [hint('h.comparePlaceValue')],
    steps: [step('s.compareResult', { a, b, answerKey: answer === 'equal' ? 'opt.equal' : 'opt.' + answer })]
  });
}

export function mulDiv100(topic, { level, rng }) {
  const mul = rng.bool();
  let a, b, ans;
  if (mul) { a = rng.int(2, level === 1 ? 5 : 9); b = rng.int(2, level === 1 ? 5 : 10); ans = a * b; }
  else { b = rng.int(2, 9); ans = rng.int(2, 10); a = b * ans; }
  return makeQ(topic, level, mul ? 'entry' : 'entry', { a, b, op: mul ? '×' : '÷' }, ans, {
    prompt: mul ? { key: 'q.mul', a, b } : { key: 'q.div', a, b },
    hints: [hint(mul ? 'h.equalGroups' : 'h.howManyGroups', { a, b })],
    steps: [step(mul ? 's.mulResult' : 's.divResult', { a, b, ans })],
    visual: mul && level === 1 ? { kind: 'array', rows: a, cols: b } : null
  });
}

export function tables(topic, { level, rng }) {
  const table = level === 1 ? rng.pick([2, 3, 4, 5]) : level === 2 ? rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]) : rng.int(2, 12);
  const n = rng.int(2, 12);
  const div = level >= 2 && rng.bool();
  return makeQ(topic, level, 'entry', { table, n }, div ? n : table * n, {
    prompt: div ? { key: 'q.div', a: table * n, b: table } : { key: 'q.mul', a: table, b: n },
    hints: [hint('h.knowTable', { table })],
    steps: [step('s.tableFact', { a: table, b: n, ans: table * n })]
  });
}

export function equalGroups(topic, { level, rng }) {
  const rows = rng.int(2, level === 1 ? 4 : 6), cols = rng.int(2, 5);
  const ask = rng.int(1, 3);
  const ans = ask === 1 ? rows * cols : ask === 2 ? rows : cols;
  return makeQ(topic, level, 'array', { rows, cols, ask }, ans, {
    prompt: ask === 1 ? { key: 'q.totalInArray', rows, cols } : ask === 2 ? { key: 'q.howManyRows' } : { key: 'q.howManyCols' },
    hints: [hint('h.countRowsCols')],
    steps: [step('s.arrayAnswer', { ans })],
    visual: { kind: 'array', rows, cols }
  });
}

export function oddEven(topic, { level, rng }) {
  const n = rng.int(level === 1 ? 1 : 10, level === 1 ? 20 : 200);
  const ans = n % 2 === 0 ? 'even' : 'odd';
  return makeQ(topic, level, 'mc', {
    n, options: [{ label: { key: 'opt.even' }, value: 'even' }, { label: { key: 'opt.odd' }, value: 'odd' }]
  }, ans, {
    prompt: { key: 'q.oddOrEven', n },
    hints: [hint('h.lookAtOnesDigit')],
    steps: [step('s.oddEvenAnswer', { n, answerKey: 'opt.' + ans })]
  });
}

export function multiDigitAddSub(topic, { level, rng }) {
  const digits = [3, 4, 5][level - 1];
  const lo = Math.pow(10, digits - 1), hi = Math.pow(10, digits) - 1;
  const add = rng.bool();
  let a = rng.int(lo, hi), b = rng.int(lo, hi);
  if (!add && a < b) [a, b] = [b, a];
  const ans = add ? a + b : a - b;
  return makeQ(topic, level, 'entry', { a, b, op: add ? '+' : '−' }, ans, {
    prompt: add ? { key: 'q.add', a, b } : { key: 'q.sub', a, b },
    hints: [hint('h.lineUpPlaceValues')],
    steps: [step('s.mdAnswer', { a, b, ans })]
  });
}

export function multiDigitMul(topic, { level, rng }) {
  const a = level === 1 ? rng.int(11, 29) : rng.int(12, 99);
  const b = level === 1 ? rng.int(2, 9) : rng.int(11, 39);
  return makeQ(topic, level, 'entry', { a, b }, a * b, {
    prompt: { key: 'q.mul', a, b },
    hints: [hint('h.partialProducts')],
    steps: [step('s.mulAnswer', { a, b, ans: a * b })]
  });
}

export function divisionRemainder(topic, { level, rng }) {
  const d = rng.int(2, level === 1 ? 6 : 9);
  const q = rng.int(3, level === 1 ? 12 : 40);
  const r = rng.int(1, d - 1);
  const n = d * q + r;
  return makeQ(topic, level, 'entry', { a: n, b: d }, { q, r }, {
    prompt: { key: 'q.divRemainder', a: n, b: d },
    accept: [`${q} r ${r}`, `${q} R ${r}`, `${q},${r}`],
    hints: [hint('h.findLargestMultiple')],
    steps: [step('s.divQuotient', { q }), step('s.divRemainder', { r })],
    meta: { twoPart: true }
  });
}

export function factorsMultiples(topic, { level, rng }) {
  const askFactor = rng.bool();
  const n = askFactor ? rng.int(6, level === 1 ? 24 : 60) : rng.int(2, 9);
  const correct = askFactor
    ? rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => n % x === 0))
    : n * rng.int(2, level === 1 ? 5 : 10);
  const wrongPool = askFactor
    ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => n % x !== 0)
    : Array.from({length: n * 4}, (_, i) => i + 1).filter(x => x % n !== 0);
  const opts = mcOptions(rng, correct, rng.sample(wrongPool, 3));
  return makeQ(topic, level, 'mc', { n, options: opts }, correct, {
    prompt: askFactor ? { key: 'q.isFactor', n } : { key: 'q.isMultiple', n },
    hints: [hint(askFactor ? 'h.divideEvenly' : 'h.multiplyUp')],
    steps: [step('s.factorAnswer', { correct })]
  });
}

export function primeComposite(topic, { level, rng }) {
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
  const isPrime = rng.bool();
  const n = isPrime ? rng.pick(primes) : rng.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27]);
  const ans = (n > 1 && primes.includes(n)) ? 'prime' : 'composite';
  return makeQ(topic, level, 'mc', {
    n, options: [{ label: { key: 'opt.prime' }, value: 'prime' }, { label: { key: 'opt.composite' }, value: 'composite' }]
  }, ans, {
    prompt: { key: 'q.primeOrComposite', n },
    hints: [hint('h.countFactors')],
    steps: [step('s.primeAnswer', { n, answerKey: 'opt.' + ans })]
  });
}

export function rounding(topic, { level, rng }) {
  const place = level === 1 ? 10 : level === 2 ? rng.pick([10, 100]) : rng.pick([10, 100, 1000]);
  const n = place === 10 ? rng.int(11, 989) : place === 100 ? rng.int(101, 9899) : rng.int(1001, 98999);
  const ans = Math.round(n / place) * place;
  return makeQ(topic, level, 'entry', { n, place }, ans, {
    prompt: { key: 'q.roundTo', n, place },
    hints: [hint('h.midpointRule', { n, place })],
    steps: [step('s.roundAnswer', { n, place, ans })]
  });
}

export function expressions(topic, { level, rng }) {
  const a = rng.int(2, 12), b = rng.int(2, 12), c = rng.int(2, 9);
  const mode = rng.int(1, level);
  let expr, ans, stepsTxt;
  if (mode === 1) { expr = `${a} + ${b} × ${c}`; ans = a + b * c; stepsTxt = 's.orderMultFirst'; }
  else if (mode === 2) { expr = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; stepsTxt = 's.orderParensFirst'; }
  else { const d = rng.int(1, a - 1); expr = `${a} × ${b} − ${d}`; ans = a * b - d; stepsTxt = 's.orderMultFirst'; }
  return makeQ(topic, level, 'entry', { expr }, ans, {
    prompt: { key: 'q.evaluate', expr },
    hints: [hint('h.orderOfOperations')],
    steps: [step(stepsTxt), step('s.exprAnswer', { ans })]
  });
}

export function reasoning(topic, { level, rng }) {
  const mode = rng.int(1, 2);
  if (mode === 1) {
    const rule = rng.pick([2, 3, 5]);
    const start = rng.int(1, 9);
    const seq = [0, 1, 2, 3].map(i => start + i * rule);
    const ans = start + 4 * rule;
    return makeQ(topic, level, 'entry', {}, ans, {
      prompt: { key: 'q.ruleSequence', seq: seq.join(', ') },
      hints: [hint('h.findTheRule')],
      steps: [step('s.ruleAnswer', { ans })]
    });
  }
  const per = rng.int(3, 9), groups = rng.int(3, 9);
  const ans = per * groups;
  return makeQ(topic, level, 'entry', {}, ans, {
    prompt: { key: 'q.wpMulPlain', per, groups },
    hints: [hint('h.equalGroups')],
    steps: [step('s.wpMulAnswer', { ans })]
  });
}

export { NAMES };

export function addSub100(topic,{level,rng}) {
  const add=rng.bool();
  const a=rng.int(10,level===1?50:90);
  const b=rng.int(1,add?100-a:a);
  const ans=add?a+b:a-b;
  return makeQ(topic,level,'entry',{a,b,op:add?'+':'−'},ans,{prompt:{key:add?'q.add':'q.sub',a,b},hints:[hint('h.lineUpPlaceValues')],steps:[step(add?'s.addResult':'s.subResult',{a,b,ans})]});
}
export function multiDigitMulDiv(topic,{level,rng}) {
  const mul=rng.bool();
  const b=rng.int(2,level===1?9:99);
  const c=rng.int(10,level===1?99:999);
  const a=mul?c:b*c,ans=mul?a*b:c;
  return makeQ(topic,level,'entry',{a,b,op:mul?'×':'÷'},ans,{prompt:{key:mul?'q.mul':'q.div',a,b},hints:[hint(mul?'h.partialProducts':'h.howManyGroups')],steps:[step(mul?'s.mulResult':'s.divResult',{a,b,ans})]});
}
