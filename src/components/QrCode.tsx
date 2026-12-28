import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { makeQrMatrix } from '../game/share';
import { colors } from '../theme';

const DARK = colors.ink;
const LIGHT = '#FFFFFF';

type Props = {
  /** text, který má QR kód nést (typicky odkaz) */
  value: string;
  /** hrana jednoho modulu v px */
  moduleSize?: number;
  /** šířka tichého okraje v modulech (standard QR chce aspoň 4) */
  quiet?: number;
};

/** QR kód vykreslený jako mřížka čtverečků – funguje na webu i v nativní appce bez další knihovny. */
export function QrCode({ value, moduleSize = 6, quiet = 4 }: Props) {
  const qr = useMemo(() => makeQrMatrix(value), [value]);
  const side = qr.size * moduleSize;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`QR kód s odkazem ${value}`}
      style={[styles.frame, { padding: quiet * moduleSize }]}
    >
      <View style={{ width: side, height: side }}>
        {qr.rows.map((row, y) => (
          <View key={y} style={styles.row}>
            {row.map((dark, x) => (
              <View
                key={x}
                style={{
                  width: moduleSize,
                  height: moduleSize,
                  backgroundColor: dark ? DARK : LIGHT,
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    backgroundColor: LIGHT,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
  },
});
