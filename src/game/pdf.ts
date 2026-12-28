import { SheetOptions } from '../types';
import { pickCategories } from './data';

export const GAME_TITLE = 'Město, jméno, zvíře, věc';

/** Počet řádků (kol) na stránku – vyplní celou výšku A4 na šířku. */
export const ROWS_PER_PAGE = 13;
/** Výška jednoho řádku tabulky v mm. */
export const ROW_HEIGHT_MM = 13;
/** Počet stran na hráče (přední + zadní = oboustranný tisk). */
export const SIDES_PER_PLAYER = 2;

/** Šířka úzkých sloupců (písmeno, body) v % šířky tabulky. */
const LETTER_COL_PCT = 4;
const POINTS_COL_PCT = 5;

/** Ošetří text pro vložení do HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STYLE = `
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: -apple-system, Roboto, "Segoe UI", Arial, sans-serif; color: #111; }
  .sheet { page-break-after: always; break-after: page; }
  .sheet:last-child { page-break-after: auto; break-after: auto; }
  h1 { font-size: 16pt; margin: 0 0 2mm; letter-spacing: 0.2pt; }
  .hint { font-size: 8pt; color: #444; margin: 0 0 2.5mm; line-height: 1.3; }
  .player { font-size: 10pt; margin: 0 0 2.5mm; font-weight: 700; }
  .line { display: inline-block; width: 60mm; border-bottom: 0.35mm solid #111; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 0.35mm solid #111; }
  th { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1pt; padding: 1.5mm 0.5mm; background: #e9e9e9; }
  td.letter, td.points { text-align: center; }
  td.points { background: #f4f2ec; }
  .footer { margin-top: 2mm; font-size: 7pt; color: #555; display: flex; justify-content: space-between; }
`;

/**
 * Styl a lišta jen pro otevření v prohlížeči (web) – na papíře se nic z toho netiskne.
 * Lišta nese tlačítko, které otevře tisk/uložení do PDF (window.print()).
 */
const BROWSER_STYLE = `
  @media screen {
    body { background: #e9e9ef; padding: 0 0 16px; }
    .sheet { width: 297mm; max-width: 100%; margin: 0 auto 16px; padding: 10mm; background: #fff; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18); }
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
    `<span>Papíry pro hru · ${sheets} hráčů × ${SIDES_PER_PLAYER} strany</span>`,
    '<button type="button" onclick="window.print()">🖨️ Tisk / uložit do PDF</button>',
    '</div>',
  ].join('');
}

function buildSheet(options: SheetOptions, side: number): string {
  const categories = pickCategories(options.categoryIds);
  const fixedPct = (options.letterColumn ? LETTER_COL_PCT : 0) + POINTS_COL_PCT;
  const categoryPct = (100 - fixedPct) / Math.max(1, categories.length);

  const headCells = [
    options.letterColumn ? `<th style="width:${LETTER_COL_PCT}%">Písmeno</th>` : '',
    ...categories.map(
      (category) => `<th style="width:${categoryPct.toFixed(2)}%">${escapeHtml(category.label)}</th>`,
    ),
    `<th style="width:${POINTS_COL_PCT}%">Body</th>`,
  ].join('');

  const cells = [
    options.letterColumn ? `<td class="letter" style="height:${ROW_HEIGHT_MM}mm"></td>` : '',
    ...categories.map(() => `<td style="height:${ROW_HEIGHT_MM}mm"></td>`),
    `<td class="points" style="height:${ROW_HEIGHT_MM}mm"></td>`,
  ].join('');

  const rows = Array.from({ length: ROWS_PER_PAGE }, () => `<tr>${cells}</tr>`).join('');

  return [
    '<section class="sheet">',
    `<h1>${GAME_TITLE}</h1>`,
    '<p class="hint">Slova musí začínat vylosovaným písmenem. Unikátní slovo = 10 b, stejné slovo u víc hráčů = 5 b, neplatné = 0 b.</p>',
    options.playerLine ? '<p class="player">Hráč: <span class="line"></span></p>' : '',
    `<table><thead><tr>${headCells}</tr></thead><tbody>${rows}</tbody></table>`,
    `<p class="footer"><span>strana ${side}/${SIDES_PER_PLAYER}</span><span>jeden řádek = jedno kolo · Body = body za kolo</span></p>`,
    '</section>',
  ].join('\n');
}

/**
 * HTML dokument s papíry A4 na šířku (oboustranný tisk = 2 strany na hráče).
 * Řádky vyplní celou stránku, sloupce odpovídají počtu vybraných kategorií,
 * napravo je úzký sloupec na body.
 */
export function buildSheetsHtml(
  options: SheetOptions,
  htmlOptions: SheetsHtmlOptions = {},
): string {
  const sheets = Math.max(1, Math.round(options.sheets));
  const pages: string[] = [];
  for (let player = 0; player < sheets; player++) {
    for (let side = 1; side <= SIDES_PER_PLAYER; side++) {
      pages.push(buildSheet(options, side));
    }
  }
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
    pages.join('\n'),
    '</body>',
    '</html>',
  ]
    .filter((line) => line !== '')
    .join('\n');
}
