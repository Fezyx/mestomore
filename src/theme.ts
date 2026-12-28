import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  bg: '#F5F2FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEBFF',
  ink: '#1C1738',
  inkSoft: '#6B6690',
  border: '#E3DDF8',
  primary: '#6C4DF6',
  primaryPressed: '#5638D8',
  primarySoft: '#EBE6FF',
  onPrimary: '#FFFFFF',
  accent: '#FFB020',
  accentSoft: '#FFF3D6',
  success: '#159A6B',
  successSoft: '#E1F6EE',
  danger: '#DC3F45',
  dangerSoft: '#FDEAEA',
  muted: '#B9B4D4',
  shadow: '#2B1C6E',
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  pill: 999,
};

/** spacing helper: space(4) === 16 */
export const space = (n: number) => n * 4;

export const cardShadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  default: { elevation: 3 },
}) as ViewStyle;

export const text = {
  h1: { fontSize: 30, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 } as TextStyle,
  h2: { fontSize: 22, fontWeight: '800', color: colors.ink } as TextStyle,
  h3: { fontSize: 18, fontWeight: '700', color: colors.ink } as TextStyle,
  body: { fontSize: 16, color: colors.ink } as TextStyle,
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.inkSoft,
    letterSpacing: 1,
    textTransform: 'uppercase',
  } as TextStyle,
  small: { fontSize: 13, color: colors.inkSoft } as TextStyle,
};
