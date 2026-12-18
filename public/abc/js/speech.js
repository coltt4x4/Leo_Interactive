import {ENGLISH_AUDIO} from './en-pronunciation.js';
import {PIPER_AUDIO} from './piper-recordings.js';
import {MULTILINGUAL_AUDIO} from './multilingual-recordings.js';
const LANGUAGE_VOICES = {
  es: {id:'carlfm',label:'CarlFM (Spanish, Spain)'},
  fr: {id:'siwis',label:'SIWIS (French)'},
  de: {id:'thorsten',label:'Thorsten (German)'}
};
const languageCode = locale => (locale || '').toLowerCase().replaceAll('_','-').split('-')[0];
const completeBank = (bank, ids) => !!bank && ids.length > 0 && ids.every(id =>
  ['letter','word'].every(kind => typeof bank[id]?.[kind] === 'string' && bank[id][kind].length > 0));

export function availableLanguageVoices(locale, alphabet, recordings = MULTILINGUAL_AUDIO) {
  const code = languageCode(locale);
  if (code === 'en') return availableVoices();
  const voice = LANGUAGE_VOICES[code];
  if (voice && completeBank(recordings[code]?.[voice.id], alphabet.map(letter=>letter.id))) return [voice];
  return [{id:'device',label:'On-device voice (if installed)'}];
}

const PIPER_VOICES = [
  {id:'ljspeech', label:'LJ Speech (female)'},
  {id:'kristin', label:'Kristin (female)'},
  {id:'norman', label:'Norman (male)'}
];
const BASIC_VOICE = {id:'basic', label:'Basic (synthetic)'};

export function availableVoices(recordings = PIPER_AUDIO) {
  const voices = PIPER_VOICES.filter(({id}) =>
    Object.hasOwn(recordings,id) && Object.keys(ENGLISH_AUDIO).every(letter =>
      ['letter','word'].every(kind => typeof recordings[id]?.[letter]?.[kind] === 'string'
        && recordings[id][letter][kind].length > 0)));
  return [...voices, BASIC_VOICE];
}
export function resolveVoiceId(preference, recordings = PIPER_AUDIO) {
  const voices = availableVoices(recordings);
  return voices.some(voice => voice.id === preference) ? preference : voices[0].id;
}


// Play packaged English recordings through browser media audio, like other
// web audio. Use a local matching-language voice for packs without recordings.
export function localVoice(synth, locale) {
  if (!locale || typeof synth?.getVoices !== 'function') return null;
  try {
    const target = locale.toLowerCase().replaceAll('_','-');
    const base = target.split('-')[0];
    const voices = synth.getVoices().filter(v =>
      v.localService === true && typeof v.lang === 'string' &&
      v.lang.toLowerCase().replaceAll('_','-').split('-')[0] === base);
    return voices.find(v => v.lang.toLowerCase().replaceAll('_','-') === target && v.default)
      || voices.find(v => v.lang.toLowerCase().replaceAll('_','-') === target)
      || voices.find(v => v.default) || voices[0] || null;
  } catch { return null; }
}

