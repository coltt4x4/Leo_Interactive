import {languageManager as language} from './language.js';
import {storageManager as storage} from './storage.js';
import {MatchingGame, recordFlashcard, recordMatch} from './matching.js';
import {Pronunciation, availableLanguageVoices, resolveVoiceId} from './speech.js';

const MODES = [
  ['learn','learn','Learn the Alphabet'], ['find-letter','find','Find the Letter'],
  ['match-letters','match-letters','Match the Letters'], ['listen','listen','Listen and Choose'],
  ['alphabet-order','alphabet-order','Alphabet Order'], ['trace','trace','Trace the Letter'],
  ['match-picture','match-picture','Match the Picture'], ['achievements','achievements','My Achievements']
];
const routes = new Set(['home', 'language', 'settings', ...MODES.map(m => m[0])]);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action, className = 'btn btn-outline') {
  const b = element('button', text, className);
  b.type = 'button';
  b.addEventListener('click', action);
  return b;
}
function label(key, fallback) {
  const value = language.getUIStrings('en')[key];
  return typeof value === 'string' ? value : fallback;
}
function picture(letter, className = 'vocabulary-picture') {
  const img = element('img', undefined, className);
  img.src = './assets/illustrations/' + encodeURIComponent(letter.illustrationId) + '.webp';
  img.alt = ''; // the adjacent vocabulary word supplies the accessible name
  img.width = 256;
  img.height = 256;
  img.decoding = 'async';
  return img;
}
function learnerText(tag, text, className) {
  const node = element(tag,text,className);
  node.setAttribute('lang',language.getLocale());
  return node;
}
function letterPair(letter) {
  return letter.uppercase && letter.lowercase ? letter.uppercase + ' ' + letter.lowercase : letter.letterName;
}
export function applyPreferences() {
  const p = storage.getPreferences();
  document.documentElement.classList.toggle('high-contrast', p.highContrast);
  document.documentElement.classList.toggle('reduced-motion', p.reducedMotion);
}
export class Router {
  constructor(container, speech = new Pronunciation()) { this.container = container; this.currentRoute = null; this.speech = speech; }
  init() {
    window.addEventListener('hashchange', () => this.renderLocation(true));
    window.addEventListener('pagehide', () => this.speech.cancel());
    // Hash routing handles Back, Forward and direct links without pushing new history on render.
    this.renderLocation(false);
    return this;
  }
  navigateTo(route) {
    const next = routes.has(route) ? route : 'home';
    if (location.hash === '#' + next) this.renderLocation(true);
    else location.hash = next;
  }
  renderLocation(focus) {
    this.speech.cancel();
    const hash = location.hash.slice(1);
    const route = routes.has(hash) ? hash : 'home';
    if (hash !== route) history.replaceState(null, '', '#' + route);
    this.currentRoute = route;
    this.container.replaceChildren();
    if (route === 'home') this.loadHome();
    else if (route === 'language') this.loadLanguage();
    else if (route === 'settings') this.loadSettings();
    else if (route === 'learn') this.loadLearn();
    else if (route === 'match-picture') this.loadMatch();
    else if (route === 'achievements') this.loadAchievements();
    else this.loadUnavailable(route);
    if (focus) this.container.querySelector('h2')?.focus();
  }
  panel(title) {
    const card = element('section', undefined, 'card');
    const heading = element('h2', title);
    heading.tabIndex = -1;
    card.append(heading);
    this.container.append(card);
    return card;
  }
  back(card) { card.append(button('Back to Home', () => this.navigateTo('home'))); }
  loadHome() {
    const card = this.panel('Let’s learn our ABCs!');
    card.className = 'card home-card';
    const alphabet = language.getAlphabet();
    const progress = storage.getProgress(language.getCurrentLanguage());
    const viewed = alphabet.filter(letter => progress.lettersEncountered.includes(letter.id)).length;
    const practiced = alphabet.filter(letter => progress.lettersPracticed.includes(letter.id)).length;
    const hero = element('div', undefined, 'home-hero');
    const intro = element('div', undefined, 'hero-intro');
    intro.append(
      element('h3', 'Level 1 · Flashcards', 'level-heading'),
      element('p', 'Learn each letter with a picture and word.'),
      element('span', viewed + ' of ' + alphabet.length + ' cards explored', 'level-progress'),
      button('Start flashcards', () => this.navigateTo('learn'), 'btn btn-primary start-button')
    );
    const sample = alphabet[0];
    if (sample) {
      const preview = button('', () => this.navigateTo('learn'), 'hero-example');
      preview.setAttribute('aria-label', 'Explore ' + letterPair(sample) + ': ' + sample.exampleWord);
      preview.append(learnerText('strong', letterPair(sample), 'hero-letters'), picture(sample, 'hero-picture'), learnerText('span', sample.exampleWord, 'hero-word'));
      hero.append(intro, preview);
    } else hero.append(intro);
    const matchLevel = element('div', undefined, 'home-hero match-level');
    const matchIntro = element('div', undefined, 'hero-intro');
    matchIntro.append(
      element('h3', 'Level 2 · Match letters and pictures', 'level-heading'),
      element('p', 'Choose a letter and the object that starts with it.'),
      element('span', practiced + ' of ' + alphabet.length + ' letters matched', 'level-progress'),
      button('Start matching', () => this.navigateTo('match-picture'), 'btn btn-primary start-button')
    );
    const example = element('div', undefined, 'matching-preview');
    example.setAttribute('aria-hidden', 'true');
    if (alphabet.length >= 2) {
      const sampleLetters = element('div', undefined, 'preview-letters');
      sampleLetters.append(element('span',letterPair(alphabet[0])),element('span',letterPair(alphabet[1])));
      const samplePictures = element('div', undefined, 'preview-pictures');
      samplePictures.append(picture(alphabet[1]),picture(alphabet[0]));
      example.append(sampleLetters, samplePictures);
    }
    matchLevel.append(matchIntro, example);
    card.append(hero, matchLevel);
    const tools = element('div', undefined, 'home-tools');
    tools.append(
      button(label('achievements','My Achievements'), () => this.navigateTo('achievements'), 'btn btn-outline'),
      button(label('language','Language') + ': ' + language.getLanguageName(language.getCurrentLanguage()), () => this.navigateTo('language'), 'btn btn-outline'),
      button(label('settings','Settings'), () => this.navigateTo('settings'), 'btn btn-outline')
    );
    card.append(tools);
  }
  loadLearn() {
    const card = this.panel('Level 1 · Flashcards');
    card.className = 'card learn-card';
    card.append(element('p', language.getLanguageName(language.getCurrentLanguage()), 'muted'));
    const alphabet = language.getAlphabet();
    if (!alphabet.length) {
      card.append(element('p','No alphabet available.'));
      this.back(card);
      return;
    }
    const languageCode = language.getCurrentLanguage();
    let index = 0;
    const explored = element('p', undefined, 'level-progress');
    const study = element('section', undefined, 'study-card');
    study.setAttribute('aria-label', 'Letter of the alphabet');
    const content = element('div', undefined, 'study-content');
    const position = element('span', undefined, 'letter-position');
    position.setAttribute('aria-live','polite');
    const prev = button('← Previous', () => select(index - 1), 'btn btn-outline');
    const next = button('Next →', () => select(index + 1), 'btn btn-primary');
    const navigation = element('div', undefined, 'study-nav');
    navigation.append(prev, position, next);
    const audioControls = element('div', undefined, 'pronunciation-controls');
    const audioStatus = element('p', '', 'pronunciation-status');
    audioStatus.setAttribute('role','status');
    const speak = kind => this.speech.play(alphabet[index], kind, language.getLocale(), storage.getPreferences(),
      message => { audioStatus.textContent = message; });
    const hearLetter = button('🔊 Hear letter', () => speak('letter'));
    const hearWord = button('🔊 Hear word', () => speak('word'));
    audioControls.append(hearLetter, hearWord);
    study.append(content, audioControls, audioStatus, navigation);
    const letters = element('ul', undefined, 'alphabet-grid');
    const choices = [];
    for (const [i, letter] of alphabet.entries()) {
      const item = element('li', undefined, 'letter-card');
      const choice = button('', () => select(i, true), 'letter-choice');
      choice.setAttribute('aria-label', letterPair(letter) + ', ' + letter.exampleWord);
      const img = picture(letter);
      img.loading = 'lazy';
      choice.append(learnerText('strong', letterPair(letter), 'letter-pair'), img, learnerText('span', letter.exampleWord, 'vocabulary-word'));
      item.append(choice);
      letters.append(item);
      choices.push(choice);
    }
    const speech = this.speech;
    function select(i, moveFocus = false) {
      speech.cancel();
      audioStatus.textContent = '';
      index = Math.min(alphabet.length - 1, Math.max(0, i));
      const letter = alphabet[index];
      recordFlashcard(storage, languageCode, alphabet, letter.id);
      const p = storage.getProgress(languageCode);
      const count = alphabet.filter(item => p.lettersEncountered.includes(item.id)).length;
      explored.textContent = count === alphabet.length ? 'All ' + alphabet.length + ' flashcards explored! Try Level 2.' : count + ' of ' + alphabet.length + ' flashcards explored';
      const word = element('div', undefined, 'study-letter');
      word.append(learnerText('strong', letterPair(letter), 'study-pair'), learnerText('span', letter.exampleWord, 'study-word'));
      hearLetter.setAttribute('aria-label', 'Hear letter ' + letter.letterName);
      hearWord.setAttribute('aria-label', 'Hear word ' + letter.exampleWord);
      const large = picture(letter, 'study-picture');
      content.replaceChildren(word, large);
      position.textContent = letter.exampleWord + ' · ' + (index + 1) + ' / ' + alphabet.length;
      prev.disabled = index === 0;
      next.disabled = index === alphabet.length - 1;
      choices.forEach((choice,n) => choice.setAttribute('aria-pressed', String(n === index)));
      if (moveFocus) {
        study.tabIndex = -1;
        study.focus();
        if (typeof study.scrollIntoView === 'function') study.scrollIntoView({block:'nearest'});
      }
    }
    study.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); select(index - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); select(index + 1); }
    });
    select(0);
    const nextLevel = element('div', undefined, 'level-actions');
    nextLevel.append(button('Try Level 2: Match pictures', () => this.navigateTo('match-picture'), 'btn btn-primary'));
    card.append(explored, study, nextLevel, element('h3', 'Choose a letter'), letters);
    this.back(card);
  }
  loadMatch() {
    const card = this.panel('Level 2 · Match letters and pictures');
    card.className = 'card match-card';
    card.append(element('p', language.getLanguageName(language.getCurrentLanguage()), 'muted'));
    const alphabet = language.getAlphabet();
    const languageCode = language.getCurrentLanguage();
    if (alphabet.length < 2) {
      card.append(element('p','Not enough letters to play.'));
      this.back(card);
      return;
    }
    const size = [3,4,5][storage.getPreferences().difficulty - 1] || 3;
    const speech = this.speech;
    const locale = language.getLocale();
    let game = new MatchingGame(alphabet, size);
    card.append(element('p','Pick a letter and then its picture, or pick the picture first!'));
    const scoreboard = element('div', undefined, 'match-scoreboard');
    const roundText = element('strong',undefined,'match-round');
    const scoreText = element('span',undefined,'match-score');
    scoreboard.append(roundText,scoreText);
    const feedback = element('p', 'Choose a letter or a picture to start.', 'match-feedback');
    feedback.setAttribute('role','status');
    feedback.setAttribute('aria-live','polite');
    const board = element('div',undefined,'match-board');
    const actions = element('div',undefined,'level-actions');
    const advance = button('Next round →', advanceGame, 'btn btn-primary');
    advance.hidden = true;
    const replay = button('Play again', () => {
      speech.cancel();
      audioStatus.textContent = '';
      game = new MatchingGame(alphabet, size);
      feedback.textContent = 'Choose a letter or a picture to start.';
      feedback.setAttribute('data-result','neutral');
      renderRound(true);
    }, 'btn btn-outline');
    replay.hidden = true;
    actions.append(advance,replay,button('Review flashcards', () => this.navigateTo('learn')));
    const audioStatus = element('p', '', 'pronunciation-status');
    audioStatus.setAttribute('role','status');
    card.append(scoreboard,feedback,board,audioStatus,actions);
    this.back(card);
    let choices = [];
    function makeColumn(name, items, side) {
      const col = element('section',undefined,'match-column');
      const heading = element('h3',name);
      const list = element('div',undefined,'match-options');
      for (const letter of items) {
        const choice = button('', () => choose(side,letter.id), 'match-choice ' + (side === 'letter' ? 'match-letter' : 'match-picture'));
        choice.dataset.id = letter.id;
        choice.dataset.side = side;
        choice.setAttribute('aria-label', side === 'letter' ? 'Letter ' + letterPair(letter) : 'Picture ' + letter.exampleWord);
        choice.setAttribute('aria-pressed','false');
        const face = side === 'letter' ? learnerText('strong',letterPair(letter),'match-letter-face') : picture(letter,'match-image');
        const mark = element('span', '✓', 'match-check');
        mark.setAttribute('aria-hidden','true');
        mark.hidden = true;
        const word = learnerText('span',letter.exampleWord,'matched-word');
        word.hidden = true;
        choice.append(face, mark, word);
        list.append(choice);
        choices.push({choice,letter,side,mark,word});
      }
      col.append(heading,list);
      return col;
    }
    function renderRound(focus = false) {
      choices = [];
      board.replaceChildren(makeColumn('Letters',game.letters,'letter'),makeColumn('Pictures',game.pictures,'picture'));
      update();
      if (focus) choices[0]?.choice.focus();
    }
    function update() {
      roundText.textContent = 'Round ' + (game.roundIndex + 1) + ' of ' + game.groups.length;
      scoreText.textContent = game.totalMatched + ' / ' + alphabet.length + ' matched';
      for (const {choice,letter,side,mark,word} of choices) {
        const matched = game.matched.has(letter.id);
        const selected = game.selected?.id === letter.id && game.selected?.side === side;
        choice.disabled = matched;
        choice.setAttribute('aria-pressed',String(selected));
        choice.setAttribute('data-state',matched ? 'matched' : selected ? 'selected' : 'ready');
        choice.setAttribute('aria-label',(side === 'letter' ? 'Letter ' + letterPair(letter) : 'Picture ' + letter.exampleWord) + (matched ? ', matched' : ''));
        mark.hidden = !matched;
        word.hidden = !matched;
      }
      advance.hidden = !game.roundComplete || game.complete;
      replay.hidden = !game.complete;
    }
    function choose(side,id) {
      const result = game.choose(side,id);
      if (result.kind === 'ignored') return;
      feedback.setAttribute('data-result',result.kind === 'correct' ? 'correct' : result.kind === 'incorrect' ? 'retry' : 'neutral');
      if (result.kind === 'selected') {
        feedback.textContent = side === 'letter' ? 'Now choose the matching picture.' : 'Now choose the matching letter.';
      } else if (result.kind === 'cleared') {
        feedback.textContent = 'Choose a letter or a picture to start.';
      } else if (result.kind === 'incorrect') {
        feedback.textContent = 'Not quite. Try another pair!';
      } else {
        const letter = alphabet.find(item => item.id === id);
        const preferences = storage.getPreferences();
        if (preferences.speechEnabled) speech.play(letter, 'word', locale, preferences,
          message => { audioStatus.textContent = message; });
        const saved = recordMatch(storage, languageCode, alphabet, id);
        const suffix = saved ? '' : ' (Progress is temporary on this device.)';
        feedback.textContent = (result.complete ? 'Wonderful! You matched all ' + alphabet.length + ' letters!'
          : result.roundComplete ? 'Great work! All pairs in this round are matched.'
          : 'Great match! ' + (letter.uppercase || letter.letterName) + ' is for ' + letter.exampleWord + '!') + suffix;
      }
      update();
      if (result.kind === 'correct') {
        // Keep keyboard focus within the activity after matched choices become disabled.
        if (game.complete) replay.focus();
        else if (game.roundComplete) advance.focus();
        else choices.find(item => item.side === side && !game.matched.has(item.letter.id))?.choice.focus();
      }
    }
    function advanceGame() {
      speech.cancel();
      audioStatus.textContent = '';
      if (!game.nextRound()) return;
      feedback.textContent = 'Choose a letter or a picture to start.';
      feedback.setAttribute('data-result','neutral');
      renderRound(true);
    }
    renderRound();
  }
  loadAchievements() {
    const card = this.panel(label('achievements','My Achievements'));
    const alphabet = language.getAlphabet();
    const p = storage.getProgress(language.getCurrentLanguage());
    const entries = [
      ['Flashcard Explorer',p.lettersEncountered,'flashcard-explorer','Explore all flashcards.'],
      ['Matching Champion',p.lettersPracticed,'matching-champion','Match every letter to its picture.']
    ];
    const list = element('div',undefined,'achievement-list');
    for (const [title,ids,key,description] of entries) {
      const count = alphabet.filter(letter => ids.includes(letter.id)).length;
      const earned = alphabet.length > 0 && count === alphabet.length && p.achievements.includes(key);
      const item = element('section',undefined,'achievement-item');
      item.append(element('h3',title),element('p',description),element('strong',(earned ? '✓ Earned · ' : '') + count + ' / ' + alphabet.length));
      const meter = element('progress');
      meter.max = alphabet.length || 1; meter.value = count;
      meter.setAttribute('aria-label',title + ' progress');
      item.append(meter);
      list.append(item);
    }
    card.append(element('p','Your achievements are saved on this device.'),list);
    this.back(card);
  }
  languageSelect() {
    const select = element('select');
    select.id = 'language-select';
    for (const key of language.getSupportedLanguages()) {
      const option = element('option', language.getLanguageDisplayName(key));
      option.setAttribute('lang', language.getLocale(key));
      option.value = key;
      select.append(option);
    }
    select.value = language.getCurrentLanguage();
    return select;
  }
  field(card, title, input) {
    const wrapper = element('div', undefined, 'form-group');
    const caption = element('label', title);
    caption.htmlFor = input.id;
    wrapper.append(caption, input);
    card.append(wrapper);
  }
  status(card) {
    const node = element('p', storage.warning, 'status');
    node.setAttribute('role','status');
    card.append(node);
    return node;
  }
  save(patch, status) {
    if (patch.speechEnabled === false || Object.hasOwn(patch, 'language') || Object.hasOwn(patch, 'voice') || Object.hasOwn(patch, 'speechRate')) this.speech.cancel();
    const ok = storage.setPreferences(patch);
    applyPreferences();
    status.textContent = ok ? 'Preferences saved on this device.' : storage.warning || 'Changes are temporary.';
  }
  loadLanguage() {
    const card = this.panel('Select Language');
    const select = this.languageSelect();
    this.field(card, 'Available language', select);
    card.append(element('p', 'Choose a learning language. Menus remain in English; letters, words, pronunciation and achievements follow your selection.'));
    const status = this.status(card);
    select.addEventListener('change', () => {
      if (language.setLanguage(select.value)) this.save({language: select.value}, status);
    });
    this.back(card);
  }
  loadSettings() {
    const card = this.panel(label('settings','Settings'));
    const p = storage.getPreferences();
    const select = this.languageSelect();
    this.field(card, label('language','Language'), select);
    const difficulty = element('select');
    difficulty.id = 'difficulty-select';
    for (const [value,key,text] of [[1,'beginner','Beginner (ages 3–4)'],[2,'explorer','Explorer (ages 4–5)'],[3,'adventurer','Adventurer (ages 5–7)']]) {
      const option = element('option', label(key,text)); option.value = String(value); difficulty.append(option);
    }
    difficulty.value = String(p.difficulty);
    this.field(card, label('difficulty','Difficulty'), difficulty);
    card.append(element('p', 'Difficulty changes how many pairs are shown in the matching game (3, 4 or 5). Speech controls pronunciation in flashcards and correct matches. Music and sound effects are planned.', 'muted'));
    const controls = [
      ['speech-toggle','speechEnabled','speech','Speech'],
      ['sound-effects-toggle','soundEffectsEnabled','sound-effects','Sound effects'],
      ['music-toggle','musicEnabled','music','Music'],
      ['high-contrast-toggle','highContrast','high-contrast','High contrast'],
      ['reduced-motion-toggle','reducedMotion','reduced-motion','Reduced motion']
    ];
    const toggles = [];
    for (const [id,key,translation,text] of controls) {
      const input = element('input'); input.id = id; input.type = 'checkbox'; input.checked = p[key];
      const caption = element('label', label(translation,text), 'toggle');
      caption.prepend(input);
      card.append(caption);
      toggles.push([input,key]);
    }
    const rate = element('input');
    rate.id = 'speech-rate'; rate.type = 'number'; rate.min = '0.5'; rate.max = '1.2'; rate.step = '0.1'; rate.value = String(p.speechRate);
    this.field(card, 'Speech rate (0.5–1.2)', rate);
    const voiceSelect = element('select');
    voiceSelect.id = 'voice-select';
    const isEnglish = language.getCurrentLanguage() === 'en';
    const voices = availableLanguageVoices(language.getLocale(), language.getAlphabet());
    for (const {id,label} of voices) {
      const option = element('option', label);
      option.value = id;
      voiceSelect.append(option);
    }
    voiceSelect.value = isEnglish ? resolveVoiceId(p.voice) : voices[0].id;
    voiceSelect.disabled = voices.length === 1;
    this.field(card, 'Pronunciation voice', voiceSelect);
    const previewStatus = element('p', '', 'pronunciation-status');
    previewStatus.setAttribute('aria-live','polite');
    const preview = button('Hear voice preview', () => {
      const letter = language.getAlphabet()[0];
      if (letter) this.speech.play(letter, 'word', language.getLocale(), {...storage.getPreferences(),voice:voiceSelect.value},
        message => { previewStatus.textContent = message; });
    });
    card.append(preview, previewStatus);
    const status = this.status(card);
    voiceSelect.addEventListener('change', () => {
      if (isEnglish) this.save({voice:voiceSelect.value}, status);
      previewStatus.textContent = '';
    });
    select.addEventListener('change', () => {
      if (language.setLanguage(select.value)) {
        this.save({language: select.value}, status);
        this.renderLocation(true);
      }
    });
    difficulty.addEventListener('change', () => this.save({difficulty: Number(difficulty.value)}, status));
    for (const [input,key] of toggles) input.addEventListener('change', () => this.save({[key]:input.checked}, status));
    rate.addEventListener('change', () => {
      if (rate.value === '' || !rate.checkValidity()) { rate.value = String(storage.getPreferences().speechRate); status.textContent = 'Choose a valid speech rate.'; return; }
      this.save({speechRate: Number(rate.value)}, status);
    });
    const heading = element('h3','Device progress');
    card.append(heading, element('p','All preferences and progress stay on this device. No account is needed.'));
    const actions = element('div',undefined,'actions');
    actions.append(button('Export progress', () => {
      const url = URL.createObjectURL(new Blob([storage.exportProgress()], {type:'application/json'}));
      const a = element('a'); a.href = url; a.download = 'abc-learning-progress.json';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Download requested.';
    }));
    const file = element('input');
    file.type = 'file'; file.accept = '.json,application/json'; file.id = 'progress-import'; file.hidden = true;
    actions.append(button('Import progress', () => file.click()), file);
    file.addEventListener('change', async () => {
      const chosen = file.files?.[0]; file.value = '';
      if (!chosen) return;
      if (chosen.size > 1024 * 1024) { status.textContent = 'Backup is too large (maximum 1 MB).'; return; }
      if (!window.confirm('Replace this game’s saved preferences and progress with the selected backup?')) return;
      try {
        if (!storage.importProgress(await chosen.text())) { status.textContent = 'Invalid backup or unable to save. Existing progress was kept.'; return; }
        const preferred = storage.getPreferences().language;
        if (!language.setLanguage(preferred)) {
          language.setLanguage('en'); storage.setPreferences({language:'en'});
        }
        applyPreferences();
        this.renderLocation(true);
        this.container.querySelector('[role="status"]').textContent = 'Backup imported.';
      } catch { status.textContent = 'Could not read the backup.'; }
    });
    actions.append(button('Reset progress', () => {
      if (!window.confirm('Reset ABC learning progress and achievements? Preferences and other games will be kept.')) return;
      status.textContent = storage.resetProgress() ? 'ABC progress reset. Preferences kept.' : 'Unable to reset saved progress.';
    }));
    card.append(actions);
    this.back(card);
  }
  loadUnavailable(route) {
    const [,key,text] = MODES.find(mode => mode[0] === route);
    const card = this.panel(label(key,text));
    card.append(element('p','This activity is not available in the foundation preview.'));
    this.back(card);
  }
}
export let router;
export function initializeRouter() {
  if (!router) router = new Router(document.getElementById('app-container')).init();
  return router;
}
