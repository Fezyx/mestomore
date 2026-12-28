import { AnswerMap, CategoryResult, Player } from '../types';
import { LETTERS } from './data';

export const POINTS_UNIQUE = 10;
export const POINTS_SHARED = 5;

const DIACRITICS: Record<string, string> = {
  á: 'a', à: 'a', â: 'a', ä: 'a', č: 'c', ç: 'c', ď: 'd', é: 'e', è: 'e',
  ê: 'e', ë: 'e', ě: 'e', í: 'i', ì: 'i', î: 'i', ï: 'i', ł: 'l', ň: 'n',
  ñ: 'n', ó: 'o', ò: 'o', ô: 'o', ö: 'o', ř: 'r', š: 's', ß: 's', ť: 't',
  ú: 'u', ù: 'u', û: 'u', ü: 'u', ů: 'u', ý: 'y', ÿ: 'y', ž: 'z',
};

export function newId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;
}

/** "Kůň " -> "kun" (bez diakritiky, malá písmena, bez přebytečných mezer) */
export function normalizeWord(value: string): string {
  return value
    .toLowerCase()
    .split('')
    .map((ch) => DIACRITICS[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function answerKey(playerId: string, categoryId: string): string {
  return `${playerId}:${categoryId}`;
}

/** Vylosuje `count` různých písmen (zamíchá balíček a odebere shora). */
export function pickLetters(count: number, random: () => number = Math.random): string[] {
  const pool = [...LETTERS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked: string[] = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(pool[i % pool.length]);
  }
  return picked;
}

export function createEmptyAnswers(players: Player[]): AnswerMap {
  const answers: AnswerMap = {};
  for (const player of players) {
    answers[player.id] = {};
  }
  return answers;
}

/**
 * Vyhodnotí jednu kategorii pro všechny hráče.
 * - prázdná odpověď -> 0 b
 * - ručně označená jako neplatná -> 0 b
 * - stejné slovo jako někdo jiný -> 5 b
 * - unikátní slovo -> 10 b
 */
export function evaluateCategory(
  players: Player[],
  categoryId: string,
  answers: AnswerMap,
  invalidKeys: Record<string, boolean>,
): CategoryResult[] {
  const items = players.map((player) => {
    const text = (answers[player.id]?.[categoryId] ?? '').trim();
    return { player, text, normalized: normalizeWord(text) };
  });

  const occurrences = new Map<string, number>();
  for (const item of items) {
    if (!item.normalized) continue;
    if (invalidKeys[answerKey(item.player.id, categoryId)]) continue;
    occurrences.set(item.normalized, (occurrences.get(item.normalized) ?? 0) + 1);
  }

  return items.map((item) => {
    const base = { playerId: item.player.id, playerName: item.player.name, text: item.text };
    if (!item.normalized) {
      return { ...base, status: 'empty' as const, points: 0 };
    }
    if (invalidKeys[answerKey(item.player.id, categoryId)]) {
      return { ...base, status: 'invalid' as const, points: 0 };
    }
    const shared = (occurrences.get(item.normalized) ?? 1) > 1;
    return {
      ...base,
      status: shared ? ('shared' as const) : ('unique' as const),
      points: shared ? POINTS_SHARED : POINTS_UNIQUE,
    };
  });
}

export function computeRoundScores(
  players: Player[],
  categoryIds: string[],
  answers: AnswerMap,
  invalidKeys: Record<string, boolean>,
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const player of players) {
    totals[player.id] = 0;
  }
  for (const categoryId of categoryIds) {
    for (const result of evaluateCategory(players, categoryId, answers, invalidKeys)) {
      totals[result.playerId] += result.points;
    }
  }
  return totals;
}
