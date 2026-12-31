import { normalizeWord } from './text';
import { AUTO_WORDS } from './words.auto';
import { CURATED_WORDS, CZECH_WORDS } from './words.curated';

/** Maximální počet slov, která u písmene a kategorie nabízíme. */
export const MAX_SUGGESTIONS = 15;

type Sources = { preferred: string[]; other: string[] };

/** Keš celého poolu (česká přednost + ostatní ruční + automatická slova) pro kategorii:písmeno. */
const cache = new Map<string, Sources>();

function buildSources(categoryId: string, letter: string): Sources {
  const preferred: string[] = [];
  const other: string[] = [];
  const seen = new Set<string>();
  for (const [target, list] of [
    [preferred, CZECH_WORDS[categoryId]?.[letter]],
    [other, CURATED_WORDS[categoryId]?.[letter]],
    [other, AUTO_WORDS[categoryId]?.[letter]],
  ] as const) {
    for (const word of list ?? []) {
      const normalized = normalizeWord(word);
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      target.push(word);
    }
  }
  return { preferred, other };
}

function getSources(categoryId: string, letter: string): Sources {
  const key = `${categoryId}:${letter}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const sources = buildSources(categoryId, letter);
  cache.set(key, sources);
  return sources;
}

/** Fisher–Yates: vrátí nové promíchané pole, původní seznam nemění. */
function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Nápověda slov pro písmeno a kategorii (max. MAX_SUGGESTIONS).
 * Pokaždé vrací jiný (náhodný) výběr, aby se nápověda neopakovala pořád stejně.
 * České názvy (CZECH_WORDS) mají přednost – vždy se vejdou mezi první; zbylá místa
 * doplní ostatní ruční slova (words.curated.ts) a automatická data z Wikidat.
 * Duplicity se poznají podle normalizeWord (bez diakritiky a velikosti písmen).
 */
export function getWordSuggestions(
  categoryId: string,
  letter: string,
  random: () => number = Math.random,
): string[] {
  const { preferred, other } = getSources(categoryId, letter);
  return [...shuffled(preferred, random), ...shuffled(other, random)].slice(0, MAX_SUGGESTIONS);
}

/** Klíče písmen, ke kterým v dané kategorii nějaká slova máme (v pořadí abecedy). */
export function lettersWithWords(categoryId: string): string[] {
  const czech = Object.keys(CZECH_WORDS[categoryId] ?? {});
  const curated = Object.keys(CURATED_WORDS[categoryId] ?? {});
  const auto = Object.keys(AUTO_WORDS[categoryId] ?? {});
  return Array.from(new Set([...czech, ...curated, ...auto]));
}
