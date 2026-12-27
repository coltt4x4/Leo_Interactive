import { setLang, getLang, applyStatic, onLangChange } from './core/i18n.js';
import { initA11y, applyPrefs } from './core/a11y.js';
import { setAudioPrefs } from './core/audio.js';
import { initRouter, register, go, reset } from './core/router.js';
import { storageAvailable } from './core/storage.js';
import { activeProfile } from './core/state.js';
import { selfTest } from './curriculum/registry.js';

import * as home from './screens/home.js';
import * as world from './screens/world.js';
import * as lesson from './screens/lesson.js';
import * as playScreen from './screens/play-screen.js';
import * as achievements from './screens/achievements.js';
import * as progress from './screens/progress.js';
import * as parent from './screens/parent.js';
import * as settings from './screens/settings.js';
import * as help from './screens/help.js';

function boot() {
  initA11y();
  register('home', home);
  register('world', world);
  register('lesson', lesson);
  register('play', playScreen);
  register('achievements', achievements);
  register('progress', progress);
  register('parent', parent);
  register('settings', settings);
  register('help', help);
  initRouter();

  const p = activeProfile();
  const prefs = p ? p.prefs : { lang: navigator.language?.slice(0, 5) || 'en', difficulty: 1, adaptive: true, sound: true, speech: false, volume: 0.6, rate: 1, contrast: false, motion: 'full', textScale: 1 };
  const supported = ['en','es','fr','de','pt','it','vi','zh-Hans','zh-Hant','ja','ko','ar','hi'];
  setLang(supported.includes(prefs.lang) ? prefs.lang : 'en');
  onLangChange(() => { applyStatic(); });
  applyPrefs(prefs);
  setAudioPrefs(prefs);

  if (!storageAvailable()) {
    const warn = document.createElement('div');
    warn.className = 'card';
    warn.style.cssText = 'border-color:#b58900;background:#fff3cd';
    warn.textContent = 'Local storage is unavailable — progress will not be saved in this browser session.';
    document.getElementById('main').before(warn);
  }

  const problems = selfTest();
  if (problems.length) console.warn('Curriculum registry issues:', problems);

  reset('home');
  registerServiceWorker();
}

function registerServiceWorker() {
  if (location.protocol === 'file:' || !('serviceWorker' in navigator)) return;
  const register = async () => {
    try {
      const reg = await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url));
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            console.info('New version is ready; close all game tabs to activate it.');
          }
        });
      });
      // iPhone Safari: re-check for updates whenever the app becomes visible again.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    } catch (e) { console.warn('SW registration failed', e); }
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

function start() {
  try { boot(); }
  catch (error) {
    console.error('Math Adventure startup failed:', error);
    const main = document.getElementById('main');
    if (main) {
      main.textContent = 'Math Adventure could not start. Please reload the game or report this error: ' + (error?.message || String(error));
      main.setAttribute('role', 'alert');
    }
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
