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
  /** počet řádků na papíře = počet kol */
  rows: number;
  /** první sloupec pro zápis vylosovaného písmene */
  letterColumn: boolean;
  /** řádek "Hráč: ____" nad tabulkou */
  playerLine: boolean;
};

export type TabKey = 'papiry' | 'losovani' | 'vylosovana' | 'sdilet';
