// Rychlá sonda do Wikidat: co vrací jednotlivé dotazy (jen pro vývoj, nespouští se v appce)
const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'mestomore-wordlist-builder/1.0 (local dev script)';

async function run(label, sparql) {
  const res = await fetch(`${ENDPOINT}?format=json&query=${encodeURIComponent(sparql)}`, {
    headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' },
  });
  if (!res.ok) {
    console.log(`${label}: HTTP ${res.status} ${await res.text()}`);
    return;
  }
  const data = await res.json();
  const rows = data.results.bindings.map((b) => b.itemLabel?.value ?? '');
  console.log(`${label}: ${rows.length} rows -> ${rows.slice(0, 12).join(' | ')}`);
}

await run(
  'municipality Q1597822',
  `SELECT ?itemLabel WHERE { ?item wdt:P31 wd:Q1597822. SERVICE wikibase:label { bd:serviceParam wikibase:language "cs". } } LIMIT 10`,
);
await run(
  'settlement in CZ',
  `SELECT ?itemLabel WHERE { ?item wdt:P31 wd:Q486972; wdt:P17 wd:Q213. SERVICE wikibase:label { bd:serviceParam wikibase:language "cs". } } LIMIT 10`,
);
await run(
  'city in CZ',
  `SELECT ?itemLabel WHERE { ?item wdt:P31 wd:Q515; wdt:P17 wd:Q213. SERVICE wikibase:label { bd:serviceParam wikibase:language "cs". } } LIMIT 10`,
);
await run(
  'given name',
  `SELECT ?itemLabel WHERE { ?item wdt:P31 wd:Q202444. SERVICE wikibase:label { bd:serviceParam wikibase:language "cs". } } LIMIT 5`,
);
await run(
  'singer',
  `SELECT ?itemLabel WHERE { ?item wdt:P106 wd:Q177220. SERVICE wikibase:label { bd:serviceParam wikibase:language "cs". } } LIMIT 5`,
);
