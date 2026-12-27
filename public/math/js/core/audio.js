import { speechLang } from './i18n.js';

let ctx = null, prefs = { sound: true, speech: false, volume: 0.6, rate: 1 };

export function setAudioPrefs(p) { prefs = { ...prefs, ...p }; }

function ac() {
  if (!prefs.sound) return null;
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return null; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', delay = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = c.currentTime + delay;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, prefs.volume * 0.25), t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}

export const sfx = {
  correct() { tone(660, 0.12); tone(880, 0.16, 'sine', 0.1); },
  gentle() { tone(392, 0.18, 'triangle'); },          // never harsh: no penalty sound
  tap() { tone(520, 0.05, 'square'); },
  badge() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'sine', i * 0.11)); }
};

export function speak(text) {
  if (!prefs.speech || !text || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = speechLang(); u.rate = Math.min(2, Math.max(0.5, prefs.rate)); u.volume = prefs.volume;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

export function stopSpeech() { try { window.speechSynthesis?.cancel(); } catch (_) {} }
