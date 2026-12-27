import { sv } from '../core/dom.js';
import { t } from '../core/i18n.js';

const PALETTE = ['#2f6f4e', '#4f9d69', '#e0a458', '#c96f4a', '#4a6fa5', '#8a6fb5'];

function wrap(w, h, kids, label) {
  const svg = sv('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'img',
    'aria-label': label || '', focusable: 'false', style: 'max-width:100%;height:auto' });
  kids.forEach(k => svg.append(k));
  return svg;
}
const txt = (x, y, s, attrs = {}) => sv('text', { x, y, 'font-size': 16, 'font-family': 'system-ui,sans-serif',
  'text-anchor': 'middle', fill: '#20302a', ...attrs }, s);

/* ---------- counters ---------- */
function counters({ n, item = 'apple', rows = 1 }) {
  const perRow = Math.ceil(n / rows);
  const cell = 46, pad = 12;
  const w = pad * 2 + perRow * cell, h = pad * 2 + rows * cell;
  const g = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / perRow), c = i % perRow;
    const cx = pad + c * cell + cell / 2, cy = pad + r * cell + cell / 2;
    g.push(shapeFor(item, cx, cy, 15));
  }
  return wrap(w, h, g, `${n}`);
}
function shapeFor(item, cx, cy, r) {
  const color = PALETTE[Math.floor((cx + cy) / 40) % PALETTE.length];
  if (item === 'star') return sv('path', { d: starPath(cx, cy, r, r / 2, 5), fill: '#e0a458', stroke: '#20302a', 'stroke-width': 1.5 });
  if (item === 'leaf') return sv('ellipse', { cx, cy, rx: r * 0.7, ry: r, fill: '#4f9d69', stroke: '#20302a', 'stroke-width': 1.5, transform: `rotate(-25 ${cx} ${cy})` });
  if (item === 'fish') return sv('path', { d: `M${cx - r} ${cy} q ${r} ${-r} ${2 * r} 0 q ${-r} ${r} ${-2 * r} 0 Z`, fill: '#4a6fa5', stroke: '#20302a', 'stroke-width': 1.5 });
  return sv('circle', { cx, cy, r, fill: color, stroke: '#20302a', 'stroke-width': 1.5 });
}
function starPath(cx, cy, R, r, points) {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r : R, a = (Math.PI / points) * i - Math.PI / 2;
    d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1) + ' ';
  }
  return d + 'Z';
}

/* ---------- ten frame ---------- */
function tenframe({ filled, second = null }) {
  const cell = 40, gap = 4, pad = 8;
  const frames = second == null ? 1 : 2;
  const w = pad * 2 + 5 * (cell + gap), h = pad * 2 + frames * (2 * (cell + gap) + 10);
  const g = [];
  for (let f = 0; f < frames; f++) {
    const total = f === 0 ? filled : second;
    const oy = pad + f * (2 * (cell + gap) + 10);
    for (let i = 0; i < 10; i++) {
      const c = i % 5, r = Math.floor(i / 5);
      const x = pad + c * (cell + gap), y = oy + r * (cell + gap);
      g.push(sv('rect', { x, y, width: cell, height: cell, rx: 6, fill: i < total ? '#4f9d69' : '#ffffff', stroke: '#20302a', 'stroke-width': 2 }));
    }
  }
  return wrap(w, h, g, t('v.tenFrame'));
}

/* ---------- base ten ---------- */
function baseten({ tens, ones }) {
  const w = 40 + Math.max(tens, 1) * 26 + 20, h = 130;
  const g = [];
  for (let i = 0; i < tens; i++) {
    const x = 12 + i * 26;
    g.push(sv('rect', { x, y: 14, width: 18, height: 96, rx: 3, fill: '#4a6fa5', stroke: '#20302a', 'stroke-width': 2 }));
    for (let j = 1; j < 10; j++) g.push(sv('line', { x1: x, y1: 14 + j * 9.6, x2: x + 18, y2: 14 + j * 9.6, stroke: '#20302a', 'stroke-width': 1 }));
  }
  const ox = 20 + Math.max(tens, 1) * 26;
  for (let i = 0; i < ones; i++) {
    const c = i % 5, r = Math.floor(i / 5);
    g.push(sv('rect', { x: ox + c * 22, y: 20 + r * 22, width: 18, height: 18, rx: 3, fill: '#e0a458', stroke: '#20302a', 'stroke-width': 2 }));
  }
  return wrap(w, h, g, t('v.baseTen', { tens, ones }));
}

