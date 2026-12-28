import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { LETTERS } from '../game/data';
import { drawNextLetter, drawProgress } from '../game/letters';
import { colors, radius, space, text } from '../theme';

/** Jak dlouho se "kolečko" točí (ticks × interval ≈ 1 s). */
const SPIN_TICKS = 14;
const SPIN_INTERVAL_MS = 70;

type Props = {
  /** už vylosovaná písmena (v pořadí losování) */
  drawn: string[];
  onDraw: (letter: string) => void;
  onReset: () => void;
  onOpenLetter: (letter: string) => void;
};

export function DrawScreen({ drawn, onDraw, onReset, onOpenLetter }: Props) {
  const [rolling, setRolling] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [spin, setSpin] = useState<string | null>(null);
  const rollingRef = useRef(false);

  const progress = drawProgress(drawn);
  const current = drawn.length > 0 ? drawn[drawn.length - 1] : null;
  const shown = rolling ? spin ?? '?' : current ?? '?';
  const drawnSet = new Set(drawn);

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

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={text.h1}>Losování</Text>
        <Text style={styles.heroSub}>
          Vylosované písmeno se vyřadí z osudí, takže se už neopakuje.
        </Text>
      </View>

      <View style={styles.stage}>
        <LetterBadge letter={shown} size="xl" />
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
          disabled={rolling || noLettersLeft}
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

      <View style={styles.section}>
        <Text style={text.label}>Osudí</Text>
        <View style={styles.letters}>
          {LETTERS.map((letter) => {
            const isDrawn = drawnSet.has(letter);
            const isCurrent = !rolling && letter === current;
            return (
              <Pressable
                key={letter}
                accessibilityRole="button"
                accessibilityLabel={
                  isDrawn ? `Písmeno ${letter} – zobrazit slova` : `Písmeno ${letter} je ještě v osudí`
                }
                disabled={!isDrawn}
                onPress={() => onOpenLetter(letter)}
                style={({ pressed }) => [
                  styles.letterTile,
                  isDrawn ? styles.letterDrawn : null,
                  isCurrent ? styles.letterCurrent : null,
                  pressed ? styles.pressed : null,
                ]}
              >
                <Text style={[styles.letterText, isDrawn ? styles.letterTextDrawn : null]}>
                  {letter}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.legend}>
          Vybarvená písmena jsou vylosovaná – klikni na ně a uvidíš slova pro každou kategorii.
        </Text>
      </View>

      {drawn.length > 0 ? (
        <Button
          label="Restart losování"
          emoji="♻️"
          variant="danger"
          onPress={confirmReset}
          style={styles.resetButton}
        />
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
  section: {
    gap: space(2.5),
  },
  letters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(2),
  },
  letterTile: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterDrawn: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.surfaceAlt,
  },
  letterCurrent: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  letterText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.ink,
  },
  letterTextDrawn: {
    color: colors.muted,
  },
  legend: {
    ...text.small,
    lineHeight: 18,
  },
  resetButton: {
    minHeight: 48,
  },
});

