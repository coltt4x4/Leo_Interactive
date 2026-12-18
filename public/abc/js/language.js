// Load real language data; only successfully validated packaged languages are selectable.
const PACKS = Object.fromEntries(['en','es','fr','de'].map(code => [code,new URL('../languages/'+code+'.json', import.meta.url)]));
const STANDARD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const EXPECTED = {en:STANDARD,es:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',fr:STANDARD,de:STANDARD};
function startsWithLetter(letter, locale, code) {
  const word = letter.exampleWord.toLocaleUpperCase(locale);
  // Accent marks do not constitute separate French alphabet letters.
  const normalized = code === 'fr' ? word.normalize('NFD').replace(/\p{M}/gu,'') : word;
  return normalized.startsWith(letter.uppercase);
}
export class LanguageManager {
  constructor() { this.currentLanguage = 'en'; this.languageData = new Map(); }
  async loadLanguageData(languageCode) {
    if (!Object.hasOwn(PACKS, languageCode)) throw new Error('Unsupported language');
    if (this.languageData.has(languageCode)) return this.languageData.get(languageCode);
    const response = await fetch(PACKS[languageCode]);
    if (!response.ok) throw new Error('Language data could not be loaded');
    const data = await response.json();
    if (data.schemaVersion !== 1 || data.code !== languageCode || typeof data.name !== 'string'
      || typeof data.nativeName !== 'string' || typeof data.locale !== 'string'
      || !['ltr','rtl'].includes(data.direction) || typeof data.hasLetterCase !== 'boolean'
      || !Array.isArray(data.alphabet) || !data.alphabet.length || !data.ui || typeof data.ui !== 'object'
      || data.alphabet.some(letter => !letter || typeof letter.id !== 'string' || typeof letter.letterName !== 'string'
        || typeof letter.exampleWord !== 'string' || !letter.exampleWord || typeof letter.spokenName !== 'string' || typeof letter.illustrationId !== 'string'
        || (data.hasLetterCase && (typeof letter.uppercase !== 'string' || typeof letter.lowercase !== 'string')))
      || new Set(data.alphabet.map(letter => letter.id)).size !== data.alphabet.length
      || new Set(data.alphabet.map(letter => letter.illustrationId)).size !== data.alphabet.length
      || data.alphabet.map(letter => letter.uppercase).join('') !== EXPECTED[languageCode]
      || data.alphabet.some(letter => !startsWithLetter(letter,data.locale,languageCode))) {
      throw new Error('Invalid language data');
    }
    this.languageData.set(languageCode, data);
    return data;
  }
  async init(preferred = 'en') {
    // English is mandatory; a missing optional pack never prevents the app from working.
    await this.loadLanguageData('en');
    await Promise.allSettled(Object.keys(PACKS).filter(key => key !== 'en').map(key => this.loadLanguageData(key)));
    this.setLanguage(this.languageData.has(preferred) ? preferred : 'en');
    return this;
  }
  setLanguage(languageCode) {
    if (!this.languageData.has(languageCode)) return false;
    this.currentLanguage = languageCode;
    const data = this.languageData.get(languageCode);
    // Navigation is in English; vocabulary elements identify the learning locale.
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    return true;
  }
  getAlphabet(languageCode = this.currentLanguage) { return this.languageData.get(languageCode)?.alphabet || []; }
  getVocabulary(languageCode = this.currentLanguage) { return this.languageData.get(languageCode)?.vocabulary || {}; }
  getUIStrings(languageCode = this.currentLanguage) { return this.languageData.get(languageCode)?.ui || {}; }
  getLocale(languageCode = this.currentLanguage) { return this.languageData.get(languageCode)?.locale || ''; }
  getCurrentLanguage() { return this.currentLanguage; }
  getSupportedLanguages() { return Object.keys(PACKS).filter(code=>this.languageData.has(code)); }
  getLanguageDisplayName(languageCode) {
    const pack=this.languageData.get(languageCode);
    return !pack ? languageCode : pack.name === pack.nativeName ? pack.name : pack.name+' ('+pack.nativeName+')';
  }
  getLanguageName(languageCode) { return this.languageData.get(languageCode)?.nativeName || languageCode; }
}
export const languageManager = new LanguageManager();
export function initializeLanguage(preferred) { return languageManager.init(preferred); }
