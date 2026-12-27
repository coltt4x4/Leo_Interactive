export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromString(str) {
  let h = 2166136261;
  for (let i = 0; i < String(str).length; i++) { h ^= String(str).charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export class RNG {
  constructor(seed) { this.seed = (seed >>> 0) || 1; this._f = mulberry32(this.seed); this.count = 0; }
  next() { this.count++; return this._f(); }
  int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
  range(min, max, step = 1) { const n = Math.floor((max - min) / step) + 1; return min + this.int(0, n - 1) * step; }
  pick(arr) { return arr[this.int(0, arr.length - 1)]; }
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  sample(arr, n) { return this.shuffle(arr).slice(0, n); }
  bool() { return this.next() < 0.5; }
  /** Unique, non-duplicate distractor pool around a correct value. */
  distractors(correct, count, { min = 0, max = Infinity, spread = 3, toStr = String } = {}) {
    const out = new Set([toStr(correct)]);
    let guard = 0;
    while (out.size < count + 1 && guard++ < 200) {
      const delta = this.int(1, spread) * (this.bool() ? -1 : 1);
      const v = typeof correct === 'number' ? correct + delta : correct;
      const s = toStr(v);
      if (typeof v === 'number' && (v < min || v > max)) continue;
      if (!out.has(s)) out.add(s);
    }
    return [...out].slice(1, count + 1);
  }
}
