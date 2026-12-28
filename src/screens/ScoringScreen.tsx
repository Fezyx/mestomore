import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { Screen } from '../components/Screen';
import { colors, radius, space, text } from '../theme';
import { Category, CategoryResult } from '../types';

type Props = {
  category: Category;
  categoryIndex: number;
  categoryCount: number;
  letter: string;
  roundNumber: number;
  results: CategoryResult[];
  onToggle: (playerId: string) => void;
  onNext: () => void;
  onBack: () => void;
};

const POINTS_LABEL = {
  unique: '10 b',
  shared: '5 b',
  invalid: '0 b',
  empty: '–',
};

export function ScoringScreen({
  category,
  categoryIndex,
  categoryCount,
  letter,
  roundNumber,
  results,
  onToggle,
  onNext,
  onBack,
}: Props) {
  const isLast = categoryIndex === categoryCount - 1;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={text.label}>
            Kolo {roundNumber} · Kategorie {categoryIndex + 1} z {categoryCount}
          </Text>
          <LetterBadge letter={letter} size="md" />
        </View>
        <Text style={text.h2}>
          {category.emoji} {category.label}
        </Text>
        <Text style={styles.hint}>
          Klepni na odpověď, která neplatí. Stejná slova mají 5 bodů, unikátní 10.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {results.map((result) => {
          const isEmpty = result.status === 'empty';
          const isInvalid = result.status === 'invalid';
          return (
            <Pressable
              key={result.playerId}
              accessibilityRole="button"
              accessibilityLabel={`Odpověď hráče ${result.playerName}: ${result.text || 'prázdné'}`}
              onPress={() => (isEmpty ? undefined : onToggle(result.playerId))}
              style={({ pressed }) => [
                styles.card,
                result.status === 'unique' ? styles.cardUnique : null,
                result.status === 'shared' ? styles.cardShared : null,
                isInvalid ? styles.cardInvalid : null,
                isEmpty ? styles.cardEmpty : null,
                pressed && !isEmpty ? styles.pressed : null,
              ]}
            >
              <View style={styles.cardLeft}>
                <Text style={styles.cardPlayer} numberOfLines={1}>
                  {result.playerName}
                </Text>
                <Text
                  style={[
                    styles.cardAnswer,
                    isInvalid ? styles.answerInvalid : null,
                    isEmpty ? styles.answerEmpty : null,
                  ]}
                  numberOfLines={2}
                >
                  {isEmpty ? '—' : result.text}
                </Text>
                {result.status === 'shared' ? (
                  <Text style={styles.sharedNote}>stejné slovo u víc hráčů</Text>
                ) : null}
              </View>
              <Text
                style={[
                  styles.points,
                  result.status === 'unique' ? styles.pointsUnique : null,
                  result.status === 'shared' ? styles.pointsShared : null,
                  isInvalid ? styles.pointsInvalid : null,
                ]}
              >
                {POINTS_LABEL[result.status]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {categoryIndex > 0 ? (
          <Button label="Zpět" variant="ghost" onPress={onBack} style={styles.backButton} />
        ) : null}
        <Button
          label={isLast ? 'Vyhodnotit kolo' : 'Další kategorii'}
          emoji={isLast ? '🏁' : '→'}
          onPress={onNext}
          style={styles.nextButton}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space(5),
    paddingTop: space(4),
    paddingBottom: space(3),
    gap: space(2),
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hint: {
    ...text.small,
    lineHeight: 18,
  },
  content: {
    paddingHorizontal: space(5),
    paddingBottom: space(5),
    gap: space(3),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space(3),
    padding: space(4),
    borderRadius: radius.md,
    borderWidth: 2,
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  cardUnique: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  cardShared: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  cardInvalid: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
  },
  cardEmpty: {
    opacity: 0.55,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  cardLeft: {
    flex: 1,
    gap: space(1),
  },
  cardPlayer: {
    ...text.label,
  },
  cardAnswer: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  answerInvalid: {
    textDecorationLine: 'line-through',
    color: colors.danger,
  },
  answerEmpty: {
    color: colors.muted,
  },
  sharedNote: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  points: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.muted,
    minWidth: 56,
    textAlign: 'right',
  },
  pointsUnique: {
    color: colors.success,
  },
  pointsShared: {
    color: '#B77800',
  },
  pointsInvalid: {
    color: colors.danger,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    padding: space(4),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  backButton: {
    minHeight: 56,
    paddingHorizontal: space(4),
  },
  nextButton: {
    flex: 1,
  },
});
