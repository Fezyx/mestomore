import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, space } from '../theme';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  emoji?: string;
};

export function Chip({ label, selected, onPress, emoji }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.unselected,
        pressed ? styles.pressed : null,
      ]}
    >
      <Text style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}>
        {emoji ? `${emoji} ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: space(2.5),
    paddingHorizontal: space(4),
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  unselected: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
  labelSelected: {
    color: colors.onPrimary,
  },
  labelUnselected: {
    color: colors.inkSoft,
  },
});
