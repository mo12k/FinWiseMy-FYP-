import React, {PropsWithChildren} from 'react';
import {StyleSheet, Text, TextProps} from 'react-native';
import {colors, fontSize, fontWeight, lineHeight} from '../theme/tokens';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption';
type Tone = 'default' | 'muted' | 'primary' | 'danger' | 'success' | 'warning' | 'onPrimary';

/** All text in the app goes through this, so sizes and colours come from the theme. */
export function AppText({variant = 'body', tone = 'default', center, children, style, ...rest}: PropsWithChildren<TextProps & {variant?: Variant; tone?: Tone; center?: boolean}>) {
  return <Text {...rest} style={[styles[variant], toneStyles[tone], center && styles.center, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  display: {fontSize: fontSize.display, lineHeight: lineHeight.display, fontWeight: fontWeight.heavy, letterSpacing: -0.5},
  title: {fontSize: fontSize.xxl, lineHeight: lineHeight.xxl, fontWeight: fontWeight.bold, letterSpacing: -0.3},
  heading: {fontSize: fontSize.lg, lineHeight: lineHeight.lg, fontWeight: fontWeight.semibold},
  body: {fontSize: fontSize.md, lineHeight: lineHeight.md, fontWeight: fontWeight.regular},
  label: {fontSize: fontSize.sm, lineHeight: lineHeight.sm, fontWeight: fontWeight.semibold},
  caption: {fontSize: fontSize.xs, lineHeight: lineHeight.xs, fontWeight: fontWeight.medium},
  center: {textAlign: 'center'},
});

const toneStyles = StyleSheet.create({
  default: {color: colors.text},
  muted: {color: colors.textMuted},
  primary: {color: colors.primary},
  danger: {color: colors.danger},
  success: {color: colors.success},
  warning: {color: colors.warning},
  onPrimary: {color: colors.onPrimary},
});
