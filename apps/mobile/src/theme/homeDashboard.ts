import {colors} from './tokens';

/** Home-specific accents built on the shared Royal Indigo mobile theme. */
export const homeColors = {
  background: colors.background,
  surface: colors.surface,
  border: colors.border,
  hero: colors.primary,
  onHero: colors.onPrimary,
  heroSecondary: colors.onPrimaryMuted,
  progressTrack: colors.border,
  chartTrack: colors.primarySoft,
  chartBar: colors.chartBar,
  badgeText: '#3730A3',
  budgetIconBackground: '#FCE7F3',
  budgetIcon: '#EC4899',
  savingsIconBackground: '#EEF2FF',
  savingsIcon: '#4F46E5',
  text: colors.text,
  textMuted: colors.textMuted,
  quickActionBackground: colors.primarySoft,
} as const;
