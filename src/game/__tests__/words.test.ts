import { CATEGORY_CATALOG, LETTERS } from '../data';
import { normalizeWord } from '../text';
import { MAX_SUGGESTIONS, getWordSuggestions, lettersWithWords } from '../words';
import { AUTO_WORDS } from '../words.auto';
import { CURATED_WORDS } from '../words.curated';

describe('getWordSuggestions', () => {
  it('vrací nejvýš MAX_SUGGESTIONS slov', () => {
    expect(getWordSuggestions('mesto', 'P')).toHaveLength(MAX_SUGGESTIONS);
  });

  it('upřednostní ruční seznam před automatickým', () => {
    const words = getWordSuggestions('jmeno', 'A');
    expect(words[0]).toBe('Adam');
  });

  it('vrací prázdné pole pro neznámou kategorii', () => {
    expect(getWordSuggestions('neexistuje', 'A')).toEqual([]);
  });

  it('nedodá duplicity (bez ohledu na diakritiku)', () => {
    for (const category of CATEGORY_CATALOG) {
      for (const letter of LETTERS) {
        const words = getWordSuggestions(category.id, letter);
        const keys = words.map(normalizeWord);
        expect(new Set(keys).size).toBe(words.length);
      }
    }
  });

  it('každé slovo začíná daným písmenem', () => {
    for (const category of CATEGORY_CATALOG) {
      for (const letter of LETTERS) {
        for (const word of getWordSuggestions(category.id, letter)) {
          expect(word.startsWith(letter)).toBe(true);
          // spřežka "Ch" se do "C" nepočítá
          if (letter === 'C') expect(word.startsWith('Ch')).toBe(false);
        }
      }
    }
  });

  it('bez diakritiky odpovídá první písmeno normalizovanému písmenu', () => {
    for (const category of CATEGORY_CATALOG) {
      for (const letter of LETTERS) {
        for (const word of getWordSuggestions(category.id, letter)) {
          expect(normalizeWord(word).startsWith(normalizeWord(letter))).toBe(true);
        }
      }
    }
  });
});

describe('slovní zásoba', () => {
  it('každá kategorie má aspoň 20 písmen se slovy', () => {
    for (const category of CATEGORY_CATALOG) {
      expect(lettersWithWords(category.id).length).toBeGreaterThanOrEqual(20);
    }
  });

  it('každá kategorie má pro většinu písmen aspoň 5 slov', () => {
    for (const category of CATEGORY_CATALOG) {
      const covered = LETTERS.filter((letter) => getWordSuggestions(category.id, letter).length >= 5);
      // u států a jídel je pár písmen přirozeně chudých (C, O, Ř, Ž…)
      expect(covered.length).toBeGreaterThanOrEqual(14);
    }
  });

  it('klíče v datech jsou jen platná písmena z balíčku', () => {
    const allKeys = [...Object.keys(CURATED_WORDS), ...Object.keys(AUTO_WORDS)];
    for (const key of allKeys) {
      const maps = [CURATED_WORDS[key], AUTO_WORDS[key]];
      for (const map of maps) {
        for (const letter of Object.keys(map ?? {})) {
          expect(LETTERS).toContain(letter);
        }
      }
    }
  });
});
