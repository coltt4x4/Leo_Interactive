// Device-local, versioned storage. No network or other games' keys.
export const SAVE_KEY = 'leo-interactive.abc.save';
const VERSION = 1;
const APP_VERSION = '0.1.9';
const defaults = {
  language: 'en', difficulty: 1, speechEnabled: true, soundEffectsEnabled: true,
  musicEnabled: false, speechRate: 0.8, voice: 'auto', highContrast: false, reducedMotion: false
};
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const code = value => typeof value === 'string' && /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(value);
const safeKey = key => /^[\p{L}\p{N}][\p{L}\p{N}_-]{0,79}$/u.test(key)
  && !['__proto__', 'prototype', 'constructor'].includes(key);
const list = value => Array.isArray(value) ? [...new Set(value.filter(v => typeof v === 'string' && v.length > 0 && v.length <= 100))] : [];
const emptyProgress = () => ({lettersEncountered: [], lettersPracticed: [], correctAnswers: {}, completedActivities: [], achievements: []});

function preferences(input) {
  const p = {...defaults};
  if (!record(input)) return p;
  if (code(input.language)) p.language = input.language;
  if ([1, 2, 3].includes(input.difficulty)) p.difficulty = input.difficulty;
  if (['auto','basic','ljspeech','kristin','norman'].includes(input.voice)) p.voice = input.voice;
  if (Number.isFinite(input.speechRate) && input.speechRate >= 0.5 && input.speechRate <= 1.2) p.speechRate = input.speechRate;
  for (const key of Object.keys(defaults)) {
    if (typeof defaults[key] === 'boolean' && typeof input[key] === 'boolean') p[key] = input[key];
  }
  return p;
}

function withVoicePreference(data) {
  if (record(data) && record(data.preferences) && !Object.hasOwn(data.preferences,'voice')) {
    return {...data, preferences:{...data.preferences, voice:'auto'}};
  }
  return data;
}

function progress(input) {
  if (!record(input)) return emptyProgress();
  return {
    lettersEncountered: list(input.lettersEncountered),
    lettersPracticed: list(input.lettersPracticed),
    correctAnswers: Object.fromEntries(Object.entries(record(input.correctAnswers) ? input.correctAnswers : {})
      .filter(([k,v]) => safeKey(k) && Number.isSafeInteger(v) && v >= 0)),
    completedActivities: list(input.completedActivities),
    achievements: list(input.achievements)
  };
}

function normalize(input) {
  const data = record(input) ? input : {};
  const p = preferences(data.preferences);
  const byLanguage = Object.fromEntries(Object.entries(record(data.progressByLanguage) ? data.progressByLanguage : {})
    .filter(([key]) => code(key)).map(([key, value]) => [key, progress(value)]));
  // Migrate legacy unversioned/v0 single-language records without dropping existing progress.
  if (record(data.progress) && !Object.hasOwn(byLanguage, p.language)) byLanguage[p.language] = progress(data.progress);
  if (!Object.hasOwn(byLanguage, p.language)) byLanguage[p.language] = emptyProgress();
  return {schemaVersion: VERSION, appVersion: APP_VERSION, preferences: p, progressByLanguage: byLanguage,
    globalAchievements: list(data.globalAchievements), lastUpdated: typeof data.lastUpdated === 'string' ? data.lastUpdated : null};
}

