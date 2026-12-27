import { parseRational, Rat } from './rational.js';

export function normalizeText(s) {
  return String(s).trim().toLowerCase()
    .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[،٫]/g, (c, _i, str) => (c === '٫' ? '.' : ','))
    .replace(/\s+/g, ' ');
}

/** Exact-ish comparison: rationals first, then numeric, then text. */
export function sameAnswer(given, expected, accept = []) {
  const cands = [expected, ...accept].filter(v => v != null);
  for (const c of cands) {
    let g,e;
    try { g=parseRational(normalizeText(given)); e=parseRational(normalizeText(c)); } catch { continue; }
    if (g && e) { if (g.eq(e)) return true; continue; }
    if (normalizeText(given) === normalizeText(c)) return true;
  }
  return false;
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function uniq(arr) { return [...new Set(arr.map(String))]; }

export function validateOperands({ a, b, c }) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || (c != null && !Number.isFinite(c))) return false;
  if (b === 0 && (a / b !== a / b)) return false;
  return true;
}
