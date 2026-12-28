import { SHEETS_LIMITS } from '../data';
import { sanitizePersistedState } from '../storage';

// AsyncStorage se v testu nepoužívá, ale modul ho importuje – dáme mu minimální mock.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
    removeItem: jest.fn(() => Promise.resolve()),
    clear: jest.fn(() => Promise.resolve()),
  },
}));

describe('sanitizePersistedState', () => {
  it('zachová platný uložený stav', () => {
    const state = sanitizePersistedState({
      options: {
        categoryIds: ['mesto', 'jmeno', 'zvire', 'vec', 'rostlina', 'jidlo', 'povolani'],
        sheets: 3,
      },
      drawn: ['A', 'Č'],
      tab: 'papiry',
    });
    expect(state.options.categoryIds).toHaveLength(7);
    expect(state.options.sheets).toBe(3);
    expect(state.drawn).toEqual(['A', 'Č']);
    expect(state.tab).toBe('papiry');
  });

  it('vyřadí neznámé kategorie, ořízne počet papírů a opraví neplatné hodnoty', () => {
    const state = sanitizePersistedState({
      options: { categoryIds: ['mesto', 'neexistuje'], sheets: 99 },
      drawn: 'nejsou-pole',
      tab: 'blabla',
    });
    // jen "mesto" je známé → je jich málo → doplní se výchozí sedmička
    expect(state.options.categoryIds).toHaveLength(7);
    expect(state.options.sheets).toBe(SHEETS_LIMITS.max);
    expect(state.drawn).toEqual([]);
    expect(state.tab).toBe('losovani');
  });

  it('snese i úplně prázdný vstup', () => {
    const state = sanitizePersistedState(null);
    expect(state.options.categoryIds).toHaveLength(7);
    expect(state.options.sheets).toBeGreaterThanOrEqual(SHEETS_LIMITS.min);
    expect(state.drawn).toEqual([]);
    expect(state.tab).toBe('losovani');
  });
});
