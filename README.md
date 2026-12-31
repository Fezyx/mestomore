# Město, jméno, zvíře, věc 🏙️🧑🦁📦 – generátor papírů a losovačka

Pomocník pro hraní klasické papírové hry na živo:

- **Losování** – osudí s písmeny, žádné písmeno se nevylosuje dvakrát (úvodní záložka).
- **Vylosovaná** – přehled vylosovaných písmen a ke každému náhodný výběr až 15 slov jako nápověda pro každou kategorii (české názvy mají přednost).
- **Příprava hry** – vybereš kategorie a vygeneruješ A4 archy k vytištění (nebo do PDF / ke sdílení), pro každého hráče jeden.
- **Sdílet** – QR kód s odkazem na appku (i jako obrázek `public/qr.png`), tlačítko instalace a návod na přidání na plochu telefonu.

Appka si **pamatuje stav** (vybrané kategorie, počet papírů, vylosovaná písmena i aktuální záložku) –
zavření stránky nebo appky nic nesmaže.

K dispozici je **21 kategorií** (Město, Jméno, Zvíře, Věc, Rostlina, Jídlo, Povolání, Stát,
Film / seriál, Zpěvák / kapela, Známá osobnost, Řeka / hora, V lese najdeš, Slovo na 8 písmen,
Značka, Filmová / pohádková postava, Co se rozbije nejčastěji, Co bys nechtěl najít v posteli,
Povahová vlastnost, Nástroj / náčiní, Co dělá hluk) a ke každé nápověda slov po písmenech.

Postavené v **Expo (React Native) + TypeScript**, běží na Androidu i iOS (Expo Go).

## Jak to spustit v telefonu

