import {
  CATEGORY_CATALOG,
  DEFAULT_CATEGORY_IDS,
  LETTERS,
  MAX_CATEGORIES,
  MIN_CATEGORIES,
  RANDOM_CATEGORY_COUNT,
  pickCategories,
  randomCategoryIds,
} from '../data';

describe('LETTERS', () => {
  it('neobsahuje písmena, na která se česky nezačíná', () => {
    for (const letter of ['Q', 'W', 'X', 'Y', 'Ď', 'Ť', 'Ň', 'Ó', 'Ú', 'Ů']) {
      expect(LETTERS).not.toContain(letter);
    }
  });

  it('neobsahuje spřežku Ch ani duplicity', () => {
    expect(LETTERS).not.toContain('Ch');
    expect(new Set(LETTERS).size).toBe(LETTERS.length);
  });

  it('obsahuje česká písmena včetně Č, Ř, Š, Ž', () => {
    for (const letter of ['A', 'Č', 'Ř', 'Š', 'Ž']) {
      expect(LETTERS).toContain(letter);
    }
  });
});

describe('pickCategories', () => {
  it('vrací kategorie v pořadí katalogu', () => {
    const picked = pickCategories(['zpevak', 'mesto', 'neexistuje']);
    expect(picked.map((category) => category.id)).toEqual(['mesto', 'zpevak']);
  });

  it('neznámá id ignoruje', () => {
    expect(pickCategories([])).toEqual([]);
  });
});

describe('randomCategoryIds', () => {
  it('vybere zadaný počet navzájem různých kategorií z katalogu', () => {
    const ids = randomCategoryIds();
    expect(ids).toHaveLength(RANDOM_CATEGORY_COUNT);
    expect(new Set(ids).size).toBe(ids.length);
    const known = CATEGORY_CATALOG.map((category) => category.id);
    for (const id of ids) expect(known).toContain(id);
  });

  it('náhodný výběr odpovídá klasické sedmičce kategorií', () => {
    expect(RANDOM_CATEGORY_COUNT).toBe(MIN_CATEGORIES);
    expect(randomCategoryIds().length).toBe(RANDOM_CATEGORY_COUNT);
  });

  it('víc kategorií, než je v katalogu, vrátí celý katalog', () => {
    const ids = randomCategoryIds(999, () => 0.5);
    expect(ids).toHaveLength(CATEGORY_CATALOG.length);
  });

  it('nula kategorií vrátí prázdné pole', () => {
    expect(randomCategoryIds(0, () => 0.5)).toEqual([]);
  });
});

describe('katalog kategorií', () => {
  it('defaultně nejsou vybrané žádné kategorie (hráč si je vybere sám)', () => {
    expect(MIN_CATEGORIES).toBe(7);
    expect(DEFAULT_CATEGORY_IDS).toHaveLength(0);
  });

  it('obsahuje rozšířené kategorie a řeka je spojená s horou', () => {
    const ids = CATEGORY_CATALOG.map((category) => category.id);
    for (const id of ['osobnost', 'reka', 'film', 'povolani']) {
      expect(ids).toContain(id);
    }
    // řeka a hora jsou jedna kategorie
    expect(ids).not.toContain('hora');
  });

  it('obsahuje nové kategorie (les, 8 písmen, značka, pohádka…)', () => {
    const ids = CATEGORY_CATALOG.map((category) => category.id);
    for (const id of [
      'vlese',
      'slovo8',
      'znacka',
      'pohadka',
      'rozbije',
      'postel',
      'vlastnost',
      'nastroj',
      'hluk',
    ]) {
      expect(ids).toContain(id);
    }
  });

  it('id kategorií jsou unikátní', () => {
    const ids = CATEGORY_CATALOG.map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('má dost kategorií na výběr sedmi a víc', () => {
    expect(CATEGORY_CATALOG.length).toBeGreaterThanOrEqual(MIN_CATEGORIES);
  });

  it('omezuje výběr na 7–9 kategorií (papír se ještě vejde čitelně)', () => {
    expect(MIN_CATEGORIES).toBe(7);
    expect(MAX_CATEGORIES).toBe(9);
    expect(CATEGORY_CATALOG.length).toBeGreaterThanOrEqual(MAX_CATEGORIES);
  });
});
