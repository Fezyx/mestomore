import { SheetOptions } from '../../types';
import {
  ROW_HEIGHT_MM,
  ROWS_PER_PAGE,
  SIDES_PER_PLAYER,
  buildSheetsHtml,
  escapeHtml,
} from '../pdf';

const BASE: SheetOptions = {
  categoryIds: ['mesto', 'jmeno', 'zvire', 'vec', 'rostlina', 'jidlo', 'povolani'],
  sheets: 2,
};

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('escapeHtml', () => {
  it('ošetří znaky HTML', () => {
    expect(escapeHtml('<b>"Město" & víc</b>')).toBe('&lt;b&gt;&quot;Město&quot; &amp; víc&lt;/b&gt;');
  });
});

describe('konstanty papíru', () => {
  it('řádky vyplní stránku a tisk je oboustranný (2 strany na hráče)', () => {
    expect(ROWS_PER_PAGE).toBeGreaterThanOrEqual(12);
    expect(ROW_HEIGHT_MM).toBeGreaterThanOrEqual(10);
    expect(SIDES_PER_PLAYER).toBe(2);
  });
});

describe('buildSheetsHtml', () => {
  it('A4 je na šířku', () => {
    expect(buildSheetsHtml(BASE)).toContain('A4 landscape');
  });

  it('vygeneruje 2 strany na každého hráče (oboustranný tisk)', () => {
    const html = buildSheetsHtml(BASE);
    expect(count(html, '<section class="sheet">')).toBe(BASE.sheets * SIDES_PER_PLAYER);
    expect(count(html, '</html>')).toBe(1);
  });

  it('hlavičky jsou jen z vybraných kategorií + body', () => {
    const html = buildSheetsHtml({ ...BASE, categoryIds: ['mesto', 'jidlo'], sheets: 1 });
    // sheets: 1 = oboustranný tisk, takže každá hlavička je na 2 stranách
    expect(count(html, '>Město</th>')).toBe(SIDES_PER_PLAYER);
    expect(count(html, '>Jídlo</th>')).toBe(SIDES_PER_PLAYER);
    expect(html).not.toContain('>Zvíře</th>');
    expect(count(html, '>Body</th>')).toBe(SIDES_PER_PLAYER);
  });

  it('dlouhé názvy kategorií se zalomí a sloupce zůstanou v šířce stránky', () => {
    const html = buildSheetsHtml({
      ...BASE,
      categoryIds: ['mesto', 'jmeno', 'zvire', 'vec', 'rostlina', 'jidlo', 'povolani', 'stat', 'film'],
      sheets: 1,
    });
    // 9 kategorií + 1 sloupec na body; oboustranný tisk = 2 strany na hráče
    expect(count(html, '<th style="width:')).toBe(SIDES_PER_PLAYER * 10);
    expect(html).toContain('table-layout: fixed');
    expect(html).toContain('overflow-wrap: break-word');
  });

  it('nemá sloupec pro písmeno ani řádek na jméno hráče', () => {
    const html = buildSheetsHtml({ ...BASE, sheets: 1 });
    expect(html).not.toContain('>Písmeno</th>');
    expect(html).not.toContain('class="letter"');
    expect(html).not.toContain('Hráč:');
    expect(html).not.toContain('class="player"');
  });

  it('úzký sloupec na body je v každém řádku', () => {
    const html = buildSheetsHtml({ ...BASE, sheets: 1 });
    expect(count(html, 'class="points"')).toBe(SIDES_PER_PLAYER * ROWS_PER_PAGE);
  });

  it('řádky vyplní celou stránku', () => {
    const html = buildSheetsHtml({ ...BASE, sheets: 1 });
    // na stránku: hlavička + ROWS_PER_PAGE řádků; 2 strany na hráče
    expect(count(html, '<tr>')).toBe(SIDES_PER_PLAYER * (1 + ROWS_PER_PAGE));
  });

  it('obsahuje hlavičku hry, návod na body a označení stran', () => {
    const html = buildSheetsHtml(BASE);
    expect(html).toContain('Město, jméno, zvíře, věc');
    expect(html).toContain('10 b');
    expect(html).toContain('strana 1/2');
    expect(html).toContain('strana 2/2');
    expect(html).toContain('@page');
  });

  it('bez volby toolbar neobsahuje lištu pro prohlížeč', () => {
    const html = buildSheetsHtml(BASE);
    expect(html).not.toContain('class="toolbar"');
    expect(html).not.toContain('window.print()');
  });

  it('s volbou toolbar přidá tlačítko Tisk, které se na papíře skryje', () => {
    const html = buildSheetsHtml(BASE, { toolbar: true });
    expect(count(html, 'class="toolbar"')).toBe(1);
    expect(html).toContain('window.print()');
    expect(html).toContain('Tisk / uložit do PDF');
    expect(html).toContain('@media print { .toolbar { display: none !important; } }');
  });
});