/* ---------- array ---------- */
function array({ rows, cols }) {
  const cell = 30, pad = 10;
  const w = pad * 2 + cols * cell, h = pad * 2 + rows * cell;
  const g = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    g.push(sv('circle', { cx: pad + c * cell + cell / 2, cy: pad + r * cell + cell / 2, r: 10, fill: PALETTE[(r + c) % PALETTE.length], stroke: '#20302a', 'stroke-width': 1.5 }));
  return wrap(w, h, g, t('v.array', { rows, cols }));
}

/* ---------- fractions ---------- */
function fraction({ shape = 'bar', num, den }) {
  if (shape === 'circle') {
    const r = 80, cx = 95, cy = 95, g = [];
    for (let i = 0; i < den; i++) {
      const a0 = (2 * Math.PI * i / den) - Math.PI / 2, a1 = (2 * Math.PI * (i + 1) / den) - Math.PI / 2;
      const large = (a1 - a0) > Math.PI ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      g.push(sv('path', { d: `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`,
        fill: i < num ? '#4f9d69' : '#ffffff', stroke: '#20302a', 'stroke-width': 2 }));
    }
    return wrap(190, 190, g, t('v.fractionCircle', { num, den }));
  }
  const cell = 56, h = 60, w = den * cell + 20, g = [];
  for (let i = 0; i < den; i++)
    g.push(sv('rect', { x: 10 + i * cell, y: 10, width: cell, height: h, fill: i < num ? '#4f9d69' : '#ffffff', stroke: '#20302a', 'stroke-width': 2 }));
  return wrap(w, h + 20, g, t('v.fractionBar', { num, den }));
}

function twoFractions({ a, b }) {
  const s1 = fraction({ shape: 'bar', ...a }), s2 = fraction({ shape: 'bar', ...b });
  const div = document.createElement('div');
  div.style.display = 'grid'; div.style.gap = '10px'; div.style.justifyItems = 'center';
  div.append(s1, s2);
  return div;
}

/* ---------- number line ---------- */
function numline({ den, num, min = 0, max = null }) {
  const hi = max ?? Math.max(1, Math.ceil((num ?? den)/den));
  const pad = 30, width = 420, y = 70;
  const span = hi - min || 1;
  const x = v => pad + ((v - min) / span) * (width - pad * 2);
  const g = [sv('line', { x1: pad, y1: y, x2: width - pad, y2: y, stroke: '#20302a', 'stroke-width': 3 })];
  for (let i = 0; i <= den * span; i++) {
    const v = min + i / den;
    const major = i % den === 0;
    g.push(sv('line', { x1: x(v), y1: y - (major ? 12 : 6), x2: x(v), y2: y + (major ? 12 : 6), stroke: '#20302a', 'stroke-width': major ? 2.5 : 1.2 }));
    if (major) g.push(txt(x(v), y + 32, String(Math.round(v))));
  }
  if (num != null) {
    const v = min + num / den;
    g.push(sv('circle', { cx: x(v), cy: y - 26, r: 8, fill: '#c96f4a', stroke: '#20302a', 'stroke-width': 2 }));
    // Do not reveal the answer in the question diagram.
  }
  return wrap(width, 120, g, t('v.numberLine'));
}

