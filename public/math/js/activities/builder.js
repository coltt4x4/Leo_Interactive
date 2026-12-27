import { el, sv } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { renderVisual } from './visuals.js';
import { sfx } from '../core/audio.js';
import { R } from '../math/rational.js';

/** Interactive construction: clocks, fraction builders, number-line points, coords, grids, cubes, arrays. */
export function mount(host, q, api) {
  const kind = q.activity;
  let value = null;
  const panel = el('div', { class: 'stage' });
  const visualHost = el('div', { class: 'visual' });
  const controls = el('div', {});

  function setVisual(node) { visualHost.textContent = ''; if (node) visualHost.append(node); }

  function stepper(label, min, max, initial, onChange, fmt = v => String(v)) {
    const out = el('output', { style: 'font-weight:800;font-size:1.2rem;min-width:4ch;display:inline-block;text-align:center' }, fmt(initial));
    const dec = el('button', { type: 'button', class: 'btn ghost', 'aria-label': t('a11y.decrease', { label }), onclick: () => step(-1) }, '−');
    const inc = el('button', { type: 'button', class: 'btn ghost', 'aria-label': t('a11y.increase', { label }), onclick: () => step(1) }, '+');
    let cur = initial;
    function step(d) {
      cur = Math.max(min, Math.min(max, cur + d));
      out.textContent = fmt(cur); sfx.tap(); onChange(cur);
    }
    return el('div', { class: 'entry', style: 'gap:.6rem' },
      el('span', { style: 'min-width:8ch;font-weight:700' }, label), dec, out, inc);
  }

  if (kind === 'builder') {
    const d = q.data;
    if (d.mode === 'read' && d.h != null) {
      setVisual(renderVisual('clock', { h: d.h, m: d.m }));
      let h = 12, m = 0;
      const preview = el('div', { class: 'visual' });
      const redraw = () => { preview.textContent = ''; preview.append(renderVisual('clock', { h, m, size: 120 })); };
      controls.append(
        stepper(t('label.hour'), 1, 12, h, v => { h = v; value = { h, m }; redraw(); }),
        stepper(t('label.minute'), 0, 59, m, v => { m = v; value = { h, m }; redraw(); }, v => String(v).padStart(2, '0')),
        preview
      );
      redraw(); value={h,m};
    } else if (d.mode === 'set') {
      let h = 12, m = 0;
      const preview = el('div', { class: 'visual' });
      const redraw = () => { preview.textContent = ''; preview.append(renderVisual('clock', { h, m, size: 170 })); };
      controls.append(
        stepper(t('label.hour'), 1, 12, 12, v => { h = v; value = { h, m }; redraw(); }),
        stepper(t('label.minute'), 0, 59, 0, v => { m = v; value = { h, m }; redraw(); }, v => String(v).padStart(2, '0')),
        preview
      );
      redraw(); value={h,m};
    } else if (d.den) {
      const line=q.topicId==='g3.fracline';
      setVisual(renderVisual(q.visual.kind,q.visual));
      let n=0; value={n,d:d.den};
      const readout=el('p',{style:'font-weight:800;font-size:1.3rem'},`${n}/${d.den}`);
      controls.append(stepper(t('label.yourAnswer'),0,line?2*d.den:d.den,n,v=>{n=v;value={n,d:d.den};readout.textContent=`${n}/${d.den}`;}),readout);
    }
  }

  if (kind === 'coords') {
    setVisual(renderVisual('coords', q.visual));
    const max = q.data.max;
    let x = 0, y = 0; value={x,y};
    const out = el('p', { style: 'font-weight:800' }, `(${x}, ${y})`);
    controls.append(
      stepper('x', 0, max, 0, v => { x = v; value = { x, y }; out.textContent = `(${x}, ${y})`; }),
      stepper('y', 0, max, 0, v => { y = v; value = { x, y }; out.textContent = `(${x}, ${y})`; }),
      out
    );
  }

  if (kind === 'grid') {
    setVisual(renderVisual('unitgrid', q.visual));
    const ask = q.data.ask;
    const input = el('input', { type: 'text', inputmode: 'numeric', 'aria-label': t('a11y.answerField') });
    value = null;
    input.addEventListener('input', () => { value = input.value.trim(); });
    controls.append(el('div', { class: 'entry' }, input));
  }

  if (kind === 'volume' || kind === 'array') {
    setVisual(renderVisual(q.visual.kind, q.visual));
    const input = el('input', { type: 'text', inputmode: 'numeric', 'aria-label': t('a11y.answerField') });
    input.addEventListener('input', () => { value = input.value.trim(); });
    controls.append(el('div', { class: 'entry' }, input));
  }

  panel.append(visualHost, controls);
  host.append(panel);

  return {
    focus() { controls.querySelector('button,input')?.focus(); },
    answer() { return value; },
    hasAnswer() { return value !== null && value !== ''; },
    validate(v) {
      if (v == null || v === '') return false;
      if (typeof q.answer === 'object' && q.answer !== null && 'n' in q.answer) {
        const r = R(v.n, v.d), e = R(q.answer.n, q.answer.d);
        return r.eq(e);
      }
      if (typeof q.answer === 'object' && q.answer !== null && 'h' in q.answer) {
        return v.h === q.answer.h && v.m === q.answer.m;
      }
      if (typeof q.answer === 'object' && q.answer !== null && 'x' in q.answer) {
        return v.x === q.answer.x && v.y === q.answer.y;
      }
      return api.same(v, q.answer, q.accept);
    },
    reveal() {},
    hint() { return q.hints.length ? resolve(q.hints[0]) : ''; },
    steps() { return q.steps.map(resolve); },
    reset() { value = null; }
  };
}
