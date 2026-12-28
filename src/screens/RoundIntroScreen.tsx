import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { LETTERS } from '../game/data';
import { colors, radius, space, text } from '../theme';

type Props = {
  roundNumber: number;
  totalRounds: number;
  letter: string;
  onContinue: () => void;
};

const SPIN_MS = 1100;
const TICK_MS = 70;

export function RoundIntroScreen({ roundNumber, totalRounds, letter, onContinue }: Props) {
  const [display, setDisplay] = useState('?');
  const [settled, setSettled] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const tick = setInterval(() => {
      setDisplay(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
    }, TICK_MS);

    const stop = setTimeout(() => {
      clearInterval(tick);
      setDisplay(letter);
      setSettled(true);
      scale.setValue(0.7);
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 90,
        useNativeDriver: true,
      }).start();
    }, SPIN_MS);

    return () => {
      clearInterval(tick);
      clearTimeout(stop);
    };
  }, [letter, scale]);

  return (
    <Screen style={styles.screen}>
      <View style={styles.top}>
        <Text style={text.label}>
          Kolo {roundNumber} z {totalRounds}
        </Text>
        <Text style={text.h2}>{settled ? 'Písmeno je' : 'Losujeme písmeno…'}</Text>
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.letterBox, { transform: [{ scale }] }]}>
          <Text style={styles.letter}>{display}</Text>
        </Animated.View>
        <Text style={styles.hint}>
          {settled
            ? 'Všichni teď musí vymyslet slova na tohle písmeno.'
            : 'Chvilku strpení…'}
        </Text>
      </View>

      <View style={styles.bottom}>
        {settled ? (
          <Button label="Jdeme na to" emoji="✍️" onPress={onContinue} />
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    padding: space(5),
  },
  top: {
    alignItems: 'center',
    gap: space(2),
    paddingTop: space(3),
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(6),
  },
  letterBox: {
    width: 220,
    height: 220,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  letter: {
    fontSize: 132,
    fontWeight: '900',
    color: colors.onPrimary,
    lineHeight: 160,
  },
  hint: {
    ...text.body,
    color: colors.inkSoft,
    textAlign: 'center',
    paddingHorizontal: space(4),
  },
  bottom: {
    paddingBottom: space(2),
  },
  placeholder: {
    height: 56,
  },
});
