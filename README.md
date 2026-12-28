# Město, jméno, zvíře, věc 🏙️🧑🦁📦

Hra na jedno rozdané písmeno – kdo vymyslí víc unikátních slov, vyhrává.
Postavené v **Expo (React Native) + TypeScript**, běží na Androidu i iOS.

## Jak hru spustit v telefonu

1. V telefonu si nainstaluj **Expo Go** ([Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) / [App Store](https://apps.apple.com/app/expo-go/id982107779)).
2. V tomto adresáři spusť:

   ```bash
   npm start
   ```

3. V terminálu se objeví QR kód – naskenuj ho Expo Go (Android) nebo foťákem (iOS) a hra se otevře.
   Telefon a počítač musí být na stejné Wi-Fi.

## Jak se hraje

1. **Nastavení** – přidej hráče (2–8), vyber kategorie, čas na kolo (60/90/120 s) a počet kol.
2. **Losování** – ruleta vylosuje písmeno.
3. **Předání telefonu** – „Předej telefon Honzovi“, aby nikdo neviděl cizí odpovědi.
4. **Psaní** – hráč vyplní všechny kategorie, než vyprší čas (nebo dá „Mám hotovo“).
5. **Vyhodnocení** – po kategoriích, odpovědi vidí všichni. Klepnutím na odpověď ji označíš jako neplatnou.
   - unikátní slovo … **10 b**
   - stejné slovo jako někdo jiný … **5 b**
   - neplatná / prázdná odpověď … **0 b**
6. **Žebříček** – průběžné pořadí, po posledním kole vítěz a možnost hrát znovu.

## Struktura projektu

```
App.tsx                     – stavový automat fází hry (setup → losování → psaní → body → žebříček)
src/types.ts                – datové typy
src/theme.ts                – barvy, radiusy, mezery, typografie (vzhled se ladí tady)
src/game/data.ts            – písmena a katalog kategorií
src/game/logic.ts           – čistá logika: míchání písmen, normalizace slov, bodování
src/components/             – Button, Chip, Screen, LetterBadge
src/screens/                – Setup, RoundIntro, Handover, Turn, Scoring, Scoreboard
src/game/__tests__/         – jednotkové testy logiky (Jest)
```

## Příkazy

```bash
npm start          # spustit vývojový server (Expo Go / emulátor)
npm test           # jednotkové testy logiky
npm run android    # otevřít na Android emulátoru
npx tsc --noEmit   # kontrola typů
```

## Kam dál (nápady na rozšíření)

- automatická kontrola slov (slovník) místo ručního odškrtávání,
- vibrace při vypršení času (`expo-haptics`),
- ukládání historie her a jmen hráčů (`AsyncStorage` / `expo-sqlite`),
- online multiplayer (společná místnost přes kód) – už by chtělo backend,
- vlastní kategorie a vlastní seznam písmen.
