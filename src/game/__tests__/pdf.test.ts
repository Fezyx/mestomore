import { SheetOptions } from '../../types';
import { buildSheetsHtml, escapeHtml, rowHeightMm } from '../pdf';

const BASE: SheetOptions = {
  categoryIds: ['mesto', 'jmeno', 'zvire', 'vec'],
  sheets: 2,
  rows: 5,
  letterColumn: true,
  playerLine: true,
};

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('escapeHtml', () => {
  it('ošetří znaky HTML', () => {
    expect(escapeHtml('<b>"Město" & víc</b>')).toBe('&lt;b&gt;&quot;Město&quot; &amp; víc&lt;/b&gt;');
  });
});

describe('rowHeightMm', () => {
  it('drží rozumné meze', () => {
    expect(rowHeightMm(1)).toBe(24);
    expect(rowHeightMm(5)).toBe(24);
    expect(rowHeightMm(8)).toBe(19);
    expect(rowHeightMm(100)).toBe(10);
    expect(rowHeightMm(0)).toBe(24);
  });
});

describe('buildSheetsHtml', () => {
  it('vygeneruje jeden papír na hráče', () => {
    const html = buildSheetsHtml(BASE);
    expect(count(html, '<section class="sheet">')).toBe(2);
    expect(count(html, '</html>')).toBe(1);
  });

  it('má hlavičky jen z vybraných kategorií', () => {
    const html = buildSheetsHtml({ ...BASE, categoryIds: ['mesto', 'jidlo'], sheets: 1 });
    expect(html).toContain('>Město</th>');
    expect(html).toContain('>Jídlo</th>');
    expect(html).not.toContain('>Zvíře</th>');
    expect(count(html, '<th ')).toBe(3); // písmeno + 2 kategorie
  });

  it('počet řádků odpovídá nastavení', () => {
    const html = buildSheetsHtml({ ...BASE, sheets: 1, rows: 3 });
    expect(count(html, '<tr>')).toBe(4); // hlavička + 3 řádky
  });

  it('sloupec pro písmeno a řádek na hráče lze vypnout', () => {
    const withoutLetter = buildSheetsHtml({ ...BASE, sheets: 1, letterColumn: false });
    expect(withoutLetter).not.toContain('>Písmeno</th>');
    expect(withoutLetter).not.toContain('class="letter"');

    const withoutPlayer = buildSheetsHtml({ ...BASE, sheets: 1, playerLine: false });
    expect(withoutPlayer).not.toContain('Hráč:');
  });

  it('obsahuje hlavičku hry a návod na body', () => {
    const html = buildSheetsHtml(BASE);
    expect(html).toContain('Město, jméno, zvíře, věc');
    expect(html).toContain('10 b');
    expect(html).toContain('@page');
    expect(html).toContain('A4');
  });

  it('bez volby toolbar neobsahuje lištu pro prohlížeč', () => {
    const html = buildSheetsHtml(BASE);
    expect(html).not.toContain('class="toolbar"');
    expect(html).not.toContain('window.print()');
    expect(html).not.toContain('@media screen');
  });

  it('s volbou toolbar přidá tlačítko Tisk, které se na papíře skryje', () => {
    const html = buildSheetsHtml(BASE, { toolbar: true });
    expect(count(html, 'class="toolbar"')).toBe(1);
    expect(html).toContain('window.print()');
    expect(html).toContain('Tisk / uložit do PDF');
    expect(html).toContain('@media print { .toolbar { display: none !important; } }');
    expect(html).toContain('@media screen');
    // lišta je jen jedna, archy zůstaly oba
    expect(count(html, '<section class="sheet">')).toBe(2);
    expect(html.indexOf('class="toolbar"')).toBeLessThan(html.indexOf('<section class="sheet">'));
  });
});
