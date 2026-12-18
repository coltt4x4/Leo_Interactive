import { initializeRouter, applyPreferences } from './router.js';
import { initializeLanguage } from './language.js';
import { initializeStorage } from './storage.js';

async function start() {
  const root = document.getElementById('app-container');
  document.getElementById('skip-link').addEventListener('click', event => {
    event.preventDefault();
    document.getElementById('main-content').focus();
  });
  try {
    const storage = initializeStorage();
    const language = await initializeLanguage(storage.getPreferences().language);
    if (language.getCurrentLanguage() !== storage.getPreferences().language) {
      storage.setPreferences({language:language.getCurrentLanguage()});
    }
    applyPreferences();
    initializeRouter();
    const notice = document.getElementById('storage-notice');
    notice.textContent = storage.warning;
    notice.hidden = !storage.warning;
  } catch (error) {
    console.error('ABC initialization failed:', error);
    const heading = document.createElement('h2'); heading.textContent = 'Unable to load the alphabet';
    const message = document.createElement('p'); message.textContent = 'Open this game through its local web server or hosted website, then reload.';
    const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'btn btn-primary';
    retry.textContent = 'Reload'; retry.onclick = () => location.reload();
    root.replaceChildren(heading, message, retry);
    return;
  } finally { root.removeAttribute('aria-busy'); }
  const offline = document.getElementById('offline-notice');
  if ('serviceWorker' in navigator && window.isSecureContext) {
    try {
      await navigator.serviceWorker.register('./sw.js', {scope:'./'});
      await navigator.serviceWorker.ready;
      offline.textContent = 'Offline files ready on this device.';
    } catch (error) {
      console.warn('Offline setup failed:', error);
      offline.textContent = 'Offline access unavailable in this browser.';
    }
  } else offline.textContent = 'Offline access requires HTTPS or localhost.';
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
else start();
