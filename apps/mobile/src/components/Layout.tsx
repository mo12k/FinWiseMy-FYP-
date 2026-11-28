import React, {PropsWithChildren} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors, radius, space} from '../theme/tokens';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

/** Page frame: safe area, keyboard-aware scrolling and the standard page padding. */
export function AppScreen({children, footer, safeTop = false}: PropsWithChildren<{footer?: React.ReactNode; safeTop?: boolean}>) {
  return (
    <SafeAreaView style={styles.safe} edges={safeTop ? ['top', 'bottom'] : ['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Screen heading: optional icon badge, title and one-line explanation. */
export function Header({title, subtitle, icon}: {title: string; subtitle?: string; icon?: IconName}) {
  return (
    <View style={styles.header}>
      {icon ? <View style={styles.headerIcon}><Icon name={icon} size={24} color={colors.primary} /></View> : null}
      <AppText variant="title" accessibilityRole="header">{title}</AppText>
      {subtitle ? <AppText tone="muted">{subtitle}</AppText> : null}
    </View>
  );
}

/** Vertical group of form fields with even spacing. */
export function FormSection({children}: PropsWithChildren) {
  return <View style={styles.section}>{children}</View>;
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.background},
  flex: {flex: 1},
  content: {flexGrow: 1, paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xxl, gap: space.xl},
  footer: {paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, gap: space.xs},
  header: {gap: space.xs},
  headerIcon: {width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs},
  section: {gap: space.lg},
});
