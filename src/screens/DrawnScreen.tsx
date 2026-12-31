import { useEffect } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { LetterBadge } from '../components/LetterBadge';
import { pickCategories } from '../game/data';
import { getWordSuggestions } from '../game/words';
import { colors, radius, space, text } from '../theme';

type Props = {
  /** vylosovaná písmena (v pořadí losování) */
  drawn: string[];
  /** kategorie vybrané na záložce Papíry */
  categoryIds: string[];
  /** otevřené písmeno (detail se slovy), null = seznam */
  selectedLetter: string | null;
  onSelectLetter: (letter: string | null) => void;
  onGoDraw: () => void;
};

export function DrawnScreen({
  drawn,
  categoryIds,
  selectedLetter,
  onSelectLetter,
  onGoDraw,
}: Props) {
  const categories = pickCategories(categoryIds);

  // Android tlačítko Zpět vrací z detailu písmene na seznam (na webu ho řeší prohlížeč).
  useEffect(() => {
    if (!selectedLetter || Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onSelectLetter(null);
      return true;
    });
    return () => sub.remove();
  }, [selectedLetter, onSelectLetter]);

  if (selectedLetter) {
    return (
      <View style={styles.flex}>
        <View style={styles.detailHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zpět na seznam písmen"
            onPress={() => onSelectLetter(null)}
            style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : null]}
          >
            <Text style={styles.backText}>‹ Zpět</Text>
          </Pressable>
          <LetterBadge letter={selectedLetter} size="md" />
          <View style={styles.detailTitles}>
            <Text style={text.h2}>Písmeno {selectedLetter}</Text>
            <Text style={text.small}>náhodný výběr slov podle kategorií</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {categories.map((category) => {
            const words = getWordSuggestions(category.id, selectedLetter);
            return (
              <View key={category.id} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {category.emoji}  {category.label}
                </Text>
                {words.length > 0 ? (
                  <View style={styles.words}>
                    {words.map((word) => (
                      <View key={word} style={styles.wordChip}>
                        <Text style={styles.wordText}>{word}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyWords}>Pro tohle písmeno nemáme slova.</Text>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  if (drawn.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyEmoji}>🔤</Text>
        <Text style={text.h2}>Zatím nic</Text>
        <Text style={styles.emptyText}>
          Vylosuj první písmeno a tady se pak objeví slova pro každou kategorii.
        </Text>
        <Button label="Jít losovat" emoji="🎲" onPress={onGoDraw} style={styles.emptyButton} />
      </View>
    );
  }

  const newestFirst = [...drawn].reverse();

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={text.h1}>Vylosovaná písmena</Text>
        <Text style={styles.heroSub}>
          Klikni na písmeno a uvidíš náhodný výběr slov pro každou kategorii.
        </Text>
      </View>

      <View style={styles.tiles}>
        {newestFirst.map((letter) => (
          <Pressable
            key={letter}
            accessibilityRole="button"
            accessibilityLabel={`Písmeno ${letter} – zobrazit slova`}
            onPress={() => onSelectLetter(letter)}
            style={({ pressed }) => [styles.tile, pressed ? styles.pressed : null]}
          >
            <LetterBadge letter={letter} size="md" />
            <Text style={styles.tileCaption}>slova ›</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(3),
  },
  tile: {
    alignItems: 'center',
    gap: space(1),
    padding: space(2),
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  tileCaption: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.inkSoft,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingHorizontal: space(5),
    paddingTop: space(4),
  },
  backButton: {
    paddingVertical: space(2),
    paddingRight: space(2),
  },
  backText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primary,
  },
  detailTitles: {
    flex: 1,
    gap: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    padding: space(4),
    gap: space(3),
  },
  cardTitle: {
    ...text.h3,
  },
  words: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(2),
  },
  wordChip: {
    paddingVertical: space(1.5),
    paddingHorizontal: space(3),
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  wordText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  emptyWords: {
    ...text.small,
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(3),
    padding: space(6),
  },
  emptyEmoji: {
    fontSize: 44,
  },
  emptyText: {
    ...text.small,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyButton: {
    marginTop: space(2),
    alignSelf: 'stretch',
  },
});