export class StorageManager {
  constructor() {
    this.memory = normalize(null);
    this.warning = '';
    this.readOnly = false;
    this.loaded = false;
  }
  init() {
    if (this.loaded) return this;
    this.loaded = true;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw === null) return this;
      let parsed;
      try { parsed = JSON.parse(raw); } catch { parsed = null; }
      if (record(parsed) && parsed.schemaVersion !== undefined &&
          ![0, VERSION].includes(parsed.schemaVersion)) {
        this.readOnly = true;
        this.warning = 'This save has an unsupported version. It has been preserved; changes are temporary.';
        return this;
      }
      const upgraded = withVoicePreference(parsed);
      const clean = normalize(upgraded);
      // Retain the original before repairing malformed data. If backup fails, do not overwrite.
      const damaged = !record(parsed) || JSON.stringify(Object.entries(clean.preferences).sort()) !== JSON.stringify(Object.entries(upgraded.preferences || {}).sort())
        || JSON.stringify(clean.progressByLanguage) !== JSON.stringify(parsed.progressByLanguage)
        || JSON.stringify(clean.globalAchievements) !== JSON.stringify(parsed.globalAchievements)
        || parsed.schemaVersion !== VERSION;
      this.memory = clean;
      if (damaged) {
        const backupKey = SAVE_KEY + '.recovery';
        const prior = localStorage.getItem(backupKey);
        if (prior !== raw) {
          // Preserve a previous recovery copy rather than overwriting it.
          const key = prior === null ? backupKey : backupKey + '.' + Date.now();
          localStorage.setItem(key, raw);
        }
        this.warning = 'Saved data was repaired. The original was retained on this device.';
        if (!this.save(clean)) this.readOnly = true;
      }
    } catch {
      this.readOnly = true;
      this.warning = 'Device storage is unavailable. Changes are temporary.';
    }
    return this;
  }
  load() {
    this.init();
    return JSON.parse(JSON.stringify(this.memory));
  }
  save(data) {
    this.memory = normalize(data);
    this.memory.lastUpdated = new Date().toISOString();
    if (this.readOnly) return false;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.memory));
      return true;
    } catch {
      this.warning = 'Unable to save on this device. Changes are temporary.';
      return false;
    }
  }
  getDefaultData() { return normalize(null); }
  getPreferences() { return this.load().preferences; }
  setPreferences(p) {
    const data = this.load();
    data.preferences = {...data.preferences, ...p};
    return this.save(data);
  }
  getProgress(languageCode) {
    if (!code(languageCode)) return emptyProgress();
    return this.load().progressByLanguage[languageCode] || emptyProgress();
  }
  setProgress(languageCode, patch) {
    if (!code(languageCode) || !record(patch)) return false;
    const data = this.load();
    data.progressByLanguage[languageCode] = {...(data.progressByLanguage[languageCode] || emptyProgress()), ...patch};
    return this.save(data);
  }
  getGlobalAchievements() { return this.load().globalAchievements; }
  setGlobalAchievements(achievements) {
    const data = this.load();
    data.globalAchievements = list(achievements);
    return this.save(data);
  }
  resetProgress() {
    if (this.readOnly) return false;
    return this.save({...this.getDefaultData(), preferences: this.getPreferences()});
  }
  // A backup is deliberately exported as text for file download; no server involved.
  exportProgress() { return JSON.stringify(this.load(), null, 2); }
  importProgress(text) {
    if (this.readOnly) return false;
    try {
      const data = withVoicePreference(JSON.parse(text));
      if (!record(data) || data.schemaVersion !== VERSION || !record(data.preferences)
          || !record(data.progressByLanguage) || !Array.isArray(data.globalAchievements)) return false;
      const clean = normalize(data);
      // Reject malformed imports rather than silently dropping existing progress.
      const same = (a, b) => {
        if (a === b) return true;
        if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v,i) => same(v,b[i]));
        if (record(a) && record(b)) return Object.keys(a).length === Object.keys(b).length
          && Object.keys(a).every(k => Object.hasOwn(b,k) && same(a[k],b[k]));
        return false;
      };
      if (!same(data.preferences, clean.preferences) || !same(data.progressByLanguage, clean.progressByLanguage)
          || !same(data.globalAchievements, clean.globalAchievements)) return false;
      // Do not replace current in-memory progress unless persistence succeeds.
      const before = this.memory;
      if (this.save(clean)) return true;
      this.memory = before;
      return false;
    } catch { return false; }
  }
  isStorageAvailable() { this.init(); return !this.readOnly && !this.warning.startsWith('Unable to save'); }
}
export const storageManager = new StorageManager();
export function initializeStorage() { return storageManager.init(); }
