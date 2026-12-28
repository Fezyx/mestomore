import { Category, SheetOptions } from '../types';

/**
 * Písmena, která mají v češtině smysl pro začátek slova.
 * Vynechaná jsou písmena, na která česky nejde začít (Q, W, X, Y, Ď, Ť, Ň, Ó, Ú, Ů…).
 * Spřežka "Ch" samostatné písmeno v balíčku nemá, slova na Ch proto do losování nepatří.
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
  { id: 'osobnost', label: 'Známá osobnost', emoji: '⭐' },
  { id: 'reka', label: 'Řeka / hora', emoji: '🏞️' },
  { id: 'vlese', label: 'V lese najdeš', emoji: '🌲' },
  { id: 'slovo8', label: 'Slovo na 8 písmen', emoji: '🔤' },
  { id: 'znacka', label: 'Značka', emoji: '🏷️' },
  { id: 'pohadka', label: 'Filmová / pohádková postava', emoji: '🧚' },
  { id: 'rozbije', label: 'Co se rozbije nejčastěji', emoji: '💥' },
  { id: 'postel', label: 'Co bys nechtěl najít v posteli', emoji: '🛏️' },
  { id: 'vlastnost', label: 'Povahová vlastnost', emoji: '🧠' },
  { id: 'nastroj', label: 'Nástroj / náčiní', emoji: '🔧' },
  { id: 'hluk', label: 'Co dělá hluk', emoji: '🔊' },
];

/** Klasická hra má 7 kategorií – papír vyžaduje aspoň 7. */
export const MIN_CATEGORIES = 7;

/** Horní limit – víc kategorií by se na A4 na šířku už nevešlo čitelně. */
export const MAX_CATEGORIES = 9;

export const DEFAULT_CATEGORY_IDS = [
  'mesto',
  'jmeno',
  'zvire',
  'vec',
  'rostlina',
  'jidlo',
  'povolani',
];

/** Meze pro nastavení papírů A4 */
export const SHEETS_LIMITS = { min: 1, max: 12 };

export const DEFAULT_SHEET_OPTIONS: SheetOptions = {
  categoryIds: DEFAULT_CATEGORY_IDS,
  sheets: 2,
};

/** Kategorie podle id, ve stejném pořadí jako v katalogu. */
export function pickCategories(categoryIds: readonly string[]): Category[] {
  return CATEGORY_CATALOG.filter((category) => categoryIds.includes(category.id));
}

/** Počet kategorií, které vybere "Náhodný výběr" (tolik, kolik je v klasické hře). */
export const RANDOM_CATEGORY_COUNT = DEFAULT_CATEGORY_IDS.length;

/** Náhodný výběr kategorií bez opakování (vrací id, stejně jako je ukládají papíry). */
export function randomCategoryIds(
  count: number = RANDOM_CATEGORY_COUNT,
  random: () => number = Math.random,
): string[] {
  const pool = CATEGORY_CATALOG.map((category) => category.id);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.max(0, Math.min(count, pool.length)));
}
