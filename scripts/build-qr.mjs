// Vygeneruje sdílecí QR kód na webovou verzi appky: public/qr.svg a public/qr.png.
// QR míří na stejnou adresu jako SHARE_URL v src/game/share.ts – když se adresa změní, uprav ji na obou místech.
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { toQR } from 'toqr';

const SHARE_URL = 'https://fezyx.github.io/mestomore/';

/** velikost jednoho modulu v PNG (px) – 16 px dá ~600px obrázek, použitelný i do tisku */
const PNG_MODULE = 16;
/** tichý okraj kolem QR v modulech (standard QR chce aspoň 4) */
const QUIET = 4;
const DARK = '#1C1738';
const LIGHT = '#FFFFFF';

const flat = toQR(SHARE_URL);
const size = Math.round(Math.sqrt(flat.length));
const dark = (x, y) => flat[y * size + x] === 1;
const total = size + QUIET * 2;

// ---------- SVG ----------
const modules = [];
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    if (dark(x, y)) modules.push(`M${x + QUIET} ${y + QUIET}h1v1h-1z`);
  }
}
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * PNG_MODULE}" height="${total * PNG_MODULE}" shape-rendering="crispEdges">`,
  `  <rect width="${total}" height="${total}" fill="${LIGHT}"/>`,
  `  <path d="${modules.join('')}" fill="${DARK}"/>`,
  `</svg>`,
  '',
].join('\n');

// ---------- PNG (8bit stupně šedi, bez dalších závislostí) ----------
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let k = 0; k < 8; k++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function makePng() {
  const px = total * PNG_MODULE;
  // každý řádek začíná bajtem filtru (0 = bez filtru) a má px bajtů barvy
  const raw = Buffer.alloc((px + 1) * px);
  for (let y = 0; y < px; y++) {
    const start = y * (px + 1);
    raw[start] = 0;
    const moduleY = Math.floor(y / PNG_MODULE) - QUIET;
    for (let x = 0; x < px; x++) {
      const moduleX = Math.floor(x / PNG_MODULE) - QUIET;
      const isDark =
        moduleX >= 0 && moduleY >= 0 && moduleX < size && moduleY < size && dark(moduleX, moduleY);
      raw[start + 1 + x] = isDark ? 0 : 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px, 0);
  ihdr.writeUInt32BE(px, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // color type: stupně šedi
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = 'public';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'qr.svg'), svg, 'utf8');
fs.writeFileSync(path.join(outDir, 'qr.png'), makePng());
console.log(`QR kód (${size}×${size} modulů) → public/qr.svg, public/qr.png (${SHARE_URL})`);
