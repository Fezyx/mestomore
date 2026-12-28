import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Stepper } from '../components/Stepper';
import {
  CATEGORY_CATALOG,
  MAX_CATEGORIES,
  MIN_CATEGORIES,
  SHEETS_LIMITS,
  pickCategories,
  randomCategoryIds,
} from '../game/data';
import { buildSheetsHtml } from '../game/pdf';
import { openHtmlInNewTab } from '../game/printWeb';
import { colors, radius, space, text } from '../theme';
import { SheetOptions } from '../types';

type Props = {
  options: SheetOptions;
  onChange: (next: SheetOptions) => void;
  /** restart celé hry (vylosovaná písmena + kategorie) */
  onRestart: () => void;
};

type Busy = null | 'pdf' | 'tisk';

export function PapersScreen({ options, onChange, onRestart }: Props) {
  const [busy, setBusy] = useState<Busy>(null);
  const isWeb = Platform.OS === 'web';
  const categories = pickCategories(options.categoryIds);

  const toggleCategory = (id: string) => {
    const selected = options.categoryIds.includes(id);
    onChange({
      ...options,
      categoryIds: selected
        ? options.categoryIds.length <= MIN_CATEGORIES
          ? options.categoryIds
          : options.categoryIds.filter((c) => c !== id)
        : options.categoryIds.length >= MAX_CATEGORIES
          ? options.categoryIds
          : [...options.categoryIds, id],
    });
  };

  const generatePdf = async () => {
    if (busy) return;
    if (isWeb) {
      // V prohlížeči nejde PDF vyrobit "potichu" – otevřeme archy v nové kartě,
      // kde je tlačítko Tisk / uložit do PDF (tiskárna prohlížeče umí Uložit jako PDF).
      const opened = openHtmlInNewTab(buildSheetsHtml(options, { toolbar: true }));
      if (!opened) {
        Alert.alert(
          'Nová karta se neotevřela',
          'Prohlížeč zablokoval vyskakovací okno. Povol ho pro tuhle stránku a zkus to znovu.',
        );
      }
      return;
    }
    setBusy('pdf');
    try {
      const { uri } = await Print.printToFileAsync({ html: buildSheetsHtml(options) });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
          dialogTitle: 'Papíry ke hře',
        });
      } else {
        Alert.alert('PDF je hotové', `Soubor najdeš tady:\n${uri}`);
      }
    } catch (error) {
      Alert.alert(
        'PDF se nepovedlo vytvořit',
        error instanceof Error ? error.message : 'Zkus to prosím znovu.',
      );
    } finally {
      setBusy(null);
    }
  };

  const printDirect = async () => {
    if (busy) return;
    setBusy('tisk');
    try {
      await Print.printAsync({ html: buildSheetsHtml(options) });
    } catch (error) {
      Alert.alert(
        'Tisk se nepovedl',
        error instanceof Error ? error.message : 'Zkus to prosím znovu.',
      );
    } finally {
      setBusy(null);
    }
  };

  const canPrint = options.categoryIds.length >= MIN_CATEGORIES;

  const confirmRestart = () => {
    const message = 'Smažou se vylosovaná písmena i vybrané kategorie.';
    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' && window.confirm(`Restartovat hru?\n\n${message}`);
      if (ok) onRestart();
      return;
    }
    Alert.alert('Restartovat hru?', message, [
      { text: 'Zrušit', style: 'cancel' },
      { text: 'Restartovat', style: 'destructive', onPress: onRestart },
    ]);
  };

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🖨️ 📄</Text>
          <Text style={text.h1}>Příprava hry</Text>
          <Text style={styles.heroSub}>
            Vyber kategorie a vygeneruj papíry pro hráče. Jeden papír = jeden hráč, řádky = kola.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={text.label}>Kategorie</Text>
          <Text style={styles.sectionHint}>Vyber 7–9 kategorií – vybráno {options.categoryIds.length}.</Text>
          <View style={styles.chips}>
            {CATEGORY_CATALOG.map((category) => (
              <Chip
                key={category.id}
                label={category.label}
                emoji={category.emoji}
                selected={options.categoryIds.includes(category.id)}
                onPress={() => toggleCategory(category.id)}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Náhodně vybrat 7 kategorií"
              onPress={() => onChange({ ...options, categoryIds: randomCategoryIds() })}
              style={({ pressed }) => [styles.randomChip, pressed ? styles.pressed : null]}
            >
              <Text style={styles.randomChipText}>🎲 Náhodně (7)</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.card}>
            <Stepper
              label="Počet papírů"
              hint="jeden hráč = 1 papír, oboustranný tisk"
              value={options.sheets}
              min={SHEETS_LIMITS.min}
              max={SHEETS_LIMITS.max}
              onChange={(sheets) => onChange({ ...options, sheets })}
            />
          </View>
        </View>

        <Text style={styles.summary}>
          {options.sheets}× papír A4 na šířku (oboustranný) · {categories.length} kategorií
        </Text>
        {!canPrint ? (
          <Text style={styles.warnText}>
            Vyber 7–9 kategorií, ať můžeš vygenerovat papíry.
          </Text>
        ) : null}
        {isWeb ? (
          <Text style={styles.webHint}>
            V prohlížeči se archy otevřou v nové kartě – tam klepni na „Tisk / uložit do PDF“.
          </Text>
        ) : null}

        <Button
          label="Restartovat hru"
          emoji="♻️"
          variant="danger"
          onPress={confirmRestart}
          style={styles.restartButton}
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={
            isWeb
              ? 'Papíry A4 – tisk / PDF'
              : busy === 'pdf'
                ? 'Generuji PDF…'
                : 'Vygenerovat PDF'
          }
          emoji="📄"
          onPress={generatePdf}
          disabled={!canPrint || busy !== null}
        />
        {isWeb ? null : (
          <Button
            label={busy === 'tisk' ? 'Otevírám tisk…' : 'Rovnou vytisknout'}
            emoji="🖨️"
            variant="secondary"
            onPress={printDirect}
            disabled={!canPrint || busy !== null}
            style={styles.printButton}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: space(5),
    paddingBottom: space(6),
    gap: space(5),
  },
  hero: {
    alignItems: 'center',
    gap: space(2),
    paddingTop: space(2),
  },
  heroEmoji: {
    fontSize: 22,
    letterSpacing: 4,
  },
  heroSub: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: space(2),
  },
  section: {
    gap: space(2.5),
  },
  sectionHint: {
    ...text.small,
  },
  randomChip: {
    paddingVertical: space(2.5),
    paddingHorizontal: space(4),
    borderRadius: radius.pill,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  randomChipText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(2),
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: space(4),
  },
  pressed: {
    opacity: 0.7,
  },
  summary: {
    ...text.small,
    textAlign: 'center',
    fontWeight: '700',
  },
  warnText: {
    ...text.small,
    textAlign: 'center',
    fontWeight: '700',
    color: colors.danger,
  },
  webHint: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 18,
  },
  restartButton: {
    marginTop: space(6),
    minHeight: 48,
  },
  footer: {
    padding: space(4),
    gap: space(2),
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  printButton: {
    minHeight: 48,
  },
});
