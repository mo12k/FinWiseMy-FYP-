import {DefaultTheme} from '@react-navigation/native';
import {colors as tokens, palette} from './tokens';

/**
 * LEGACY colour names used by the screens that have not been restyled yet.
 * They now point at the design tokens (theme/tokens.ts), so every screen shares one palette.
 * New screens import from './tokens' and the components in src/components.
 */
export const colors = {
  background: tokens.background, surface: tokens.surface, ink: tokens.text, muted: tokens.textMuted,
  primary: tokens.primary, primaryDark: tokens.primaryPressed, primarySoft: tokens.primarySoft, dangerSoft: tokens.dangerSoft, warm: tokens.warningSoft,
  warning: tokens.warning, warningSoft: tokens.warningSoft, danger: tokens.danger, border: tokens.border, success: tokens.success,
  wallet: palette.teal900, walletHighlight: palette.teal600, transactionIn: tokens.success, transactionOut: tokens.danger,
};

export const navigationTheme = {
  ...DefaultTheme,
  colors: {...DefaultTheme.colors, background: tokens.background, card: tokens.surface, text: tokens.text, border: tokens.border, primary: tokens.primary},
};
