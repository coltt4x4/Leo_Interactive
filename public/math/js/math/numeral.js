import { getLang } from '../core/i18n.js';

const LOCALE = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR', it: 'it-IT',
  vi: 'vi-VN', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-EG', hi: 'hi-IN' };

/** Math always uses Latin digits for cross-language clarity (Common Core alignment). */
function nf(opts = {}) {
  return new Intl.NumberFormat(LOCALE[getLang()] || 'en-US', { numberingSystem: 'latn', ...opts });
}

export const fmtNum = n => nf({ maximumFractionDigits: 6 }).format(n);
export const fmtMoney = cents => nf({ style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(cents / 100);
export const fmtUnit = (v, unit) => `${nf({ maximumFractionDigits: 2 }).format(v)} ${unit}`;
export const fmtTime = (h, m) => nf({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(2020, 0, 1, h, m));
export const fmtClock = (h, m) => `${nf({}).format(h)}:${String(m).padStart(2, '0')}`;
