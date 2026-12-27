import { makeQ, hint, step, mcOptions } from './util.js';

const SHAPES_2D = ['circle', 'triangle', 'square', 'rectangle', 'hexagon', 'oval', 'rhombus'];
const SHAPES_3D = ['cube', 'sphere', 'cylinder', 'cone'];

export function shapeID(topic, { level, rng }) {
  const pool = level === 1 ? SHAPES_2D.slice(0, 5) : SHAPES_2D;
  const correct = rng.pick(pool);
  const opts = mcOptions(rng, correct, rng.sample(pool.filter(s => s !== correct), 3));
  return makeQ(topic, level, 'mc', { shape: correct, options: opts }, correct, {
    prompt: { key: 'q.nameShape' },
    hints: [hint('h.countSides')],
    steps: [step('s.shapeAnswer', { answerKey: 'shape.' + correct })],
    visual: { kind: 'shape', shape: correct }
  });
}

export function shapeCompose(topic, { level, rng }) {
  const target = rng.pick(['rectangle', 'triangle', 'square']);
  const parts = { rectangle: 2, triangle: 2, square: 4 }[target];
  return makeQ(topic, level, 'mc', {
    target, parts,
    options: mcOptions(rng, parts, rng.distractors(parts, 3, { min: 1, max: 6 }).map(Number))
  }, parts, {
    prompt: { key: 'q.shapesToMake', targetKey: 'shape.' + target },
    hints: [hint('h.lookAtPieces')],
    steps: [step('s.composeAnswer', { parts })],
    visual: { kind: 'shapeCompose', target, parts }
  });
}

export function classifyShapes(topic, { level, rng }) {
  const cases = [
    { shape: 'square', answer: 'square' }, { shape: 'rectangle', answer: 'rectangle' },
    { shape: 'triangle-right', answer: 'right' }, { shape: 'triangle-equi', answer: 'equilateral' },
    { shape: 'trapezoid', answer: 'trapezoid' }, { shape: 'parallelogram', answer: 'parallelogram' }
  ];
  const c = rng.pick(cases);
  const pool = ['square', 'rectangle', 'right', 'equilateral', 'trapezoid', 'parallelogram'];
  const opts = mcOptions(rng, c.answer, rng.sample(pool.filter(x => x !== c.answer), 3));
  return makeQ(topic, level, 'mc', { shape: c.shape, options: opts }, c.answer, {
    prompt: { key: 'q.classifyShape' },
    hints: [hint('h.checkSidesAndAngles')],
    steps: [step('s.classifyAnswer', { answerKey: 'opt.' + c.answer })],
    visual: { kind: 'shape', shape: c.shape }
  });
}

export function anglesLines(topic, { level, rng }) {
  const mode = rng.int(1, level);
  if (mode === 1) {
    const deg = rng.pick([35, 50, 70, 90, 110, 135, 160]);
    const type = deg < 90 ? 'acute' : deg === 90 ? 'right' : 'obtuse';
    const opts = mcOptions(rng, type, rng.sample(['acute', 'right', 'obtuse'].filter(x => x !== type), 2));
    return makeQ(topic, level, 'mc', { deg, type, options: opts }, type, {
      prompt: { key: 'q.angleType' },
      hints: [hint('h.rightAngleIs90')],
      steps: [step('s.angleAnswer', { answerKey: 'opt.' + type })],
      visual: { kind: 'angle', deg }
    });
  }
  if (mode === 2) {
    const deg = rng.int(level === 1 ? 20 : 15, 165);
    return makeQ(topic, level, 'entry', { deg }, deg, {
      prompt: { key: 'q.measureAngle' },
      accept: [String(deg), `${deg}°`],
      hints: [hint('h.countDegreeMarks')],
      steps: [step('s.angleMeasureAnswer', { deg })],
      visual: { kind: 'angle', deg, showMeasure: level >= 3 }
    });
  }
  const sym = rng.bool();
  const shape = sym ? 'square' : 'parallelogram';
  return makeQ(topic, level, 'mc', {
    shape, options: [{ label: { key: 'opt.hasSymmetry' }, value: 'yes' }, { label: { key: 'opt.noSymmetry' }, value: 'no' }]
  }, sym ? 'yes' : 'no', {
    prompt: { key: 'q.symmetryQuestion' },
    hints: [hint('h.foldTest')],
    steps: [step('s.symmetryAnswer', { answerKey: sym ? 'opt.hasSymmetry' : 'opt.noSymmetry' })],
    visual: { kind: 'shape', shape }
  });
}

