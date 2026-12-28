# Město, jméno, zvíře, věc 🏙️🧑🦁📦 – generátor papírů a losovačka

Pomocník pro hraní klasické papírové hry na živo:

- **Papíry** – vygeneruje A4 archy k vytištění (nebo do PDF / ke sdílení), pro každého hráče jeden.
- **Losování** – osudí s písmeny, žádné písmeno se nevylosuje dvakrát.
- **Vylosovaná** – přehled vylosovaných písmen a ke každému až 10 slov jako nápověda pro každou kategorii.

Postavené v **Expo (React Native) + TypeScript**, běží na Androidu i iOS (Expo Go).

## Jak to spustit v telefonu

1. V telefonu si nainstaluj **Expo Go** ([Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) / [App Store](https://apps.apple.com/app/expo-go/id982107779)).
2. V tomto adresáři spusť:

   ```bash
   npm start
   ```

3. V terminálu se objeví QR kód – naskenuj ho Expo Go (Android) nebo foťákem (iOS) a aplikace se otevře.
   Telefon a počítač musí být na stejné Wi-Fi.

## Jak se to používá

### 1. Papíry
- Vyber počet hráčů, počet řádků (kol) na papíře a volitelně i sloupec „Písmeno“ nebo řádek „Hráč:“.
- Vyber kategorie – buď ručně, nebo nech zaškrtnout **Náhodný výběr** (vybere se 5 kategorií).
- Tlačítkem **Vygenerovat PDF** vznikne A4 dokument (jeden arch na hráče), který rovnou pošleš do tisku, uložíš nebo nasdílíš.

### 2. Losování
- Tlačítko **Losovat** roztočí osudí a vylosuje písmeno.
- Vylosovaná písmena se z osudí vyřadí, takže se žádné neopakuje. Tlačítkem **Reset** se losování vrátí na začátek.

### 3. Vylosovaná
- Seznam všech už vylosovaných písmen.
- Klepnutím na písmeno se zobrazí nápověda – až 10 slov od každé zvolené kategorie začínajících na dané písmeno.
- Spřežka **Ch** se jako písmeno nelosuje a slova na ni se nenabízejí (stejně jako písmena Q, W, X, Y, Ď, Ť, Ň, Ó, Ú, Ů).

## Struktura projektu

```
App.tsx                     – tři záložky (papíry / losování / vylosovaná) a sdílený stav
src/types.ts                – datové typy (SheetOptions, TabKey, Category…)
src/theme.ts                – barvy, radiusy, mezery, typografie (vzhled se ladí tady)
src/game/data.ts            – písmena, katalog kategorií, limity a výchozí nastavení papíru
src/game/letters.ts         – losování písmen bez opakování
src/game/words.ts           – nápověda slov (ruční seznam + data z Wikidat, max 10 na písmeno)
src/game/words.curated.ts   – ručně udržované seznamy slov
src/game/words.auto.ts      – generovaný seznam (viz scripts/build-words.mjs)
src/game/text.ts            – normalizace slov (diakritika, velikost písmen)
src/game/pdf.ts             – HTML šablona A4 papírů pro tisk/PDF
src/components/             – Button, Chip, Screen, LetterBadge, TabBar, Stepper
src/screens/                – Papers, Draw, Drawn
src/game/__tests__/         – jednotkové testy (Jest)
scripts/build-words.mjs     – skript, který z Wikidat vytvoří words.auto.ts
```

## Příkazy

```bash
npm start          # spustit vývojový server (Expo Go / emulátor)
npm test           # jednotkové testy (Jest)
npm run lint       # ESLint
npm run words      # přegenerovat slovní zásobu z Wikidat (words.auto.ts)
npm run android    # otevřít na Android emulátoru
npx tsc --noEmit   # kontrola typů
```
