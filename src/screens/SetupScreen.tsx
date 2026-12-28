import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Screen } from '../components/Screen';
import {
  CATEGORY_CATALOG,
  DEFAULT_CATEGORY_IDS,
  ROUND_COUNT_OPTIONS,
  ROUND_SECONDS_OPTIONS,
} from '../game/data';
import { newId } from '../game/logic';
import { colors, radius, space, text } from '../theme';
import { GameConfig, Player } from '../types';

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 8;

type Props = {
  initialConfig?: GameConfig;
  onStart: (config: GameConfig) => void;
};

function makePlayer(): Player {
  return { id: newId('p'), name: '' };
}

export function SetupScreen({ initialConfig, onStart }: Props) {
  const [players, setPlayers] = useState<Player[]>(() =>
    initialConfig && initialConfig.players.length >= MIN_PLAYERS
      ? initialConfig.players
      : [makePlayer(), makePlayer()],
  );
  const [categoryIds, setCategoryIds] = useState<string[]>(
    initialConfig?.categoryIds ?? DEFAULT_CATEGORY_IDS,
  );
  const [roundSeconds, setRoundSeconds] = useState(initialConfig?.roundSeconds ?? 90);
  const [totalRounds, setTotalRounds] = useState(initialConfig?.totalRounds ?? 3);

  const renamePlayer = (id: string, name: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  };

  const addPlayer = () => {
    setPlayers((prev) => (prev.length >= MAX_PLAYERS ? prev : [...prev, makePlayer()]));
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => (prev.length <= MIN_PLAYERS ? prev : prev.filter((p) => p.id !== id)));
  };

  const toggleCategory = (id: string) => {
    setCategoryIds((prev) => {
      if (prev.includes(id)) {
        return prev.length <= 1 ? prev : prev.filter((c) => c !== id);
      }
      return [...prev, id];
    });
  };

  const start = () => {
    const named = players.map((p, i) => ({
      ...p,
      name: p.name.trim() || `Hráč ${i + 1}`,
    }));
    onStart({ players: named, categoryIds, roundSeconds, totalRounds });
  };

  const canStart = players.length >= MIN_PLAYERS && categoryIds.length > 0;
  const selectedCategories = CATEGORY_CATALOG.filter((c) => categoryIds.includes(c.id));

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <Text style={styles.heroEmoji}>🏙️ 🧑 🦁 📦</Text>
            <Text style={text.h1}>Město, jméno,{'\n'}zvíře, věc</Text>
            <Text style={styles.heroSub}>
              Vylosuje se písmeno, každý hráč vyplní kategorie, pak se body sečtou.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={text.label}>Hráči</Text>
            {players.map((player, index) => (
              <View key={player.id} style={styles.playerRow}>
                <View style={styles.playerIndex}>
                  <Text style={styles.playerIndexText}>{index + 1}</Text>
                </View>
                <TextInput
                  value={player.name}
                  onChangeText={(value) => renamePlayer(player.id, value)}
                  placeholder={`Hráč ${index + 1}`}
                  placeholderTextColor={colors.muted}
                  style={styles.playerInput}
                  maxLength={18}
                  autoCorrect={false}
                  returnKeyType="done"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Odebrat hráče ${index + 1}`}
                  onPress={() => removePlayer(player.id)}
                  disabled={players.length <= MIN_PLAYERS}
                  style={({ pressed }) => [
                    styles.removeButton,
                    players.length <= MIN_PLAYERS ? styles.removeDisabled : null,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Text style={styles.removeText}>✕</Text>
                </Pressable>
              </View>
            ))}
            <Button
              label="Přidat hráče"
              emoji="＋"
              variant="secondary"
              onPress={addPlayer}
              disabled={players.length >= MAX_PLAYERS}
              style={styles.addButton}
            />
          </View>

          <View style={styles.section}>
            <Text style={text.label}>Kategorie</Text>
            <View style={styles.chips}>
              {CATEGORY_CATALOG.map((category) => (
                <Chip
                  key={category.id}
                  label={category.label}
                  emoji={category.emoji}
                  selected={categoryIds.includes(category.id)}
                  onPress={() => toggleCategory(category.id)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={text.label}>Čas na kolo</Text>
            <View style={styles.chips}>
              {ROUND_SECONDS_OPTIONS.map((seconds) => (
                <Chip
                  key={seconds}
                  label={`${seconds} s`}
                  selected={roundSeconds === seconds}
                  onPress={() => setRoundSeconds(seconds)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={text.label}>Počet kol</Text>
            <View style={styles.chips}>
              {ROUND_COUNT_OPTIONS.map((count) => (
                <Chip
                  key={count}
                  label={`${count} kolo`}
                  selected={totalRounds === count}
                  onPress={() => setTotalRounds(count)}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerInfo}>
            {players.length} hráči · {selectedCategories.length} kategorií · {totalRounds} kolo
          </Text>
          <Button label="Začít hru" emoji="🚀" onPress={start} disabled={!canStart} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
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
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2.5),
  },
  playerIndex: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerIndexText: {
    fontWeight: '800',
    color: colors.primary,
    fontSize: 15,
  },
  playerInput: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: space(4),
    fontSize: 17,
    color: colors.ink,
  },
  removeButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeDisabled: {
    opacity: 0.3,
  },
  removeText: {
    color: colors.danger,
    fontWeight: '900',
    fontSize: 16,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  addButton: {
    minHeight: 48,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(2),
  },
  footer: {
    padding: space(4),
    gap: space(2),
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerInfo: {
    ...text.small,
    textAlign: 'center',
    fontWeight: '700',
  },
});