export function areaPerimeter(topic, { level, rng }) {
  const w = rng.int(2, level === 1 ? 6 : 10), h = rng.int(2, level === 1 ? 5 : 8);
  const ask = rng.int(1, 2);
  const ans = ask === 1 ? w * h : 2 * (w + h);
  return makeQ(topic, level, 'grid', { w, h, ask }, ans, {
    prompt: ask === 1 ? { key: 'q.areaOf', w, h } : { key: 'q.perimeterOf', w, h },
    hints: [hint(ask === 1 ? 'h.areaFormula' : 'h.perimeterFormula', { w, h })],
    steps: [step(ask === 1 ? 's.areaAnswer' : 's.perimeterAnswer', { w, h, ans })],
    visual: { kind: 'unitgrid', w, h }
  });
}

export function coordinatePlane(topic, { level, rng }) {
  const max = level === 1 ? 5 : level === 2 ? 9 : 12;
  const x = rng.int(0, max), y = rng.int(0, max);
  const mode = rng.int(1, 2);
  if (mode === 1) {
    const points = [];
    const labels = ['A', 'B', 'C', 'D'];
    const used = new Set([`${x},${y}`]);
    for (const L of labels) {
      if (L === 'A') { points.push({ label: L, x, y }); continue; }
      let px, py, guard = 0;
      do { px = rng.int(0, max); py = rng.int(0, max); } while (used.has(`${px},${py}`) && guard++ < 50);
      used.add(`${px},${py}`); points.push({ label: L, x: px, y: py });
    }
    return makeQ(topic, level, 'coords', { points, max, target: { x, y } }, { x, y }, {
      prompt: { key: 'q.plotPoint', x, y },
      hints: [hint('h.acrossThenUp', { x, y })],
      steps: [step('s.plotAnswer', { x, y })],
      visual: { kind: 'coords', points, max, mode: 'target' }
    });
  }
  const points = [];
  for (const L of ['A', 'B', 'C']) {
    let px, py, guard = 0;
    do { px = rng.int(0, max); py = rng.int(0, max); }
    while (points.some(p => p.x === px && p.y === py) && guard++ < 50);
    points.push({ label: L, x: px, y: py });
  }
  const chosen = rng.pick(points);
  const opts = mcOptions(rng, `${chosen.x},${chosen.y}`, rng.sample(points.map(p => `${p.x},${p.y}`).filter(s => s !== `${chosen.x},${chosen.y}`), 3));
  return makeQ(topic, level, 'mc', { options: opts }, `${chosen.x},${chosen.y}`, {
    prompt: { key: 'q.coordinatesOf', label: chosen.label },
    hints: [hint('h.readAcrossThenUp')],
    steps: [step('s.coordReadAnswer', { x: chosen.x, y: chosen.y })],
    visual: { kind: 'coords', points, max, mode: 'read' }
  });
}

export function volumeCubes(topic, { level, rng }) {
  const l = rng.int(2, level === 1 ? 3 : 5), w = rng.int(2, level === 1 ? 3 : 4), h = rng.int(1, level === 1 ? 2 : 4);
  return makeQ(topic, level, 'volume', { l, w, h }, l * w * h, {
    prompt: { key: 'q.howManyCubes', l, w, h },
    hints: [hint('h.layersTimesPerLayer', { l, w })],
    steps: [step('s.volumeAnswer', { l, w, h, ans: l * w * h })],
    visual: { kind: 'cubes', l, w, h }
  });
}
