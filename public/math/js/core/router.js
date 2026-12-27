import { clear, el } from './dom.js';
import { announce } from './a11y.js';
import { applyStatic } from './i18n.js';
import { activeProfile } from './state.js';
import { stopSpeech } from './audio.js';

const routes = new Map();
const stack = [];
let main;

export function register(name, mod) { routes.set(name, mod); }

export function go(name, params = {}, { replace = false, title } = {}) {
  const mod = routes.get(name);
  if (!mod) { console.warn('Unknown screen', name); return; }
  if (!replace) stack.push({ name, params });
  else if (stack.length) stack[stack.length - 1] = { name, params };
  else stack.push({name,params});
  render(name, params, title);
}

export function back() {
  stack.pop();
  const prev = stack[stack.length - 1];
  if (prev) render(prev.name, prev.params);
  else render('home', {});
}

export function reset(name = 'home', params = {}) { stack.length = 0; go(name, params, { replace: true }); }

function render(name, params, titleOverride) {
  stopSpeech();
  const mod = routes.get(name);
  clear(main);
  const host = el('div', { class: 'screen', id: 'screen-' + name });
  main.append(host);
  try { mod.render(host, params); }
  catch (err) {
    console.error(err);
    host.append(el('div', { class: 'card' },
      el('h2', {}, 'Something went wrong'),
      el('p', {}, String(err && err.message || err))));
  }
  const btnBack = document.getElementById('btn-back');
  btnBack.hidden = stack.length <= 1;
  document.getElementById('app-title').textContent = titleOverride || (typeof mod.title==='function'?mod.title():mod.title) || 'Leo Interactive — Math Adventure';
  document.querySelectorAll('.app-nav a').forEach(a =>
    a.setAttribute('aria-current', a.dataset.nav === (name === 'world' || name === 'play' ? params.mode : name) ? 'page' : 'false'));
  applyStatic();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  announce(typeof mod.title==='function'?mod.title():mod.title || '');
}

export function initRouter() {
  main = document.getElementById('main');
  document.getElementById('btn-back').addEventListener('click', back);
  document.getElementById('btn-home').addEventListener('click', () => reset('home'));
  document.querySelectorAll('.app-nav a').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); const name=a.dataset.nav; if(["practice","adventure","review"].includes(name)) {go(name==="review"?"play":"world",{mode:name,world:activeProfile()?.world||"k"});} else reset(name); });
  });
  window.addEventListener('popstate', () => { if (stack.length > 1) back(); });
}
