// Matching game rules independent of the browser or persistence.
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export class MatchingGame {
  constructor(alphabet, pairsPerRound = 3, random = Math.random) {
    if (!Array.isArray(alphabet) || alphabet.length < 2 ||
        new Set(alphabet.map(letter => letter.id)).size !== alphabet.length) {
      throw new Error('Matching requires at least two unique letters.');
    }
    const size = Math.min(5, Math.max(2, Number.isInteger(pairsPerRound) ? pairsPerRound : 3));
    this.alphabet = [...alphabet];
    this.random = random;
    this.groups = [];
    // Avoid a one-pair final round when there are enough letters for two.
    for (let offset = 0; offset < alphabet.length;) {
      const remaining = alphabet.length - offset;
      const count = remaining === size + 1 && size > 2 ? size - 1
        : Math.min(size, remaining);
      this.groups.push(alphabet.slice(offset, offset + count));
      offset += count;
    }
    this.roundIndex = 0;
    this.totalMatched = 0;
    this.openRound();
  }
  openRound() {
    this.letters = [...this.groups[this.roundIndex]];
    this.pictures = shuffle(this.letters, this.random);
    // Guarantees that picture order is not identical to the letter column.
    if (this.pictures.length > 1 && this.pictures.every((letter, i) => letter.id === this.letters[i].id)) {
      this.pictures.push(this.pictures.shift());
    }
    this.matched = new Set();
    this.selected = null;
  }
  get roundComplete() { return this.matched.size === this.letters.length; }
  get complete() { return this.totalMatched === this.alphabet.length; }
  choose(side, id) {
    if (!['letter', 'picture'].includes(side) || !this.letters.some(letter => letter.id === id) ||
        this.matched.has(id) || this.roundComplete) return {kind: 'ignored'};
    if (!this.selected || this.selected.side === side) {
      if (this.selected?.id === id && this.selected.side === side) {
        this.selected = null;
        return {kind: 'cleared'};
      }
      this.selected = {side, id};
      return {kind: 'selected', side, id};
    }
    const prior = this.selected;
    this.selected = null;
    if (prior.id !== id) return {kind: 'incorrect', letterId: side === 'letter' ? id : prior.id, pictureId: side === 'picture' ? id : prior.id};
    this.matched.add(id);
    this.totalMatched++;
    return {kind: 'correct', id, roundComplete: this.roundComplete, complete: this.complete};
  }
  nextRound() {
    if (!this.roundComplete || this.complete || this.roundIndex >= this.groups.length - 1) return false;
    this.roundIndex++;
    this.openRound();
    return true;
  }
}

function addUnique(array, id) {
  return array.includes(id) ? array : [...array, id];
}

// Progress is language-specific; completing flashcards records exploration, not mastery.
export function recordFlashcard(storage, languageCode, alphabet, id) {
  if (!alphabet.some(letter => letter.id === id)) return false;
  const p = storage.getProgress(languageCode);
  if (p.lettersEncountered.includes(id)) return true;
  p.lettersEncountered = addUnique(p.lettersEncountered, id);
  if (alphabet.every(letter => p.lettersEncountered.includes(letter.id))) {
    p.completedActivities = addUnique(p.completedActivities, 'flashcards');
    p.achievements = addUnique(p.achievements, 'flashcard-explorer');
  }
  return storage.setProgress(languageCode, p);
}

export function recordMatch(storage, languageCode, alphabet, id) {
  if (!alphabet.some(letter => letter.id === id)) return false;
  const p = storage.getProgress(languageCode);
  p.lettersPracticed = addUnique(p.lettersPracticed, id);
  p.correctAnswers[id] = Math.min(Number.MAX_SAFE_INTEGER, (p.correctAnswers[id] || 0) + 1);
  if (alphabet.every(letter => p.lettersPracticed.includes(letter.id))) {
    p.completedActivities = addUnique(p.completedActivities, 'letter-picture-match');
    p.achievements = addUnique(p.achievements, 'matching-champion');
  }
  return storage.setProgress(languageCode, p);
}
