import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { colors, radius, space, text } from '../theme';
import { Player } from '../types';

type Props = {
  players: Player[];
  totals: Record<string, number>;
  roundScores: Record<string, number>;
  roundNumber: number;
  totalRounds: number;
  isFinal: boolean;
  onNextRound: () => void;
  onPlayAgain: () => void;
  onNewSetup: () => void;
};

const MEDALS = ['🥇', '🥈', '🥉'];

export function ScoreboardScreen({
  players,
  totals,
  roundScores,
  roundNumber,
  totalRounds,
  isFinal,
  onNextRound,
  onPlayAgain,
  onNewSetup,
}: Props) {
  const ranked = [...players].sort((a, b) => (totals[b.id] ?? 0) - (totals[a.id] ?? 0));
  const topScore = ranked.length > 0 ? totals[ranked[0].id] ?? 0 : 0;
  const winners = ranked.filter((p) => (totals[p.id] ?? 0) === topScore);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={text.label}>
          {isFinal ? 'Konec hry' : `Kolo ${roundNumber} z ${totalRounds} hotové`}
        </Text>
        <Text style={text.h2}>{isFinal ? 'Konečné pořadí' : 'Průběžné pořadí'}</Text>
      </View>

      {isFinal ? (
        <View style={styles.winnerBanner}>
          <Text style={styles.winnerEmoji}>🏆</Text>
          <Text style={styles.winnerText}>
            {winners.length === 1
              ? `Vyhrává ${winners[0].name} s ${topScore} body!`
              : `Remíza: ${winners.map((w) => w.name).join(', ')} (${topScore} b)`}
          </Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {ranked.map((player, index) => (
          <View
            key={player.id}
            style={[styles.row, index === 0 ? styles.rowFirst : null]}
          >
            <Text style={styles.rank}>{MEDALS[index] ?? index + 1}</Text>
            <View style={styles.rowMain}>
              <Text style={styles.rowName} numberOfLines={1}>
                {player.name}
              </Text>
              <Text style={styles.rowDelta}>
                +{roundScores[player.id] ?? 0} b v tomto kole
              </Text>
            </View>
            <Text style={styles.rowTotal}>{totals[player.id] ?? 0}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {isFinal ? (
          <>
            <Button label="Hrát znovu" emoji="🔁" onPress={onPlayAgain} />
            <Button label="Změnit nastavení" variant="ghost" onPress={onNewSetup} />
          </>
        ) : (
          <Button label="Další kolo" emoji="🎲" onPress={onNextRound} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space(5),
    paddingTop: space(4),
    paddingBottom: space(3),
    gap: space(1.5),
  },
  winnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    marginHorizontal: space(5),
    marginBottom: space(3),
    padding: space(4),
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
  },
  winnerEmoji: {
    fontSize: 30,
  },
  winnerText: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
  },
  content: {
    paddingHorizontal: space(5),
    paddingBottom: space(5),
    gap: space(2.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    padding: space(4),
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  rowFirst: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  rank: {
    fontSize: 26,
    width: 40,
    textAlign: 'center',
    fontWeight: '900',
    color: colors.inkSoft,
  },
  rowMain: {
    flex: 1,
    gap: space(0.5),
  },
  rowName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
  },
  rowDelta: {
    fontSize: 13,
    color: colors.inkSoft,
    fontWeight: '600',
  },
  rowTotal: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
  },
  footer: {
    padding: space(4),
    gap: space(2),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
