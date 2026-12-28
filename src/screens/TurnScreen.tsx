import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { Screen } from '../components/Screen';
import { colors, radius, space, text } from '../theme';
import { Category } from '../types';

type Props = {
  playerName: string;
  letter: string;
  roundNumber: number;
  totalRounds: number;
  categories: Category[];
  answers: Record<string, string>;
  seconds: number;
  onChangeAnswer: (categoryId: string, value: string) => void;
  onDone: () => void;
  onTimeUp: () => void;
};

function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TurnScreen({
  playerName,
  letter,
  roundNumber,
  totalRounds,
  categories,
  answers,
  seconds,
  onChangeAnswer,
  onDone,
  onTimeUp,
}: Props) {
  const [remaining, setRemaining] = useState(seconds);
  const expiredRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining > 0 || expiredRef.current) return;
    expiredRef.current = true;
    onTimeUp();
  }, [remaining, onTimeUp]);

  const low = remaining <= 10;
  const filled = categories.filter((c) => (answers[c.id] ?? '').trim().length > 0).length;

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LetterBadge letter={letter} size="md" />
            <View>
              <Text style={styles.playerName} numberOfLines={1}>
                {playerName}
              </Text>
              <Text style={text.small}>
                Kolo {roundNumber} z {totalRounds}
              </Text>
            </View>
          </View>
          <View style={[styles.timer, low ? styles.timerLow : null]}>
            <Text style={[styles.timerText, low ? styles.timerTextLow : null]}>
              {formatTime(remaining)}
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              low ? styles.progressFillLow : null,
              { width: `${Math.max(0, Math.min(1, remaining / seconds)) * 100}%` },
            ]}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {categories.map((category) => (
            <View key={category.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.cardEmoji}>{category.emoji}</Text>
                <Text style={styles.cardLabel}>{category.label}</Text>
              </View>
              <TextInput
                value={answers[category.id] ?? ''}
                onChangeText={(value) => onChangeAnswer(category.id, value)}
                placeholder={`Na ${letter}…`}
                placeholderTextColor={colors.muted}
                style={styles.input}
                autoCapitalize="words"
                autoCorrect={false}
                spellCheck={false}
                maxLength={24}
                returnKeyType="done"
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerInfo}>
            Vyplněno {filled} z {categories.length}
          </Text>
          <Button label="Mám hotovo" emoji="✅" onPress={onDone} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space(5),
    paddingTop: space(4),
    paddingBottom: space(3),
    gap: space(3),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    flexShrink: 1,
  },
  playerName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
  timer: {
    minWidth: 96,
    paddingVertical: space(2),
    paddingHorizontal: space(3),
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
  },
  timerLow: {
    backgroundColor: colors.dangerSoft,
  },
  timerText: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.primary,
  },
  timerTextLow: {
    color: colors.danger,
  },
  progressTrack: {
    height: 8,
    marginHorizontal: space(5),
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  progressFillLow: {
    backgroundColor: colors.danger,
  },
  content: {
    padding: space(5),
    gap: space(3),
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space(4),
    gap: space(2.5),
    borderWidth: 2,
    borderColor: colors.border,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
  },
  cardEmoji: {
    fontSize: 22,
  },
  cardLabel: {
    ...text.label,
    color: colors.ink,
  },
  input: {
    height: 54,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    paddingHorizontal: space(4),
    fontSize: 19,
    fontWeight: '600',
    color: colors.ink,
  },
  footer: {
    padding: space(4),
    gap: space(2),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerInfo: {
    ...text.small,
    textAlign: 'center',
    fontWeight: '700',
  },
});
