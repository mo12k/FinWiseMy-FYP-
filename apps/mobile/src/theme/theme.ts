import {DefaultTheme} from '@react-navigation/native';
import {colors as tokens} from './tokens';

/**
 * LEGACY colour names used by the screens that have not been restyled yet.
 * They now point at the design tokens (theme/tokens.ts), so every screen shares one palette.
 * New screens import from './tokens' and the components in src/components.
 */
export const colors = {
  background: tokens.background, surface: tokens.surface, ink: tokens.text, muted: tokens.textMuted,
  primary: tokens.primary, primaryDark: tokens.primaryPressed, primaryPressed: tokens.primaryPressed, primarySoft: tokens.primarySoft, primaryTint: tokens.primaryTint, secondaryAccent: tokens.secondaryAccent, accentLight: tokens.accentLight, chartBar: tokens.chartBar, onPrimaryMuted: tokens.onPrimaryMuted, dangerSoft: tokens.dangerSoft, warm: tokens.primarySoft,
  warning: tokens.warning, warningSoft: tokens.warningSoft, danger: tokens.danger, border: tokens.border, borderStrong: tokens.borderStrong, success: tokens.success, successSoft: tokens.successSoft,
  wallet: tokens.primary, walletHighlight: tokens.secondaryAccent, transactionIn: tokens.income, transactionOut: tokens.expense,
};

export const navigationTheme = {
  ...DefaultTheme,
  colors: {...DefaultTheme.colors, background: tokens.background, card: tokens.surface, text: tokens.text, border: tokens.border, primary: tokens.primary},
};