1. V telefonu si nainstaluj **Expo Go** ([Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) / [App Store](https://apps.apple.com/app/expo-go/id982107779)).
2. V tomto adresáři spusť:

   ```bash
   npm start
   ```

3. V terminálu se objeví QR kód – naskenuj ho Expo Go (Android) nebo foťákem (iOS) a aplikace se otevře.
   Telefon a počítač musí být na stejné Wi-Fi.

> **Pozn.:** v tomhle režimu appka běží jen dokud je na počítači spuštěný `npm start`.
> Chceš-li ji mít v telefonu bez počítače, použij webovou verzi (viz níže).

## Web na GitHub Pages (bez počítače, jako OOPP)

Appka umí běžet i v prohlížeči – na telefonu i na desktopu. Na webu tlačítko **Papíry A4 – tisk / PDF**
otevře archy v nové kartě; tam klepneš na **Tisk / uložit do PDF** a v tiskárně prohlížeče zvolíš
tiskárnu nebo „Uložit jako PDF“. Na iPhonu je „Uložit jako PDF“ v nabídce Sdílet po otevření tisku.

Appka je připravená jako **statická stránka + PWA** (manifest a ikony), takže se nasadí přímo na
GitHub Pages a v telefonu se dá „Přidat na plochu“ – přesně jako OOPP. Nasazení dělá
[GitHub Actions](.github/workflows/deploy.yml) automaticky při každém `git push`, nic se neběží na počítači.

### Krok za krokem

1. Zkontroluj `app.json` → `expo.experiments.baseUrl`. Je tam `/mestomore` – pokud svůj repozitář
   na GitHubu pojmenuješ jinak, změň to na `/jmeno-repozitare` (lomítko na začátku i na konci).
2. Nahraj projekt na GitHub:

   ```bash
   git remote add origin https://github.com/<uživatel>/mestomore.git
   git push -u origin main
   ```

3. Na GitHubu otevři repozitář → **Settings → Pages** → v sekci **Build and deployment** zvol
   **Source: GitHub Actions**. (Samotnou akci nemusíš spouštět ručně, první push už ji spustil;
   jakmile zapneš Pages, nasadí se i starší runy.)
4. Za chvíli je appka na `https://<uživatel>.github.io/mestomore/`. V telefonu ji otevři a
   přidej si ji na plochu (Chrome: ⋮ → „Přidat na plochu“, Safari: Sdílet → „Přidat na plochu“).
5. Každý další `git push` na `main` automaticky sestaví a nasadí novou verzi.

### Sdílecí QR kód

Appka má záložku **Sdílet** s QR kódem na svoji adresu – kdo ho má v telefonu, ukáže ho
ostatním u stolu a ti si hru jen naskenují foťákem. Stejný QR kód je i jako obrázek:

- `public/qr.png` (592×592 px, vhodný i do tisku) → po nasazení na `https://<uživatel>.github.io/mestomore/qr.png`
- `public/qr.svg` (vektorový) → `https://<uživatel>.github.io/mestomore/qr.svg`

Obojí generuje `scripts/build-qr.mjs` (spouští se sám při `npm run build:web`). Když se změní
adresa appky, uprav `SHARE_URL` v `src/game/share.ts` **a** `SHARE_URL` v `scripts/build-qr.mjs`
a spusť `npm run qr`.

### Lokálně (pro kontrolu)

```bash
npm run build:web     # expo export --platform web + doplnění PWA tagů → složka dist/
```

Statická verze v `dist/` má `.nojekyll` (kvůli složce `_expo`) a manifest/ikony, takže se dá nasadit
i ručně (např. `npx gh-pages --nojekyll -d dist`).

## Jak se to používá

### 1. Losování
- Úvodní záložka. Losovat jde až po výběru aspoň 7 kategorií v záložce **Příprava hry**.
- Tlačítko **Losovat** roztočí kolečko (~4 s) a vylosuje písmeno. Vylosované písmeno se vyřadí a už se neopakuje.
- Osudí je schované – vidíš jen „Vylosováno X z 26 · zbývá Y“. Přehled vylosovaných písmen je v záložce **Vylosovaná**.
- **Restart losování** vrátí celou hru na začátek – smaže vylosovaná písmena i vybrané kategorie.

### 2. Vylosovaná
- Seznam všech už vylosovaných písmen.
- Klepnutím na písmeno se zobrazí nápověda – náhodný výběr až 15 slov od každé zvolené kategorie začínajících na dané písmeno. Pokaždé se vybere jiná sestava, české názvy mají přednost.
- Spřežka **Ch** se jako písmeno nelosuje a slova na ni se nenabízejí (stejně jako písmena Q, W, X, Y, Ď, Ť, Ň, Ó, Ú, Ů).
- Kategorie **Slovo na 8 písmen** nabízí jen osmipísmenná slova, **Řeka / hora** spojuje řeky i hory do jednoho sloupce.

### 3. Příprava hry
- Papír je vždy **A4 na šířku**, tiskne se **oboustranně** (2 strany na hráče) a řádky vyplní celou stránku.
- Na začátku nejsou vybrané žádné kategorie – vyber si **7–9** (sloupce se dopočítají podle jejich počtu, napravo je úzký sloupec **Body**).
- Klepnutí na **🎲 Náhodně (7)** vybere náhodných 7 kategorií.
- Nastav jen počet papírů (hráčů) – počet řádků se nevybírá, řádky jsou vždy přes celou stránku.
- Tlačítkem **Vygenerovat PDF** vznikne dokument (jeden papír na hráče), který pošleš do tisku, uložíš nebo nasdílíš.
  Na webu se místo toho otevře nová karta s archy a tlačítkem **Tisk / uložit do PDF**.
- Tlačítkem **Restartovat hru** smažeš vylosovaná písmena i vybrané kategorie (začneš úplně od začátku).

### 4. Sdílet
- QR kód s odkazem na appku – naskenuj ho foťákem a otevře se v prohlížeči.
- Tlačítko **📲 Nainstalovat jako aplikaci** na webu (Android/Chrome) uloží hru rovnou na plochu; kde prohlížeč instalaci nenabízí, je tu návod na přidání na plochu.
- Tlačítko **Kopírovat odkaz** (na webu) / **Sdílet odkaz** (v appce) a návod, jak si appku přidat na plochu telefonu.

## Struktura projektu

```
App.tsx                     – čtyři záložky (papíry / losování / vylosovaná / sdílet) a sdílený stav
src/types.ts                – datové typy (SheetOptions, TabKey, Category…)
src/theme.ts                – barvy, radiusy, mezery, typografie (vzhled se ladí tady)
src/game/data.ts            – písmena, katalog kategorií, limity a výchozí nastavení papíru
src/game/letters.ts         – losování písmen bez opakování
src/game/words.ts           – nápověda slov (náhodný výběr max 15 na písmeno, české názvy mají přednost)
src/game/words.curated.ts   – ručně udržované seznamy slov (+ CZECH_WORDS s českými názvy na přednost)
src/game/words.auto.ts      – generovaný seznam (viz scripts/build-words.mjs)
src/game/text.ts            – normalizace slov (diakritika, velikost písmen)
src/game/pdf.ts             – HTML šablona A4 papírů pro tisk/PDF (volitelně lišta s tlačítkem Tisk pro web)
src/game/printWeb.ts        – otevření vygenerovaných papírů v nové kartě prohlížeče (jen web)
src/game/share.ts           – adresa appky (SHARE_URL) a QR matice z knihovny toqr
src/components/             – Button, Chip, Screen, LetterBadge, TabBar, Stepper, QrCode
src/screens/                – Papers, Draw, Drawn, Share
src/game/__tests__/         – jednotkové testy (Jest)
scripts/build-words.mjs     – skript, který z Wikidat vytvoří words.auto.ts
scripts/patch-web.mjs       – doplní PWA tagy do dist/index.html po web exportu
scripts/build-qr.mjs        – vygeneruje sdílecí QR kód (public/qr.png + public/qr.svg)
public/                     – statické soubory pro web (manifest, ikony, QR kód, .nojekyll)
.github/workflows/deploy.yml– GitHub Actions: build + nasazení na GitHub Pages
```

## Příkazy

```bash
npm start          # spustit vývojový server (Expo Go / emulátor)
npm run build:web  # statická webová verze do dist/ (pro Vercel)
npm run qr         # přegenerovat sdílecí QR kód (public/qr.png + public/qr.svg)
npm test           # jednotkové testy (Jest)
npm run lint       # ESLint
npm run words      # přegenerovat slovní zásobu z Wikidat (words.auto.ts)
npm run android    # otevřít na Android emulátoru
npx tsc --noEmit   # kontrola typů
```
