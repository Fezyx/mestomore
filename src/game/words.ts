import { normalizeWord } from './text';
import { AUTO_WORDS } from './words.auto';
import { CURATED_WORDS } from './words.curated';

/** Maximální počet slov, která u písmene a kategorie nabízíme. */
export const MAX_SUGGESTIONS = 10;

const cache = new Map<string, string[]>();

/**
 * Nápověda slov pro písmeno a kategorii (max. MAX_SUGGESTIONS).
 * Ruční seznamy (words.curated.ts) mají přednost, automatická data z Wikidat je doplní.
 * Duplicity se poznají podle normalizeWord (bez diakritiky a velikosti písmen).
 */
export function getWordSuggestions(categoryId: string, letter: string): string[] {
  const key = `${categoryId}:${letter}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const sources = [CURATED_WORDS[categoryId]?.[letter], AUTO_WORDS[categoryId]?.[letter]];
  const words: string[] = [];
  const seen = new Set<string>();
  for (const list of sources) {
    for (const word of list ?? []) {
      const normalized = normalizeWord(word);
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      words.push(word);
      if (words.length >= MAX_SUGGESTIONS) break;
    }
    if (words.length >= MAX_SUGGESTIONS) break;
  }

  cache.set(key, words);
  return words;
}

/** Klíče písmen, ke kterým v dané kategorii nějaká slova máme (v pořadí abecedy). */
export function lettersWithWords(categoryId: string): string[] {
  const curated = Object.keys(CURATED_WORDS[categoryId] ?? {});
  const auto = Object.keys(AUTO_WORDS[categoryId] ?? {});
  return Array.from(new Set([...curated, ...auto]));
}
