import React, {PropsWithChildren} from 'react';
import {Modal, Pressable, StyleSheet, View} from 'react-native';
import {colors, radius, shadow, space} from '../theme/tokens';
import {AppText} from './AppText';
import {Button} from './Button';
import {Icon, IconName} from './Icon';

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneLook: Record<Tone, {text: string; background: string; icon: IconName}> = {
  success: {text: colors.success, background: colors.successSoft, icon: 'success'},
  warning: {text: colors.warning, background: colors.warningSoft, icon: 'warning'},
  danger: {text: colors.danger, background: colors.dangerSoft, icon: 'error'},
  info: {text: colors.info, background: colors.infoSoft, icon: 'info'},
  neutral: {text: colors.textMuted, background: colors.surfaceMuted, icon: 'info'},
};

/** White rounded card. */
export function Card({children, onPress, padded = true}: PropsWithChildren<{onPress?: () => void; padded?: boolean}>) {
  const body = (pressed: boolean) => <View style={[styles.card, padded && styles.cardPadding, pressed && styles.cardPressed]}>{children}</View>;
  return onPress ? <Pressable onPress={onPress} accessibilityRole="button">{({pressed}) => body(pressed)}</Pressable> : body(false);
}

/** NFR-11: a status always has text AND an icon, never colour alone. */
export function StatusBadge({tone, label}: {tone: Tone; label: string}) {
  const look = toneLook[tone];
  return (
    <View style={[styles.badge, {backgroundColor: look.background}]} accessibilityLabel={`Status: ${label}`}>
      <Icon name={look.icon} size={14} color={look.text} />
      <AppText variant="caption" style={{color: look.text}}>{label}</AppText>
    </View>
  );
}

/** Short success / error / info message shown at the top of a form. */
export function Banner({tone, message, onClose}: {tone: Exclude<Tone, 'neutral'>; message: string; onClose?: () => void}) {
  const look = toneLook[tone];
  return (
    <View style={[styles.banner, {backgroundColor: look.background, borderColor: look.text}]} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Icon name={look.icon} size={20} color={look.text} />
      <AppText variant="label" style={[styles.bannerText, {color: look.text}]}>{message}</AppText>
      {onClose ? (
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close message" hitSlop={space.xs}>
          <Icon name="error" size={18} color={look.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Tick box with a label; the label itself can contain links. */
export function Checkbox({checked, onChange, children, accessibilityLabel}: PropsWithChildren<{checked: boolean; onChange: (value: boolean) => void; accessibilityLabel: string}>) {
  return (
    <Pressable onPress={() => onChange(!checked)} style={styles.checkboxRow} accessibilityRole="checkbox" accessibilityState={{checked}} accessibilityLabel={accessibilityLabel}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? <Icon name="check" size={16} color={colors.onPrimary} /> : null}
      </View>
      <View style={styles.checkboxLabel}>{children}</View>
    </Pressable>
  );
}

export function ConfirmDialog({visible, title, message, confirmLabel, cancelLabel = 'Cancel', danger = false, loading = false, onConfirm, onCancel}: {
  visible: boolean; title: string; message: string; confirmLabel: string; cancelLabel?: string; danger?: boolean; loading?: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <AppText variant="heading">{title}</AppText>
          <AppText tone="muted">{message}</AppText>
          <View style={styles.dialogActions}>
            <Button label={confirmLabel} variant={danger ? 'danger' : 'primary'} loading={loading} onPress={onConfirm} />
            <Button label={cancelLabel} variant="ghost" onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function EmptyState({icon = 'inbox', title, message, action}: {icon?: IconName; title: string; message: string; action?: React.ReactNode}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Icon name={icon} size={28} color={colors.primary} /></View>
      <AppText variant="heading" center>{title}</AppText>
      <AppText tone="muted" center>{message}</AppText>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, gap: space.sm, ...shadow.card},
  cardPadding: {padding: space.lg},
  cardPressed: {opacity: 0.85},
  badge: {flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space.xxs, paddingHorizontal: space.sm, paddingVertical: space.xxs, borderRadius: radius.pill},
  banner: {flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.md, borderWidth: 1},
  bannerText: {flex: 1},
  checkboxRow: {flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, paddingVertical: space.xxs},
  checkbox: {width: 24, height: 24, borderRadius: radius.sm - 2, borderWidth: 2, borderColor: colors.borderStrong, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginTop: 1},
  checkboxChecked: {backgroundColor: colors.primary, borderColor: colors.primary},
  checkboxLabel: {flex: 1},
  overlay: {flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: space.xl},
  dialog: {backgroundColor: colors.surface, borderRadius: radius.xl, padding: space.xl, gap: space.md, ...shadow.raised},
  dialogActions: {gap: space.xs, marginTop: space.xs},
  empty: {alignItems: 'center', gap: space.sm, paddingVertical: space.xxl, paddingHorizontal: space.lg},
  emptyIcon: {width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center'},
});