/* ---------- clock ---------- */
function clock({ h, m, size = 200 }) {
  const r = size / 2 - 10, cx = size / 2, cy = size / 2, g = [];
  g.push(sv('circle', { cx, cy, r, fill: '#fff', stroke: '#20302a', 'stroke-width': 4 }));
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI / 6) * i - Math.PI / 2;
    g.push(txt(cx + (r - 22) * Math.cos(a), cy + (r - 22) * Math.sin(a) + 6, String(i === 0 ? 12 : i), { 'font-size': 15 }));
    g.push(sv('line', { x1: cx + (r - 4) * Math.cos(a), y1: cy + (r - 4) * Math.sin(a), x2: cx + r * Math.cos(a), y2: cy + r * Math.sin(a), stroke: '#20302a', 'stroke-width': 2 }));
  }
  const ha = ((h % 12) + m / 60) * (Math.PI / 6) - Math.PI / 2;
  const ma = m * (Math.PI / 30) - Math.PI / 2;
  g.push(sv('line', { x1: cx, y1: cy, x2: cx + (r * 0.5) * Math.cos(ha), y2: cy + (r * 0.5) * Math.sin(ha), stroke: '#20302a', 'stroke-width': 7, 'stroke-linecap': 'round' }));
  g.push(sv('line', { x1: cx, y1: cy, x2: cx + (r * 0.78) * Math.cos(ma), y2: cy + (r * 0.78) * Math.sin(ma), stroke: '#c96f4a', 'stroke-width': 4, 'stroke-linecap': 'round' }));
  g.push(sv('circle', { cx, cy, r: 5, fill: '#20302a' }));
  return wrap(size, size, g, t('v.clock', { h, m }));
}
function twoClocks({ a, b }) {
  const div = document.createElement('div');
  div.style.display = 'flex'; div.style.gap = '12px'; div.style.flexWrap = 'wrap'; div.style.justifyContent = 'center';
  div.append(clock({ ...a, size: 160 }), clock({ ...b, size: 160 }));
  return div;
}

/* ---------- coins ---------- */
const COIN = { 1: { label: '1¢', r: 15, c: '#c98b5a' }, 5: { label: '5¢', r: 17, c: '#c9ccd1' },
  10: { label: '10¢', r: 14, c: '#c9ccd1' }, 25: { label: '25¢', r: 19, c: '#c9ccd1' }, 100: { label: '$1', r: 20, c: '#a8c9a0' } };
function coins({ coins: list }) {
  const perRow = Math.min(5, Math.max(1, list.length));
  const cell = 52, pad = 12;
  const rows = Math.ceil(list.length / perRow);
  const w = pad * 2 + perRow * cell, h = pad * 2 + rows * cell;
  const g = [];
  list.forEach((v, i) => {
    const c = COIN[v] || COIN[1];
    const cx = pad + (i % perRow) * cell + cell / 2, cy = pad + Math.floor(i / perRow) * cell + cell / 2;
    g.push(sv('circle', { cx, cy, r: c.r, fill: c.c, stroke: '#20302a', 'stroke-width': 2 }));
    g.push(txt(cx, cy + 5, c.label, { 'font-size': 11, 'font-weight': 'bold' }));
  });
  return wrap(w, h, g, t('v.coins'));
}

