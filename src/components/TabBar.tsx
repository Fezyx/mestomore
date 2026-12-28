import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import { TabKey } from '../types';

type Tab = { key: TabKey; label: string; emoji: string };

const TABS: Tab[] = [
  { key: 'losovani', label: 'Losování', emoji: '🎲' },
  { key: 'vylosovana', label: 'Vylosovaná', emoji: '🔤' },
  { key: 'papiry', label: 'Příprava hry', emoji: '🖨️' },
  { key: 'sdilet', label: 'Sdílet', emoji: '📱' },
];

type Props = {
  active: TabKey;
  onChange: (tab: TabKey) => void;
  /** počet vylosovaných písmen (štítek u záložky) */
  drawnCount: number;
};

export function TabBar({ active, onChange, drawnCount }: Props) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.label}
            onPress={() => onChange(tab.key)}
            style={({ pressed }) => [
              styles.item,
              selected ? styles.itemActive : null,
              pressed ? styles.pressed : null,
            ]}
          >
            <Text style={styles.emoji}>{tab.emoji}</Text>
            <Text style={[styles.label, selected ? styles.labelActive : null]} numberOfLines={1}>
              {tab.label}
            </Text>
            {tab.key === 'vylosovana' && drawnCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{drawnCount}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: space(2),
    padding: space(2.5),
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: space(2),
    borderRadius: radius.md,
  },
  itemActive: {
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    opacity: 0.7,
  },
  emoji: {
    fontSize: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.inkSoft,
  },
  labelActive: {
    color: colors.primary,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.onPrimary,
    fontSize: 11,
    fontWeight: '900',
  },
});
