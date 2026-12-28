import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Stepper } from '../components/Stepper';
import {
  CATEGORY_CATALOG,
  ROWS_LIMITS,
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
};

type Busy = null | 'pdf' | 'tisk';

function ToggleRow({
  label,
  hint,
  value,
  onToggle,
}: {
  label: string;
  hint: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={onToggle}
      style={({ pressed }) => [styles.toggleRow, pressed ? styles.pressed : null]}
    >
      <View style={styles.toggleLabels}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleHint}>{hint}</Text>
      </View>
      <View style={[styles.checkbox, value ? styles.checkboxOn : null]}>
        {value ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
    </Pressable>
  );
}

export function PapersScreen({ options, onChange }: Props) {
  const [busy, setBusy] = useState<Busy>(null);
  const isWeb = Platform.OS === 'web';
  const categories = pickCategories(options.categoryIds);

  const toggleCategory = (id: string) => {
    onChange({
      ...options,
      categoryIds: options.categoryIds.includes(id)
        ? options.categoryIds.length <= 1
          ? options.categoryIds
          : options.categoryIds.filter((c) => c !== id)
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

  const canPrint = options.categoryIds.length > 0;

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🖨️ 📄</Text>
          <Text style={text.h1}>Papíry A4</Text>
          <Text style={styles.heroSub}>
            Vyber kategorie a vygeneruj papíry pro hráče. Jeden papír = jeden hráč, řádky = kola.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={text.label}>Kategorie</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Náhodný výběr kategorií"
              onPress={() => onChange({ ...options, categoryIds: randomCategoryIds() })}
              style={({ pressed }) => [styles.randomButton, pressed ? styles.pressed : null]}
            >
              <Text style={styles.randomLabel}>🎲 Náhodný výběr</Text>
            </Pressable>
          </View>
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
          </View>
        </View>

        <View style={styles.section}>
          <Text style={text.label}>Papíry</Text>
          <View style={styles.card}>
            <Stepper
              label="Počet papírů"
              hint="jeden papír na hráče"
              value={options.sheets}
              min={SHEETS_LIMITS.min}
              max={SHEETS_LIMITS.max}
              onChange={(sheets) => onChange({ ...options, sheets })}
            />
            <View style={styles.divider} />
            <Stepper
              label="Řádků na papír"
              hint="počet kol hry"
              value={options.rows}
              min={ROWS_LIMITS.min}
              max={ROWS_LIMITS.max}
              onChange={(rows) => onChange({ ...options, rows })}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={text.label}>Na papíře</Text>
          <View style={styles.card}>
            <ToggleRow
              label="Sloupec pro písmeno"
              hint="kam se dopíše vylosované písmeno"
              value={options.letterColumn}
              onToggle={() => onChange({ ...options, letterColumn: !options.letterColumn })}
            />
            <View style={styles.divider} />
            <ToggleRow
              label="Řádek na jméno hráče"
              hint="„Hráč: ______“ nad tabulkou"
              value={options.playerLine}
              onToggle={() => onChange({ ...options, playerLine: !options.playerLine })}
            />
          </View>
        </View>

        <Text style={styles.summary}>
          {options.sheets}× papír A4 · {categories.length} kategorií · {options.rows} řádků na papíře
        </Text>
        {isWeb ? (
          <Text style={styles.webHint}>
            V prohlížeči se archy otevřou v nové kartě – tam klepni na „Tisk / uložit do PDF“.
          </Text>
        ) : null}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space(2),
  },
  randomButton: {
    paddingVertical: space(1.5),
    paddingHorizontal: space(3),
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  randomLabel: {
    fontSize: 13,
    fontWeight: '800',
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3.5),
  },
  pressed: {
    opacity: 0.7,
  },
  toggleLabels: {
    flex: 1,
    gap: 2,
  },
  toggleLabel: {
    ...text.body,
    fontWeight: '700',
  },
  toggleHint: text.small,
  checkbox: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '900',
  },
  summary: {
    ...text.small,
    textAlign: 'center',
    fontWeight: '700',
  },
  webHint: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 18,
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
