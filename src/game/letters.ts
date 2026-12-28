import { LETTERS } from './data';

/** Písmena, která ještě nebyla vylosována (v pořadí abecedy). */
export function remainingLetters(drawn: readonly string[]): string[] {
  const used = new Set(drawn);
  return LETTERS.filter((letter) => !used.has(letter));
}

/**
 * Vylosuje náhodné písmeno ze zbývajících (vylosovaná se už neopakují).
 * Vrací null, když už žádné písmeno nezbývá.
 */
export function drawNextLetter(
  drawn: readonly string[],
  random: () => number = Math.random,
): string | null {
  const pool = remainingLetters(drawn);
  if (pool.length === 0) return null;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
}

/** Kolik písmen už je vylosovaných a kolik ještě zbývá. */
export function drawProgress(drawn: readonly string[]): { drawn: number; remaining: number } {
  const remaining = remainingLetters(drawn).length;
  return { drawn: LETTERS.length - remaining, remaining };
}