/* ---------- shapes ---------- */
const SHAPE_PATH = {
  circle: 'M100 20 A80 80 0 1 1 99.9 20 Z',
  triangle: 'M100 20 L180 170 L20 170 Z',
  square: 'M30 30 H170 V170 H30 Z',
  rectangle: 'M15 55 H185 V145 H15 Z',
  hexagon: 'M100 15 L175 57 L175 143 L100 185 L25 143 L25 57 Z',
  oval: 'M100 40 A80 60 0 1 1 99.9 40 Z',
  rhombus: 'M100 15 L180 100 L100 185 L20 100 Z',
  'triangle-right': 'M30 30 L30 170 L170 170 Z',
  'triangle-equi': 'M100 20 L180 170 L20 170 Z',
  trapezoid: 'M60 40 H140 L185 160 H15 Z',
  parallelogram: 'M55 40 H185 L145 160 H15 Z',
  cube: 'M40 60 L110 30 L180 60 L180 140 L110 175 L40 140 Z',
  sphere: 'M110 25 A85 85 0 1 1 109.9 25 Z',
  cylinder: 'M45 55 A65 22 0 0 1 175 55 L175 150 A65 22 0 0 1 45 150 Z',
  cone: 'M110 25 L175 160 A65 22 0 0 1 45 160 Z'
};
function shape({ shape: s }) {
  const d = SHAPE_PATH[s] || SHAPE_PATH.square;
  const svg = wrap(220, 210, [sv('path', { d, fill: '#dfe9df', stroke: '#20302a', 'stroke-width': 4, 'stroke-linejoin': 'round' })], t('v.shape'));
  if (s === 'cube') svg.append(sv('path', { d: 'M40 60 L110 95 L180 60 M110 95 L110 175', fill: 'none', stroke: '#20302a', 'stroke-width': 3 }));
  if (s === 'cylinder') svg.append(sv('path', { d: 'M45 55 A65 22 0 0 0 175 55', fill: 'none', stroke: '#20302a', 'stroke-width': 3 }));
  return svg;
}
function shapeCompose({ target, parts }) {
  const g = [];
  if (target === 'rectangle') { g.push(sv('rect', { x: 20, y: 60, width: 85, height: 80, fill: '#4f9d69', stroke: '#20302a', 'stroke-width': 3 }));
    g.push(sv('rect', { x: 108, y: 60, width: 85, height: 80, fill: '#e0a458', stroke: '#20302a', 'stroke-width': 3 })); }
  else if (target === 'square') { for (let i = 0; i < 4; i++) g.push(sv('rect', { x: 30 + (i % 2) * 80, y: 30 + Math.floor(i / 2) * 80, width: 78, height: 78, fill: PALETTE[i % PALETTE.length], stroke: '#20302a', 'stroke-width': 3 })); }
  else { g.push(sv('path', { d: 'M110 25 L25 175 L110 175 Z', fill: '#4f9d69', stroke: '#20302a', 'stroke-width': 3 }));
    g.push(sv('path', { d: 'M110 25 L195 175 L110 175 Z', fill: '#e0a458', stroke: '#20302a', 'stroke-width': 3 })); }
  return wrap(220, 210, g, t('v.compose', { targetKey: 'shape.' + target }));
}

/* ---------- angle ---------- */
function angle({ deg, protractor }) {
  const r = 130, cx = 150, cy = 170;
  const a = deg * Math.PI / 180;
  const x2 = cx + r * Math.cos(a), y2 = cy - r * Math.sin(a);
  const arcR = 46;
  const ax = cx + arcR, ay = cy;
  const bx = cx + arcR * Math.cos(a), by = cy - arcR * Math.sin(a);
  const g = [
    sv('line', { x1: cx, y1: cy, x2: cx + r, y2: cy, stroke: '#20302a', 'stroke-width': 4 }),
    sv('line', { x1: cx, y1: cy, x2, y2, stroke: '#20302a', 'stroke-width': 4 }),
    sv('path', { d: `M${ax} ${ay} A${arcR} ${arcR} 0 ${deg > 180 ? 1 : 0} 0 ${bx.toFixed(1)} ${by.toFixed(1)}`, fill: 'none', stroke: '#c96f4a', 'stroke-width': 3 }),
    sv('circle', { cx, cy, r: 5, fill: '#20302a' })
  ];
  if (deg === 90) g.push(sv('rect', { x: cx + 8, y: cy - 22, width: 14, height: 14, fill: 'none', stroke: '#c96f4a', 'stroke-width': 2.5 }));
  if (protractor) {
    const ticks = [sv('path', {d: `M${cx+r} ${cy} A${r} ${r} 0 0 0 ${cx-r} ${cy}`, fill:'none', stroke:'#58766b','stroke-width':1.5})];
    for(let d=0;d<=180;d+=5){
      const a=d*Math.PI/180, major=d%30===0, inner=r-(major?12:6);
      ticks.push(sv('line',{x1:cx+r*Math.cos(a),y1:cy-r*Math.sin(a),x2:cx+inner*Math.cos(a),y2:cy-inner*Math.sin(a),stroke:'#58766b','stroke-width':major?2:1}));
      if(major)ticks.push(txt(cx+(r-23)*Math.cos(a),cy-(r-23)*Math.sin(a)+(d===0||d===180?17:4),String(d),{'font-size':12,'text-anchor':'middle',fill:'#20302a'}));
    }
    g.unshift(...ticks);
  }
  return wrap(300, 200, g, t('v.angle'));
}

