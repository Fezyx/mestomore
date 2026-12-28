import AsyncStorage from '@react-native-async-storage/async-storage';
import { SheetOptions, TabKey } from '../types';
import {
  CATEGORY_CATALOG,
  DEFAULT_SHEET_OPTIONS,
  MAX_CATEGORIES,
  MIN_CATEGORIES,
  SHEETS_LIMITS,
} from './data';

const STORAGE_KEY = 'mestomore/state';

/** Co si appka pamatuje mezi spuštěními (přes zavření / obnovení stránky). */
export type PersistedState = {
  options: SheetOptions;
  drawn: string[];
  tab: TabKey;
};

function isTabKey(value: unknown): value is TabKey {
  return value === 'losovani' || value === 'vylosovana' || value === 'papiry' || value === 'sdilet';
}

/** Očistí načtená data, aby se do stavu nedostalo něco neplatného (např. po změně verzí). */
function sanitizeOptions(value: unknown): SheetOptions {
  const v = value as Partial<SheetOptions> | null | undefined;
  const known = new Set(CATEGORY_CATALOG.map((category) => category.id));
  const categoryIds = Array.isArray(v?.categoryIds)
    ? v.categoryIds.filter((id): id is string => known.has(id))
    : DEFAULT_SHEET_OPTIONS.categoryIds;
  const sheets =
    typeof v?.sheets === 'number' && Number.isFinite(v.sheets)
      ? Math.round(v.sheets)
      : DEFAULT_SHEET_OPTIONS.sheets;

  return {
    categoryIds:
      categoryIds.length >= MIN_CATEGORIES
        ? categoryIds.slice(0, MAX_CATEGORIES)
        : DEFAULT_SHEET_OPTIONS.categoryIds,
    sheets: Math.min(Math.max(sheets, SHEETS_LIMITS.min), SHEETS_LIMITS.max),
  };
}

function sanitizeDrawn(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((letter): letter is string => typeof letter === 'string') : [];
}

/** Z libovolných načtených dat vrátí bezpečný stav (vyřadí neplatné hodnoty). */
export function sanitizePersistedState(raw: unknown): PersistedState {
  const parsed = raw as Partial<PersistedState> | null | undefined;
  return {
    options: sanitizeOptions(parsed?.options),
    drawn: sanitizeDrawn(parsed?.drawn),
    tab: isTabKey(parsed?.tab) ? parsed.tab : 'losovani',
  };
}

/** Načte uložený stav; vrátí null, když nic uložené není nebo data nejdou přečíst. */
export async function loadPersistedState(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizePersistedState(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/** Uloží stav do zařízení; chyby tiše ignoruje, aby persistence nikdy neshodila hru. */
export async function savePersistedState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignorujeme – persistence je best-effort
  }
}
