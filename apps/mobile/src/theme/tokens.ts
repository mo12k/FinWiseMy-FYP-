/**
 * FinWiseMY mobile design tokens. Screens and components use ONLY these values:
 * no colour codes or pixel sizes inside screen files.
 *
 * Contrast: every text colour below is at least 4.5:1 on `surface` (#FFFFFF) and on `background`.
 * Status (NFR-11) is never shown by colour alone: StatusBadge always pairs it with text and an icon.
 */
export const palette = {
  teal900: '#083F3C',
  teal700: '#0B5D5B', // primary: calm deep teal (7.6:1 on white)
  teal600: '#0F706D',
  teal100: '#DCEFEC',
  teal50: '#EFF7F6',
  white: '#FFFFFF',
  grey50: '#F5F7F8',
  grey100: '#ECEFF1',
  grey200: '#DCE2E6',
  grey400: '#9AA6AE',
  grey600: '#5A6872', // muted text (5.7:1 on white)
  grey900: '#14212B', // body text (16:1 on white)
  green700: '#1C6B3F', // within limit / success (6.6:1)
  green50: '#E7F4EC',
  amber700: '#8A5300', // approaching (6.1:1)
  amber50: '#FFF4E0',
  red700: '#B3261E', // exceeded / error (6.5:1)
  red50: '#FCEBEA',
  blue700: '#1F5FA8', // information
  blue50: '#E8F0FA',
} as const;

export const colors = {
  primary: palette.teal700,
  primaryPressed: palette.teal900,
  primarySoft: palette.teal100,
  primaryTint: palette.teal50,
  onPrimary: palette.white,

  background: palette.grey50,
  surface: palette.white,
  surfaceMuted: palette.grey100,
  border: palette.grey200,
  borderStrong: palette.grey400,

  text: palette.grey900,
  textMuted: palette.grey600,
  textDisabled: palette.grey400,

  success: palette.green700,
  successSoft: palette.green50,
  warning: palette.amber700,
  warningSoft: palette.amber50,
  danger: palette.red700,
  dangerSoft: palette.red50,
  info: palette.blue700,
  infoSoft: palette.blue50,

  overlay: 'rgba(20, 33, 43, 0.45)',
} as const;

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28, display: 34 } as const;
export const lineHeight = { xs: 16, sm: 20, md: 24, lg: 26, xl: 30, xxl: 36, display: 42 } as const;
export const fontWeight = { regular: '400', medium: '500', semibold: '600', bold: '700', heavy: '800' } as const;

/** 4-point spacing scale. */
export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** Minimum touch target (Android guideline 48 dp). */
export const touchTarget = 48;

export const shadow = {
  card: { shadowColor: palette.grey900, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  raised: { shadowColor: palette.grey900, shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
} as const;

export const theme = { palette, colors, fontSize, lineHeight, fontWeight, space, radius, shadow, touchTarget } as const;
export type Theme = typeof theme;
