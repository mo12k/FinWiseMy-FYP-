import React, {PropsWithChildren} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {colors, radius, space, touchTarget} from '../theme/tokens';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

/** One tappable row of a menu or settings list (icon, title, optional second line, chevron). */
export function SettingsRow({icon, title, subtitle, onPress, value}: {icon: IconName; title: string; subtitle?: string; value?: string; onPress: () => void}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      style={({pressed}) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.rowIcon}><Icon name={icon} size={20} color={colors.primary} /></View>
      <View style={styles.rowText}>
        <AppText variant="label">{title}</AppText>
        {subtitle ? <AppText variant="caption" tone="muted">{subtitle}</AppText> : null}
      </View>
      {value ? <AppText tone="muted" style={styles.rowValue}>{value}</AppText> : null}
      <Icon name="chevronRight" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

/** Label on the left, value on the right. Used for read-only details. */
export function DetailRow({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.detail}>
      <AppText tone="muted" style={styles.detailLabel}>{label}</AppText>
      <AppText variant="label" style={styles.detailValue}>{value}</AppText>
    </View>
  );
}

/** Marks a shortcut that exists only while the placeholder answers (it disappears when the API is connected). */
export function DemoShortcut({title = 'Demo only', children}: PropsWithChildren<{title?: string}>) {
  return (
    <View style={styles.demo}>
      <AppText variant="caption" tone="muted">{title.toUpperCase()}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {minHeight: touchTarget + 8, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm},
  rowPressed: {backgroundColor: colors.primaryTint},
  rowIcon: {width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  rowText: {flex: 1, gap: 2},
  rowValue: {maxWidth: '40%'},
  detail: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.border},
  detailLabel: {flex: 1},
  detailValue: {flex: 1.4, textAlign: 'right'},
  demo: {gap: space.xs, padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.surfaceMuted},
});
