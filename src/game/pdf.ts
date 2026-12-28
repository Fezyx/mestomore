import { SheetOptions } from '../types';
import { pickCategories } from './data';

export const GAME_TITLE = 'Město, jméno, zvíře, věc';

/** Ošetří text pro vložení do HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Výška řádku tabulky v mm – při menším počtu kol jsou řádky větší. */
export function rowHeightMm(rows: number): number {
  const safeRows = Math.max(1, rows);
  return Math.min(24, Math.max(10, Math.round(150 / safeRows)));
}

const STYLE = `
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: -apple-system, Roboto, "Segoe UI", Arial, sans-serif; color: #111; }
  .sheet { page-break-after: always; break-after: page; }
  .sheet:last-child { page-break-after: auto; break-after: auto; }
  h1 { font-size: 19pt; margin: 0 0 2mm; letter-spacing: 0.2pt; }
  .hint { font-size: 8.5pt; color: #444; margin: 0 0 3mm; line-height: 1.35; }
  .player { font-size: 11pt; margin: 0 0 4mm; font-weight: 700; }
  .line { display: inline-block; width: 70mm; border-bottom: 0.4mm solid #111; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 0.35mm solid #111; }
  th { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.2pt; padding: 2mm 1mm; background: #e9e9e9; }
  td.letter { text-align: center; }
  .footer { margin-top: 3mm; font-size: 8pt; color: #555; }
`;

/**
 * Styl a lišta jen pro otevření v prohlížeči (web) – na papíře se nic z toho netiskne.
 * Lišta nese tlačítko, které otevře tisk/uložení do PDF (window.print()).
 */
const BROWSER_STYLE = `
  @media screen {
    body { background: #e9e9ef; padding: 0 0 16px; }
    .sheet { width: 210mm; max-width: 100%; margin: 0 auto 16px; padding: 12mm; background: #fff; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18); }
    .sheet:last-child { margin-bottom: 0; }
  }
  .toolbar { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; padding: 10px 12px; margin-bottom: 16px; background: #1b1b1f; color: #fff; font-size: 13px; }
  .toolbar button { font: inherit; font-size: 15px; font-weight: 800; padding: 10px 18px; border: 0; border-radius: 999px; background: #ffd166; color: #1b1b1f; cursor: pointer; }
  @media print { .toolbar { display: none !important; } }
`;

/** Volby generování HTML – lišta s tlačítkem Tisk se hodí jen při otevření v prohlížeči. */
export type SheetsHtmlOptions = {
  /** přidá horní lištu s tlačítkem "Tisk / uložit do PDF" */
  toolbar?: boolean;
};

/** Horní lišta pro web – na papíře se skryje (@media print). */
function buildToolbar(sheets: number): string {
  return [
    '<div class="toolbar">',
    `<span>Papíry pro hru · ${sheets}× A4</span>`,
    '<button type="button" onclick="window.print()">🖨️ Tisk / uložit do PDF</button>',
    '</div>',
  ].join('');
}

function buildSheet(options: SheetOptions, rowHeight: number): string {
  const categories = pickCategories(options.categoryIds);
  const letterWidth = 10;
  const categoryWidth =
    (100 - (options.letterColumn ? letterWidth : 0)) / Math.max(1, categories.length);

  const headCells = [
    options.letterColumn ? `<th style="width:${letterWidth}%">Písmeno</th>` : '',
    ...categories.map(
      (category) =>
        `<th style="width:${categoryWidth.toFixed(2)}%">${escapeHtml(category.label)}</th>`,
    ),
  ].join('');

  const cellHeight = `height:${rowHeight}mm`;
  const bodyRows = Array.from({ length: Math.max(1, options.rows) }, () =>
    [
      '<tr>',
      options.letterColumn ? `<td class="letter" style="${cellHeight}"></td>` : '',
      ...categories.map(() => `<td style="${cellHeight}"></td>`),
      '</tr>',
    ].join(''),
  ).join('');

  return [
    '<section class="sheet">',
    `<h1>${GAME_TITLE}</h1>`,
    '<p class="hint">Slova musí začínat vylosovaným písmenem. Unikátní slovo = 10 b, stejné slovo u víc hráčů = 5 b, neplatné slovo = 0 b.</p>',
    options.playerLine ? '<p class="player">Hráč: <span class="line"></span></p>' : '',
    `<table><thead><tr>${headCells}</tr></thead><tbody>${bodyRows}</tbody></table>`,
    '<p class="footer">Písmeno losuj v appce · jeden řádek = jedno kolo hry.</p>',
    '</section>',
  ].join('\n');
}

/**
 * HTML dokument s papíry A4 (jeden papír na hráče), připravený pro tisk / PDF.
 * Každý papír má tabulku: řádky = kola, sloupce = vybrané kategorie.
 */
export function buildSheetsHtml(
  options: SheetOptions,
  htmlOptions: SheetsHtmlOptions = {},
): string {
  const sheets = Math.max(1, Math.round(options.sheets));
  const rowHeight = rowHeightMm(options.rows);
  const pages = Array.from({ length: sheets }, () => buildSheet(options, rowHeight)).join('\n');
  const toolbar = htmlOptions.toolbar ? buildToolbar(sheets) : '';

  return [
    '<!DOCTYPE html>',
    '<html lang="cs">',
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<title>${GAME_TITLE}</title>`,
    `<style>${STYLE}${htmlOptions.toolbar ? BROWSER_STYLE : ''}</style>`,
    '</head>',
    '<body>',
    toolbar,
    pages,
    '</body>',
    '</html>',
  ]
    .filter((line) => line !== '')
    .join('\n');
}