/* ---------- unit grid ---------- */
function unitgrid({ w, h }) {
  const cell = 26, pad = 10;
  const g = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++)
    g.push(sv('rect', { x: pad + c * cell, y: pad + r * cell, width: cell, height: cell, fill: (r + c) % 2 ? '#eaf3ea' : '#ffffff', stroke: '#2f6f4e', 'stroke-width': 1.5 }));
  return wrap(pad * 2 + w * cell, pad * 2 + h * cell, g, t('v.unitGrid', { w, h }));
}

/* ---------- bars (length comparison) ---------- */
function bars({ values, unit }) {
  const max = Math.max(...values), scale = 22, pad = 10;
  const g = [];
  values.forEach((v, i) => {
    const y = pad + i * 40;
    g.push(sv('rect', { x: pad, y, width: v * scale, height: 26, rx: 4, fill: PALETTE[i % PALETTE.length], stroke: '#20302a', 'stroke-width': 2 }));
    if (unit) g.push(txt(pad + v * scale + 22, y + 19, String(v), { 'text-anchor': 'start', 'font-size': 14 }));
  });
  return wrap(pad * 2 + max * scale + 50, pad * 2 + values.length * 40, g, t('v.bars'));
}

/* ---------- two groups ---------- */
function twoGroups({ a, b }) {
  const div = document.createElement('div');
  div.style.display = 'flex'; div.style.gap = '18px'; div.style.flexWrap = 'wrap'; div.style.justifyContent = 'center';
  const box = (n, label) => {
    const d = document.createElement('div');
    d.style.cssText = 'display:grid;justify-items:center;gap:6px;padding:8px;border:2px solid #c9d6cd;border-radius:12px;background:#fff';
    d.append(counters({ n, item: 'apple', rows: 2 }));
    const p = document.createElement('div'); p.style.fontWeight = '700'; p.textContent = label; d.append(p);
    return d;
  };
  div.append(box(a, t('v.groupA')), box(b, t('v.groupB')));
  return div;
}

/* ---------- coordinate plane ---------- */
function coords({ points, max, mode }) {
  const cell = 30, pad = 34, size = pad * 2 + (max + 1) * cell;
  const g = [];
  for (let i = 0; i <= max + 1; i++) {
    g.push(sv('line', { x1: pad, y1: pad + i * cell, x2: pad + (max + 1) * cell, y2: pad + i * cell, stroke: '#c9d6cd', 'stroke-width': 1 }));
    g.push(sv('line', { x1: pad + i * cell, y1: pad, x2: pad + i * cell, y2: pad + (max + 1) * cell, stroke: '#c9d6cd', 'stroke-width': 1 }));
  }
  g.push(sv('line', { x1: pad, y1: pad + (max + 1) * cell, x2: pad + (max + 1) * cell, y2: pad + (max + 1) * cell, stroke: '#20302a', 'stroke-width': 3 }));
  g.push(sv('line', { x1: pad, y1: pad, x2: pad, y2: pad + (max + 1) * cell, stroke: '#20302a', 'stroke-width': 3 }));
  for (let i = 0; i <= max; i++) {
    g.push(txt(pad + i * cell + cell / 2, pad + (max + 1) * cell + 18, String(i), { 'font-size': 12 }));
    g.push(txt(pad - 14, pad + (max - i) * cell + cell / 2 + 5, String(i), { 'font-size': 12 }));
  }
  points.forEach(p => {
    const x = pad + p.x * cell + cell / 2, y = pad + (max - p.y) * cell + cell / 2;
    g.push(sv('circle', { cx: x, cy: y, r: 7, fill: '#c96f4a', stroke: '#20302a', 'stroke-width': 2 }));
    g.push(txt(x + 14, y - 10, p.label, { 'font-size': 14, 'font-weight': 'bold' }));
  });
  return wrap(size, size, g, t('v.coordinatePlane'));
}

