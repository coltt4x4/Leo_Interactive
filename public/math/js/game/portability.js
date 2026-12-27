import { TOPICS } from '../curriculum/worlds.js';
import { LANGS } from '../core/i18n.js';

export const FORMAT_VERSION = 1;

export function exportProfile(p) {
  return {
    format: 'leo-math-progress',
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    profile: JSON.parse(JSON.stringify(p))
  };
}

export function downloadJSON(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const isNum = v => typeof v === 'number' && Number.isFinite(v);
const langCodes = new Set(LANGS.map(l => l[0]));

/** Strict validation — rejects anything unexpected. Never executes imported data. */
export function validateImport(data) {
  const errors = [];
  if (!isObj(data)) return { ok: false, errors: ['Not an object'] };
  if (data.format !== 'leo-math-progress') errors.push('Unknown format');
  if (!isNum(data.version) || data.version > FORMAT_VERSION) errors.push('Unsupported version');
  const p = data.profile;
  if (!isObj(p)) errors.push('Missing profile');
  else {
    if (typeof p.label !== 'string' || p.label.length > 40) errors.push('Bad label');
    if (!isObj(p.prefs)) errors.push('Bad prefs');
    else {
      if (p.prefs.lang && !langCodes.has(p.prefs.lang)) errors.push('Bad language');
      if (!isNum(p.prefs.difficulty) || p.prefs.difficulty < 1 || p.prefs.difficulty > 3) errors.push('Bad difficulty');
      if (!isNum(p.prefs.volume) || p.prefs.volume < 0 || p.prefs.volume > 1) errors.push('Bad volume');
      if (!isNum(p.prefs.textScale) || p.prefs.textScale < 0.85 || p.prefs.textScale > 1.8) errors.push('Bad text scale');
    }
    if (!isObj(p.progress) || !isObj(p.progress.topics)) errors.push('Bad progress');
    else for (const [id, st] of Object.entries(p.progress.topics)) {
      if (!TOPICS[id]) { errors.push('Unknown topic ' + id); break; }
      if (!isObj(st) || !isNum(st.attempts) || !isNum(st.correct) || st.correct > st.attempts) { errors.push('Bad stat for ' + id); break; }
    }
    if (!isObj(p.badges)) errors.push('Bad badges');
    if (!isObj(p.stars)) errors.push('Bad stars');
    if (p.history && !Array.isArray(p.history)) errors.push('Bad history');
  }
  return { ok: errors.length === 0, errors: [...new Set(errors)], data };
}

export function sanitizeImported(data) {
  const src = data.profile;
  const out = JSON.parse(JSON.stringify(src));
  out.prefs.lang = langCodes.has(out.prefs.lang) ? out.prefs.lang : 'en';
  out.prefs.difficulty = Math.min(3, Math.max(1, Math.round(out.prefs.difficulty)));
  out.prefs.volume = Math.min(1, Math.max(0, out.prefs.volume));
  out.prefs.textScale = Math.min(1.8, Math.max(0.85, out.prefs.textScale));
  out.prefs.motion = out.prefs.motion === 'reduced' ? 'reduced' : 'full';
  out.prefs.contrast = !!out.prefs.contrast;
  out.prefs.speech = !!out.prefs.speech;
  out.prefs.sound = !!out.prefs.sound;
  out.prefs.seed = typeof out.prefs.seed === 'string' ? out.prefs.seed.slice(0, 24) : '';
  out.id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  out.history = Array.isArray(out.history) ? out.history.slice(-200) : [];
  out.review = Array.isArray(out.review) ? out.review.filter(id => TOPICS[id]) : [];
  return out;
}
