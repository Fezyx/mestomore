export type Category = {
  id: string;
  label: string;
  emoji: string;
};

/** Nastavení tisku papírů A4 */
export type SheetOptions = {
  /** id vybraných kategorií (sloupce tabulky) */
  categoryIds: string[];
  /** počet papírů = počet hráčů */
  sheets: number;
};

export type TabKey = 'papiry' | 'losovani' | 'vylosovana' | 'sdilet';
