// Sestaví slovní zásobu pro appku z Wikidat (data jsou CC0).
// Spuštění: node scripts/build-words.mjs
// Výsledek: src/game/words.auto.ts + přehled scripts/out/words-report.txt
import { writeFileSync, mkdirSync } from 'node:fs';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'mestomore-wordlist-builder/1.0 (local dev script)';
const LETTERS = [
  'A', 'B', 'C', 'Č', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'R', 'Ř', 'S', 'Š', 'T', 'U', 'V', 'Z', 'Ž',
];
// Víc slov na písmeno = pestřejší a vždy náhodná nápověda (appka jich stejně ukáže jen MAX_SUGGESTIONS).
const MAX_PER_LETTER = 25;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sparql(query, attempt = 1) {
  try {
    const res = await fetch(`${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`, {
      headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' },
      signal: AbortSignal.timeout(120000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    return data.results.bindings;
  } catch (error) {
    // Wikidata občas vrátí 500/timeout u těžších dotazů – zkusíme to znovu.
    if (attempt >= 4) throw error;
    console.warn(`  dotaz selhal (${error.message.slice(0, 60)}), pokus ${attempt + 1}/4…`);
    await sleep(4000 * attempt);
    return sparql(query, attempt + 1);
  }
}

/** rows: [{ label, weight }] */
const SOURCES = {
  mesto: async () =>
    (
      await sparql(`SELECT ?label ?pop WHERE {
        ?item wdt:P31 wd:Q5153359 ; rdfs:label ?label . FILTER(LANG(?label) = 'cs')
        OPTIONAL { ?item wdt:P1082 ?pop }
      } ORDER BY DESC(?pop) LIMIT 2500`)
    ).map((r) => ({ label: r.label.value, weight: r.pop ? Number(r.pop.value) : 0 })),

  stat: async () =>
    (
      await sparql(`SELECT ?label WHERE {
        ?item wdt:P31 wd:Q3624078 ; rdfs:label ?label . FILTER(LANG(?label) = 'cs')
      } LIMIT 400`)
    ).map((r) => ({ label: r.label.value, weight: 1 })),

  povolani: async () =>
    (
      await sparql(`SELECT ?label ?sl WHERE {
        ?item wdt:P31 wd:Q28640 ; wikibase:sitelinks ?sl ; rdfs:label ?label .
        FILTER(LANG(?label) = 'cs') FILTER(?sl > 8)
      } ORDER BY DESC(?sl) LIMIT 800`)
    ).map((r) => ({ label: r.label.value, weight: Number(r.sl.value) })),

  film: async () => [
    ...(
      await sparql(`SELECT ?label ?sl WHERE {
        ?item wdt:P31 wd:Q11424 ; wikibase:sitelinks ?sl ; rdfs:label ?label .
        FILTER(LANG(?label) = 'cs') FILTER(?sl > 50)
      } ORDER BY DESC(?sl) LIMIT 600`)
    ).map((r) => ({ label: r.label.value, weight: Number(r.sl.value) })),
    ...(
      await sparql(`SELECT ?label ?sl WHERE {
        ?item wdt:P31 wd:Q5398426 ; wikibase:sitelinks ?sl ; rdfs:label ?label .
        FILTER(LANG(?label) = 'cs') FILTER(?sl > 40)
      } ORDER BY DESC(?sl) LIMIT 400`)
    ).map((r) => ({ label: r.label.value, weight: Number(r.sl.value) })),
  ],

  // řeka a hora jsou jedna kategorie – dohromady řeky (Q4022) i hory (Q8502)
  reka: async () => [
    ...(
      await sparql(`SELECT ?label ?sl WHERE {
        ?item wdt:P31 wd:Q4022 ; wikibase:sitelinks ?sl ; rdfs:label ?label .
        FILTER(LANG(?label) = 'cs') FILTER(?sl > 5)
      } ORDER BY DESC(?sl) LIMIT 900`)
    ).map((r) => ({ label: r.label.value, weight: Number(r.sl.value) })),
    ...(
      await sparql(`SELECT ?label ?sl WHERE {
        ?item wdt:P31 wd:Q8502 ; wikibase:sitelinks ?sl ; rdfs:label ?label .
        FILTER(LANG(?label) = 'cs') FILTER(?sl > 15)
      } ORDER BY DESC(?sl) LIMIT 1200`)
    ).map((r) => ({ label: r.label.value, weight: Number(r.sl.value) })),
  ],
};

/** Podřetězce, které u dané kategorie nechceme (historické útvary apod.) */
const BANNED = {
  stat: ['království', 'impérium', 'unie', 'Stát ', 'říše'],
  reka: ['Řeka '],
};

const DIACRITICS = {
  á: 'a', à: 'a', â: 'a', ä: 'a', č: 'c', ç: 'c', ď: 'd', é: 'e', è: 'e', ê: 'e', ë: 'e',
  ě: 'e', í: 'i', ì: 'i', î: 'i', ï: 'i', ł: 'l', ň: 'n', ñ: 'n', ó: 'o', ò: 'o', ô: 'o',
  ö: 'o', ř: 'r', š: 's', ß: 's', ť: 't', ú: 'u', ù: 'u', û: 'u', ü: 'u', ů: 'u', ý: 'y',
  ž: 'z',
};

function normKey(label) {
  return label
    .toLowerCase()
    .split('')
    .map((ch) => DIACRITICS[ch] ?? ch)
    .join('')
    .replace(/[^a-z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const WORD = /^[\p{Lu}][\p{Ll}\p{Lu}]*(?:[ -][\p{Ll}\p{Lu}][\p{Ll}\p{Lu}]*){0,2}$/u;

function candidate(label) {
  let text = label.trim().replace(/\s+/g, ' ');
  if (text.length < 2) return null;
  // české názvy povolání/jídel jsou malým písmem -> převedeme na velké
  text = text[0].toLocaleUpperCase('cs') + text.slice(1);
  if (text.length > 24) return null;
  if (/^Ch/.test(text)) return null; // spřežka Ch není v balíčku písmen
  if (!WORD.test(text)) return null;
  const first = text[0].normalize('NFC');
  if (!LETTERS.includes(first)) return null;
  return { text, letter: first };
}

async function main() {
  const result = {};
  const report = [];

  for (const [categoryId, run] of Object.entries(SOURCES)) {
    const rows = await run();
    const banned = BANNED[categoryId] ?? [];
    const byLetter = new Map();
    for (const row of rows) {
      if (banned.some((b) => (row.label ?? '').includes(b))) continue;
      const cand = candidate(row.label ?? '');
      if (!cand) continue;
      const list = byLetter.get(cand.letter) ?? [];
      list.push({ text: cand.text, weight: row.weight ?? 0 });
      byLetter.set(cand.letter, list);
    }

    const out = {};
    for (const letter of LETTERS) {
      const list = byLetter.get(letter);
      if (!list) continue;
      list.sort((a, b) => b.weight - a.weight);
      const words = [];
      const seen = new Set();
      for (const item of list) {
        const key = normKey(item.text);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        words.push(item.text);
        if (words.length >= MAX_PER_LETTER) break;
      }
      if (words.length) out[letter] = words;
    }
    result[categoryId] = out;
    const total = Object.values(out).reduce((n, w) => n + w.length, 0);
    report.push(`${categoryId}: ${total} slov / ${Object.keys(out).length} písmen`);
    for (const letter of LETTERS) {
      report.push(`  ${letter}: ${(out[letter] ?? ['—']).join(', ')}`);
    }
  }

  const lines = [
    '/**',
    ' * Automaticky sestavené seznamy slov z Wikidat (data CC0).',
    ' * Vygenerováno skriptem scripts/build-words.mjs – needitovat ručně.',
    ' * Ruční doplňky a opravy patří do words.curated.ts.',
    ' */',
    'export const AUTO_WORDS: Record<string, Partial<Record<string, string[]>>> = {',
  ];
  for (const [categoryId, letters] of Object.entries(result)) {
    lines.push(`  ${categoryId}: {`);
    for (const letter of LETTERS) {
      const words = letters[letter];
      if (!words) continue;
      const quoted = words.map((w) => `'${w.replace(/'/g, '’')}'`).join(', ');
      lines.push(`    ${letter}: [${quoted}],`);
    }
    lines.push('  },');
  }
  lines.push('};', '');

  mkdirSync('scripts/out', { recursive: true });
  writeFileSync('src/game/words.auto.ts', lines.join('\n'), 'utf8');
  writeFileSync('scripts/out/words-report.txt', report.join('\n'), 'utf8');
  console.log('src/game/words.auto.ts + scripts/out/words-report.txt');
}

await main();
