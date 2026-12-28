import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { LETTERS, MIN_CATEGORIES } from '../game/data';
import { drawNextLetter, drawProgress } from '../game/letters';
import { colors, radius, space, text } from '../theme';

/** Jak dlouho se „kolečko“ točí (cca 4 s). */
const SPIN_DURATION_MS = 4000;
const SPIN_INTERVAL_MS = 100;
const SPIN_TICKS = Math.round(SPIN_DURATION_MS / SPIN_INTERVAL_MS);

type Props = {
  /** už vylosovaná písmena (v pořadí losování) */
  drawn: string[];
  /** vybrané kategorie – bez nich se nesmí losovat */
  categoryIds: string[];
  onDraw: (letter: string) => void;
  onReset: () => void;
  onOpenLetter: (letter: string) => void;
};

export function DrawScreen({ drawn, categoryIds, onDraw, onReset, onOpenLetter }: Props) {
  const [rolling, setRolling] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [spin, setSpin] = useState<string | null>(null);
  const rollingRef = useRef(false);

  const progress = drawProgress(drawn);
  const current = drawn.length > 0 ? drawn[drawn.length - 1] : null;
  const shown = rolling ? spin ?? '?' : current ?? '?';

  useEffect(() => {
    if (!rolling) return;
    let ticks = 0;
    const id = setInterval(() => {
      ticks += 1;
      if (ticks >= SPIN_TICKS) {
        clearInterval(id);
        const result = pending;
        rollingRef.current = false;
        setRolling(false);
        setPending(null);
        if (result) {
          setSpin(result);
          onDraw(result);
        }
        return;
      }
      setSpin(drawNextLetter(drawn));
    }, SPIN_INTERVAL_MS);
    return () => clearInterval(id);
  }, [rolling, pending, drawn, onDraw]);

  const startSpin = () => {
    if (rolling || rollingRef.current) return;
    const letter = drawNextLetter(drawn);
    if (!letter) return;
    rollingRef.current = true;
    setPending(letter);
    setSpin(letter);
    setRolling(true);
  };

  const doReset = () => {
    setSpin(null);
    onReset();
  };

  const confirmReset = () => {
    const message = 'Vylosovaná písmena se vrátí zpátky do osudí.';
    if (Platform.OS === 'web') {
      // Alert.alert je na webu prázdná funkce, proto se ptáme prohlížeče.
      const ok = typeof window !== 'undefined' && window.confirm(`Restartovat losování?\n\n${message}`);
      if (ok) doReset();
      return;
    }
    Alert.alert('Restartovat losování?', message, [
      { text: 'Zrušit', style: 'cancel' },
      { text: 'Restartovat', style: 'destructive', onPress: doReset },
    ]);
  };

  const noLettersLeft = progress.remaining === 0;
  const needsCategories = categoryIds.length < MIN_CATEGORIES;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={text.h1}>Losování</Text>
        <Text style={styles.heroSub}>
          Vylosované písmeno se vyřadí z osudí, takže se už neopakuje.
        </Text>
      </View>

      <View style={styles.stage}>
        <LetterBadge letter={shown} size="xxl" />
        <Text style={styles.status}>
          {noLettersLeft
            ? 'Všechna písmena jsou vylosovaná'
            : `Vylosováno ${progress.drawn} z ${LETTERS.length} · zbývá ${progress.remaining}`}
        </Text>
      </View>

      <View style={styles.buttons}>
        <Button
          label={rolling ? 'Točí se…' : current === null ? 'Vylosovat písmeno' : 'Další písmeno'}
          emoji="🎲"
          onPress={startSpin}
          disabled={rolling || noLettersLeft || needsCategories}
        />
        {current && !rolling ? (
          <Button
            label={`Slova pro „${current}“`}
            emoji="🔤"
            variant="secondary"
            onPress={() => onOpenLetter(current)}
            style={styles.secondaryButton}
          />
        ) : null}
      </View>

      {needsCategories ? (
        <Text style={styles.categoryHint}>
          Nejdřív vyberte kategorie v záložce „Příprava hry“.
        </Text>
      ) : null}

      {drawn.length > 0 ? (
        <View style={styles.resetWrap}>
          <Button
            label="Restart losování"
            emoji="♻️"
            variant="danger"
            onPress={confirmReset}
            style={styles.resetButton}
          />
          <Text style={styles.resetHint}>Obnoví celou hru – všechna písmena zpět do osudí.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space(5),
    paddingBottom: space(6),
    gap: space(4),
  },
  hero: {
    alignItems: 'center',
    gap: space(2),
    paddingTop: space(2),
  },
  heroSub: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: space(2),
  },
  stage: {
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3),
  },
  status: {
    ...text.small,
    fontWeight: '700',
    textAlign: 'center',
  },
  buttons: {
    gap: space(2),
  },
  secondaryButton: {
    minHeight: 48,
  },
  resetWrap: {
    marginTop: space(12),
    gap: space(2),
    alignItems: 'center',
  },
  resetButton: {
    minHeight: 48,
    alignSelf: 'stretch',
  },
  resetHint: {
    ...text.small,
    textAlign: 'center',
  },
  categoryHint: {
    ...text.small,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.danger,
    padding: space(3),
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.danger,
    borderRadius: radius.lg,
    backgroundColor: colors.dangerSoft,
  },
});
