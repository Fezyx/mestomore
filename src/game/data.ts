import { Category } from '../types';

/**
 * Písmena, která mají v češtině smysl pro začátek slova.
 * Vynechaná jsou písmena, na která česky nejde začít (Q, W, X, Y, Ď, Ť, Ň, Ó, Ú, Ů…).
 */
export const LETTERS = [
  'A', 'B', 'C', 'Č', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'R', 'Ř', 'S', 'Š', 'T', 'U', 'V', 'Z', 'Ž',
];

export const CATEGORY_CATALOG: Category[] = [
  { id: 'mesto', label: 'Město', emoji: '🏙️' },
  { id: 'jmeno', label: 'Jméno', emoji: '🧑' },
  { id: 'zvire', label: 'Zvíře', emoji: '🦁' },
  { id: 'vec', label: 'Věc', emoji: '📦' },
  { id: 'rostlina', label: 'Rostlina', emoji: '🌿' },
  { id: 'jidlo', label: 'Jídlo', emoji: '🍕' },
  { id: 'povolani', label: 'Povolání', emoji: '👷' },
  { id: 'stat', label: 'Stát', emoji: '🗺️' },
  { id: 'film', label: 'Film / seriál', emoji: '🎬' },
  { id: 'zpevak', label: 'Zpěvák / kapela', emoji: '🎤' },
];

export const DEFAULT_CATEGORY_IDS = ['mesto', 'jmeno', 'zvire', 'vec'];

export const ROUND_SECONDS_OPTIONS = [60, 90, 120];

export const ROUND_COUNT_OPTIONS = [1, 3, 5];
