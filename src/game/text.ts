const DIACRITICS: Record<string, string> = {
  á: 'a', à: 'a', â: 'a', ä: 'a', č: 'c', ç: 'c', ď: 'd', é: 'e', è: 'e',
  ê: 'e', ë: 'e', ě: 'e', í: 'i', ì: 'i', î: 'i', ï: 'i', ł: 'l', ň: 'n',
  ñ: 'n', ó: 'o', ò: 'o', ô: 'o', ö: 'o', ř: 'r', š: 's', ß: 's', ť: 't',
  ú: 'u', ù: 'u', û: 'u', ü: 'u', ů: 'u', ý: 'y', ÿ: 'y', ž: 'z',
};

/** "Kůň " -> "kun" (bez diakritiky, malá písmena, bez přebytečných mezer) */
export function normalizeWord(value: string): string {
  return value
    .toLowerCase()
    .split('')
    .map((ch) => DIACRITICS[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
