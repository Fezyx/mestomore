import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, space } from '../theme';

type Props = {
  letter: string;
  size?: 'md' | 'lg' | 'xl' | 'xxl';
  style?: ViewStyle;
};

const SIZES = {
  md: { fontSize: 28, box: 56 },
  lg: { fontSize: 44, box: 84 },
  xl: { fontSize: 88, box: 150 },
  xxl: { fontSize: 116, box: 200 },
};

/** Kolečko s vylosovaným písmenem. */
export function LetterBadge({ letter, size = 'md', style }: Props) {
  const { fontSize, box } = SIZES[size];
  return (
    <View
      style={[
        styles.box,
        { width: box, height: box, borderRadius: radius.lg },
        style,
      ]}
    >
      <Text style={[styles.letter, { fontSize }]}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space(1),
  },
  letter: {
    color: colors.onPrimary,
    fontWeight: '900',
  },
});