export class Pronunciation {
  constructor({
    synth = globalThis.speechSynthesis,
    Utterance = globalThis.SpeechSynthesisUtterance,
    Audio = globalThis.Audio,
    recordings = PIPER_AUDIO,
    multilingualRecordings = MULTILINGUAL_AUDIO
  } = {}) {
    this.synth = synth;
    this.Utterance = Utterance;
    this.Audio = Audio;
    this.recordings = recordings;
    this.multilingualRecordings = multilingualRecordings;
    this.generation = 0;
    this.activeAudio = null;
    this.activeUtterance = null;
    this.timer = null;
    this.nativeFailed = new Set();
  }
  cancel() {
    this.generation++;
    clearTimeout(this.timer);
    this.timer = null;
    if (this.activeUtterance) {
      this.activeUtterance = null;
      try { this.synth.cancel(); } catch { /* speech is optional */ }
    }
    if (this.activeAudio) {
      const audio = this.activeAudio; this.activeAudio = null;
      try { audio.pause(); audio.currentTime = 0; } catch { /* already stopped */ }
    }
  }
  play(letter, kind, locale, preferences, notify = () => {}) {
    this.cancel();
    const generation = this.generation;
    const current = () => generation === this.generation;
    const report = message => { if (current()) notify(message); };
    if (!preferences.speechEnabled) {
      report('Speech is turned off. Enable it in Settings.');
      return false;
    }
    if (!['letter', 'word'].includes(kind)) return false;
    const code = languageCode(locale);
    // Native English speech must receive a single uppercase letter, not a
    // phonetic spelling that some engines interpret as an acronym (e.g. eff).
    const text = kind === 'letter'
      ? (code === 'en' ? letter.uppercase : (letter.spokenName || letter.letterName))
      : letter.exampleWord;
    if (!text) return false;
    const rate = Math.max(.5, Math.min(1.2, Number(preferences.speechRate) || .8));
    let bank;
    if (code === 'en') {
      const voiceId = resolveVoiceId(preferences.voice, this.recordings);
      bank = voiceId === BASIC_VOICE.id ? ENGLISH_AUDIO : this.recordings[voiceId];
    } else if (Object.hasOwn(LANGUAGE_VOICES,code)) {
      bank = this.multilingualRecordings[code]?.[LANGUAGE_VOICES[code].id];
    }
    const clip = bank && Object.hasOwn(bank, letter.id) && bank[letter.id][kind];
    const playRecording = () => {
      if (!current()) return false;
      if (!clip || !this.Audio) {
        report('Pronunciation is unavailable on this device.');
        return false;
      }
      try {
        const audio = new this.Audio('data:audio/mpeg;base64,' + clip);
        this.activeAudio = audio;
        audio.volume = 1;
        audio.muted = false;
        audio.playbackRate = rate;
        if ('preservesPitch' in audio) audio.preservesPitch = true;
        audio.onended = () => { if (current()) { this.activeAudio = null; report(''); } };
        audio.onerror = () => report('Unable to play pronunciation. Check your browser audio and try again.');
        report('Starting pronunciation…');
        Promise.resolve(audio.play()).then(() => {
          if (current() && this.activeAudio === audio) report('Playing pronunciation…');
        }).catch(() => {
          if (current() && this.activeAudio === audio) report('Unable to play pronunciation. Tap again to retry.');
        });
        return true;
      } catch {
        report('Unable to play pronunciation. Check your browser audio and try again.');
        return false;
      }
    };
    // Browser playback follows the browser's audio output. System speech engines
    // can have a different output route or report success without audible audio.
    if (clip && this.Audio) return playRecording();
    const voice = this.nativeFailed.has(code) ? null : localVoice(this.synth, locale);
    if (voice && this.Utterance && typeof this.synth?.speak === 'function') {
      let failed = false;
      const fail = () => {
        if (!current() || failed) return;
        failed = true;
        this.nativeFailed.add(code);
        clearTimeout(this.timer); this.timer = null;
        this.activeUtterance = null;
        try { this.synth.cancel(); } catch { /* fall back to the bundled clip */ }
        playRecording();
      };
      try {
        const utterance = new this.Utterance(text);
        this.activeUtterance = utterance;
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = rate;
        utterance.onstart = () => {
          if (!current() || failed) return;
          clearTimeout(this.timer); this.timer = null;
          report('Playing pronunciation…');
        };
        utterance.onend = () => {
          if (!current() || failed) return;
          clearTimeout(this.timer); this.timer = null;
          this.activeUtterance = null;
          report('');
        };
        utterance.onerror = fail;
        report('Playing pronunciation…');
        // Some browser voices never start despite being listed as available.
        this.timer = setTimeout(fail, 2000);
        this.synth.speak(utterance);
        return true;
      } catch { fail(); return true; }
    }
    return playRecording();
  }
}