/* ---------- unit cubes ---------- */
function cubes({ l, w, h }) {
  const s = 20, dx = 12, dy = 10;
  const W = pad0() + l * s + h * dx + 20, H = h * s + w * dy + 20;
  const g = [];
  const ox = 14, oy = 14 + w * dy;
  for (let layer = 0; layer < h; layer++) {
    for (let r = 0; r < w; r++) {
      for (let c = 0; c < l; c++) {
        const x = ox + c * s + r * dx, y = oy - layer * s - r * dy;
        g.push(sv('path', { d: `M${x} ${y} h${s} v${-s} h${-s} Z`, fill: '#dfe9df', stroke: '#20302a', 'stroke-width': 1.5 }));
        g.push(sv('path', { d: `M${x} ${y - s} l${dx} ${-dy} h${s} l${-dx} ${dy} Z`, fill: '#eef3ea', stroke: '#20302a', 'stroke-width': 1.2 }));
        g.push(sv('path', { d: `M${x + s} ${y} l${dx} ${-dy} v${-s} l${-dx} ${dy} Z`, fill: '#cfdccf', stroke: '#20302a', 'stroke-width': 1.2 }));
      }
    }
  }
  return wrap(W, H, g, t('v.cubes', { l, w, h }));
}
const pad0 = () => 0;

/* ---------- graph ---------- */
function graph({ cats, values, scale, picture }) {
  const barW = 54, gap = 18, pad = 34;
  const maxV = Math.max(...values);
  const chartH = 190;
  const w = pad * 2 + cats.length * (barW + gap), h = chartH + 70;
  const g = [sv('line', { x1: pad, y1: chartH + 20, x2: w - pad, y2: chartH + 20, stroke: '#20302a', 'stroke-width': 3 })];
  cats.forEach((cat, i) => {
    const x = pad + i * (barW + gap);
    if (picture) {
      const units = values[i] / scale;
      for (let u = 0; u < units; u++)
        g.push(txt(x + barW / 2, chartH + 6 - u * 20, cat, { 'font-size': 18 }));
    } else {
      const bh = (values[i] / maxV) * chartH;
      g.push(sv('rect', { x, y: chartH + 20 - bh, width: barW, height: bh, fill: PALETTE[i % PALETTE.length], stroke: '#20302a', 'stroke-width': 2 }));
      g.push(txt(x + barW / 2, chartH + 12 - bh, String(values[i]), { 'font-size': 13, 'font-weight': 'bold' }));
    }
    g.push(txt(x + barW / 2, chartH + 44, `${i + 1} ${cat}`, { 'font-size': 13 }));
  });
  if (scale > 1) g.push(txt(pad - 12, 20, `×${scale}`, { 'font-size': 13, 'text-anchor': 'start' }));
  return wrap(w, h, g, t('v.graph'));
}

const RENDERERS = {
  counters, tenframe, baseten, array, fraction, twoFractions, numline, clock, twoClocks,
  coins, shape, shapeCompose, angle, unitgrid, bars, twoGroups, coords, cubes, graph
};

export function renderVisual(kind, data) {
  const fn = RENDERERS[kind];
  if (!fn) return null;
  try { return fn(data || {}); } catch (e) { console.warn('visual failed', kind, e); return null; }
}
