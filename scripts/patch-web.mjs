// Doplní do statického web exportu (dist/index.html) PWA meta tagy.
// Manifest a ikony se odkazují relativně, takže to funguje i pod /repo/ na GitHub Pages.
import fs from 'node:fs';
import path from 'node:path';

const file = path.join('dist', 'index.html');
if (!fs.existsSync(file)) {
  console.error('dist/index.html nenalezen – nejdřív spusť expo export --platform web');
  process.exit(1);
}

let html = fs.readFileSync(file, 'utf8');
if (!html.includes('rel="manifest"')) {
  const head = [
    '<meta name="theme-color" content="#6C4DF6" />',
    '<link rel="manifest" href="./manifest.webmanifest" />',
    '<link rel="apple-touch-icon" href="./icon-192.png" />',
  ].join('\n  ');
  html = html.replace('</head>', `  ${head}\n</head>`);
  fs.writeFileSync(file, html, 'utf8');
  console.log('patched', file);
} else {
  console.log('already patched', file);
}
