import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { Screen } from '../components/Screen';
import { colors, radius, space, text } from '../theme';

type Props = {
  playerName: string;
  letter: string;
  roundNumber: number;
  totalRounds: number;
  previousTimeUp: boolean;
  onReady: () => void;
};

/** Obrazovka mezi hráči: schová odpovědi toho předchozího a řekne, kdo je na řadě. */
export function HandoverScreen({
  playerName,
  letter,
  roundNumber,
  totalRounds,
  previousTimeUp,
  onReady,
}: Props) {
  return (
    <Screen style={styles.screen}>
      <View style={styles.top}>
        <Text style={text.label}>
          Kolo {roundNumber} z {totalRounds}
        </Text>
        <LetterBadge letter={letter} size="lg" />
      </View>

      <View style={styles.center}>
        {previousTimeUp ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>⏱️ Předchozímu hráči vypršel čas.</Text>
          </View>
        ) : null}
        <Text style={styles.phoneEmoji}>📱</Text>
        <Text style={text.h2}>Předej telefon</Text>
        <Text style={styles.name}>{playerName}</Text>
        <Text style={styles.hint}>Ostatní se nedívají 👀</Text>
      </View>

      <View style={styles.bottom}>
        <Button label={`Jsem ${playerName}, píšu!`} emoji="✍️" onPress={onReady} />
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
    gap: space(1.5),
  },
  banner: {
    backgroundColor: colors.accentSoft,
    paddingVertical: space(2),
    paddingHorizontal: space(4),
    borderRadius: radius.pill,
    marginBottom: space(4),
  },
  bannerText: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 14,
  },
  phoneEmoji: {
    fontSize: 48,
  },
  name: {
    fontSize: 34,
    fontWeight: '900',
    color: colors.primary,
    textAlign: 'center',
  },
  hint: {
    ...text.small,
    marginTop: space(2),
  },
  bottom: {
    paddingBottom: space(2),
  },
});
