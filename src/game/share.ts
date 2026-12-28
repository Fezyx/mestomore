import { toQR } from 'toqr';

/**
 * Adresa webové verze (GitHub Pages) – na tuhle adresu míří sdílecí QR kód i tlačítko Sdílet.
 * Kdybys repo přejmenoval, změň ji tady a taky v scripts/build-qr.mjs.
 */
export const SHARE_URL = 'https://fezyx.github.io/mestomore/';

/** QR kód jako mřížka modulů: true = tmavý modul, false = světlý. */
export type QrMatrix = {
  /** počet modulů na stranu (bez tichého okraje) */
  size: number;
  /** řádky shora dolů */
  rows: boolean[][];
};

/** Z textu udělá QR matici – verzi i úroveň korekce zvolí toqr podle délky textu. */
export function makeQrMatrix(text: string): QrMatrix {
  const flat = toQR(text);
  const size = Math.round(Math.sqrt(flat.length));
  const rows: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) {
      row.push(flat[y * size + x] === 1);
    }
    rows.push(row);
  }
  return { size, rows };
}
