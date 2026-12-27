function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }

export class Rat {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error('Rat needs integers');
    if (d === 0) throw new Error('Division by zero');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  static of(n, d = 1) { return new Rat(n, d); }
  add(o) { return new Rat(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Rat(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Rat(this.n * o.n, this.d * o.d); }
  div(o) { if (o.n === 0) throw new Error('Division by zero'); return new Rat(this.n * o.d, this.d * o.n); }
  neg() { return new Rat(-this.n, this.d); }
  abs() { return new Rat(Math.abs(this.n), this.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
  cmp(o) { const l = this.n * o.d, r = o.n * this.d; return l < r ? -1 : l > r ? 1 : 0; }
  isInt() { return this.d === 1; }
  value() { return this.n / this.d; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
  toMixed() {
    if (this.d === 1) return String(this.n);
    const w = Math.floor(this.n / this.d), r = this.n - w * this.d;
    return r === 0 ? String(w) : (w ? `${w} ${r}/${this.d}` : `${r}/${this.d}`);
  }
}
export const R = (n, d = 1) => new Rat(n, d);

export function parseRational(str) {
  const raw=String(str).trim();
  const mixed=/^([+-]?\d+)\s+(\d+)\/(\d+)$/.exec(raw);
  if(mixed){const w=Number(mixed[1]),n=Number(mixed[2]),d=Number(mixed[3]);if(!d)return null;return new Rat(w*d+(w<0?-n:n),d);}
  const s = raw.replace(/\s+/g, '').replace(',', '.');
  let m = /^([+-]?\d+)\/(\d+)$/.exec(s);
  if (m) return Number(m[2]) ? new Rat(parseInt(m[1], 10), parseInt(m[2], 10)) : null;
  m = /^([+-]?\d+)(?:[.,](\d+))?$/.exec(s);
  if (m) {
    const frac = m[2] || '';
    if (!frac) return new Rat(parseInt(m[1], 10), 1);
    const den = Math.pow(10, frac.length);
    return new Rat(Math.round(parseFloat(s) * den), den);
  }
  return null;
}
