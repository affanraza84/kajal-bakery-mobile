import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const Palette = {
  light: {
    background: '#FAF7F2',
    surface: '#FFFFFF',
    surfaceMuted: '#F3ECE1',
    text: '#2C1E16',
    textSecondary: '#6F5A4E',
    textMuted: '#9A867A',
    primary: '#B85D3B',
    primaryPressed: '#9E4B2D',
    primaryText: '#FFFFFF',
    accent: '#D4A373',
    accentSoft: '#F7EDE2',
    border: '#E6DDD0',
    success: '#2E7D32',
    successSoft: '#E8F5E9',
    warning: '#C77700',
    warningSoft: '#FFF3E0',
    error: '#C62828',
    errorSoft: '#FFEBEE',
    overlay: 'rgba(44, 30, 22, 0.45)',
  },
  dark: {
    background: '#181310',
    surface: '#241D18',
    surfaceMuted: '#2F2620',
    text: '#F7F1E8',
    textSecondary: '#C5B6AA',
    textMuted: '#8E7F74',
    primary: '#D47B58',
    primaryPressed: '#B85D3B',
    primaryText: '#181310',
    accent: '#D4A373',
    accentSoft: '#352920',
    border: '#3C3028',
    success: '#66BB6A',
    successSoft: '#1B331E',
    warning: '#FFA726',
    warningSoft: '#382914',
    error: '#EF5350',
    errorSoft: '#3B1B1B',
    overlay: 'rgba(0, 0, 0, 0.65)',
  },
} as const;

export type ThemeColors = {
  [K in keyof typeof Palette.light]: string;
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Typography: Record<
  'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyMedium' | 'caption' | 'label' | 'mono',
  TextStyle
> = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  h3: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  mono: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    fontFamily: Platform.select({ ios: 'ui-monospace', android: 'monospace', default: 'monospace' }),
  },
};

export const Layout = {
  screenPadding: Spacing.lg,
  sectionGap: Spacing.xl,
  cardPadding: Spacing.lg,
  cardGap: Spacing.md,
  itemGap: Spacing.sm,
  listBottomPadding: Spacing.xxl,
} as const;

export const ButtonDimensions = {
  sm: {
    minHeight: 36,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  md: {
    minHeight: 46,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  lg: {
    minHeight: 52,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
  },
} as const;

export const InputDimensions = {
  minHeight: 48,
  paddingHorizontal: 14,
  paddingVertical: Spacing.md,
} as const;

export const IconSizes = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  hero: 48,
} as const;

export const ImageSizes = {
  thumbnail: 76,
  cardAspectRatio: 1,
  heroAspectRatio: 1,
} as const;

export const Shadows: Record<'sm' | 'md' | 'lg', ViewStyle> = {
  sm: Platform.select({
    ios: {
      shadowColor: '#2C1E16',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: { elevation: 2 },
    default: {},
  }) as ViewStyle,
  md: Platform.select({
    ios: {
      shadowColor: '#2C1E16',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
    },
    android: { elevation: 4 },
    default: {},
  }) as ViewStyle,
  lg: Platform.select({
    ios: {
      shadowColor: '#2C1E16',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 18,
    },
    android: { elevation: 8 },
    default: {},
  }) as ViewStyle,
};
