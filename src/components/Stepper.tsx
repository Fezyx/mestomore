import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, text } from '../theme';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  hint?: string;
  onChange: (value: number) => void;
};

/** Číselný krokovač s tlačítky − / + (počet papírů, počet řádků…). */
export function Stepper({ label, value, min, max, hint, onChange }: Props) {
  const canDecrease = value > min;
  const canIncrease = value < max;

  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Snížit ${label}`}
          onPress={() => onChange(Math.max(min, value - 1))}
          disabled={!canDecrease}
          style={({ pressed }) => [
            styles.button,
            !canDecrease ? styles.disabled : null,
            pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.buttonText}>−</Text>
        </Pressable>
        <Text style={styles.value}>{value}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Zvýšit ${label}`}
          onPress={() => onChange(Math.min(max, value + 1))}
          disabled={!canIncrease}
          style={({ pressed }) => [
            styles.button,
            !canIncrease ? styles.disabled : null,
            pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(2),
  },
  labels: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...text.body,
    fontWeight: '700',
  },
  hint: text.small,
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(1),
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  disabled: {
    opacity: 0.35,
  },
  buttonText: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.primary,
  },
  value: {
    minWidth: 34,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
  },
});
