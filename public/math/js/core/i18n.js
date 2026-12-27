import { en } from '../locales/en.js';
import { es } from '../locales/es.js';
import { fr } from '../locales/fr.js';
import { de } from '../locales/de.js';
import { pt } from '../locales/pt.js';
import { it } from '../locales/it.js';
import { vi } from '../locales/vi.js';
import { zhHans } from '../locales/zh-Hans.js';
import { zhHant } from '../locales/zh-Hant.js';
import { ja } from '../locales/ja.js';
import { ko } from '../locales/ko.js';
import { ar } from '../locales/ar.js';
import { hi } from '../locales/hi.js';

export const LANGS = [
  ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'],
  ['pt', 'Português'], ['it', 'Italiano'], ['vi', 'Tiếng Việt'],
  ['zh-Hans', '中文（简体）'], ['zh-Hant', '中文（繁體）'], ['ja', '日本語'],
  ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी']
];

const DICT = { en, es, fr, de, pt, it, vi, 'zh-Hans': zhHans, 'zh-Hant': zhHant, ja, ko, ar, hi };
const RTL = new Set(['ar']);
const SPEECH = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR', it: 'it-IT',
  vi: 'vi-VN', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA', hi: 'hi-IN' };

let lang = 'en';
const listeners = new Set();

export function setLang(code) {
  if (!DICT[code]) code = 'en';
  lang = code;
  const root = document.documentElement;
  root.lang = code;
  root.dir = RTL.has(code) ? 'rtl' : 'ltr';
  listeners.forEach(fn => fn(code));
}
export const getLang = () => lang;
export const isRTL = () => RTL.has(lang);
export const speechLang = () => SPEECH[lang] || 'en-US';
export const onLangChange = fn => listeners.add(fn);

export function t(key, params) {
  const table = DICT[lang] || en;
  let s = table[key];
  if (s == null && lang !== 'en') s = en[key];
  if (s == null) return key;
  if (params) s = String(s).replace(/\{(\w+)\}/g, (m, p) => (params[p] != null ? String(typeof params[p] === "string" && Object.hasOwn(en, params[p]) ? t(params[p]) : params[p]) : m));
  return s;
}

/** Resolve a localizable node: {key,params} | string | plain text. */
export function resolve(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'object' && node.key) {
    const {key, params, ...direct} = node;
    return t(key, {...direct, ...params});
  }
  return String(node);
}

export function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(n => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
}
