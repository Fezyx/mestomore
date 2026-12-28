import { SHARE_URL, makeQrMatrix } from '../share';

/** vzor rohového „oka“ QR kódu: 7×7 tmavý rám se světlým prstencem a 3×3 tmavým středem */
const FINDER = [
  '#######',
  '#.....#',
  '#.###.#',
  '#.###.#',
  '#.###.#',
  '#.....#',
  '#######',
];

describe('sdílecí QR kód', () => {
  it('odkaz míří na webovou verzi na GitHub Pages', () => {
    expect(SHARE_URL).toBe('https://fezyx.github.io/mestomore/');
  });

  it('matice je čtvercová a její velikost odpovídá QR verzi (17 + 4×verze)', () => {
    const qr = makeQrMatrix(SHARE_URL);
    expect(qr.size).toBeGreaterThanOrEqual(21);
    expect((qr.size - 17) % 4).toBe(0);
    expect(qr.rows).toHaveLength(qr.size);
    for (const row of qr.rows) expect(row).toHaveLength(qr.size);
  });

  it('v rozích má tři 7×7 „oči“', () => {
    const qr = makeQrMatrix(SHARE_URL);
    const corners: [number, number][] = [
      [0, 0],
      [qr.size - 7, 0],
      [0, qr.size - 7],
    ];
    for (const [ox, oy] of corners) {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          expect(qr.rows[oy + y][ox + x]).toBe(FINDER[y][x] === '#');
        }
      }
    }
  });

  it('obsahuje rozumné množství tmavých modulů (kód není prázdný ani celý tmavý)', () => {
    const qr = makeQrMatrix(SHARE_URL);
    const dark = qr.rows.flat().filter(Boolean).length;
    expect(dark).toBeGreaterThan(qr.size * qr.size * 0.3);
    expect(dark).toBeLessThan(qr.size * qr.size * 0.7);
  });
});
