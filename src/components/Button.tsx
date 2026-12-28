import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { cardShadow, colors, radius, space } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  emoji?: string;
  style?: ViewStyle;
};

const BACKGROUNDS: Record<Variant, string> = {
  primary: colors.primary,
  secondary: colors.surfaceAlt,
  ghost: 'transparent',
  danger: colors.dangerSoft,
};

const FOREGROUNDS: Record<Variant, string> = {
  primary: colors.onPrimary,
  secondary: colors.primary,
  ghost: colors.inkSoft,
  danger: colors.danger,
};

export function Button({ label, onPress, variant = 'primary', disabled, emoji, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: BACKGROUNDS[variant] },
        variant === 'primary' && !disabled ? cardShadow : null,
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      <Text style={[styles.label, { color: FOREGROUNDS[variant] }]} numberOfLines={1}>
        {emoji ? `${emoji}  ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingHorizontal: space(6),
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
