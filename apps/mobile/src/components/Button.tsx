import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';
import {colors, fontSize, fontWeight, radius, space, touchTarget} from '../theme/tokens';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

/** One main (primary) action per screen; other actions use secondary or ghost. */
export function Button({label, onPress, variant = 'primary', loading = false, disabled = false, icon, accessibilityHint}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  accessibilityHint?: string;
}) {
  const inactive = disabled || loading;
  const look = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: inactive, busy: loading}}
      style={({pressed}) => [styles.base, look.container, pressed && !inactive && look.pressed, inactive && styles.inactive]}>
      {loading ? (
        <ActivityIndicator color={look.text} accessibilityLabel="Loading" />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon name={icon} size={18} color={look.text} /> : null}
          <AppText style={[styles.label, {color: look.text}]}>{label}</AppText>
        </View>
      )}
    </Pressable>
  );
}

const variants = {
  primary: {container: {backgroundColor: colors.primary}, pressed: {backgroundColor: colors.primaryPressed}, text: colors.onPrimary},
  secondary: {container: {backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primary}, pressed: {backgroundColor: colors.primaryTint}, text: colors.primary},
  danger: {container: {backgroundColor: colors.dangerSoft}, pressed: {opacity: 0.8}, text: colors.danger},
  ghost: {container: {backgroundColor: 'transparent'}, pressed: {backgroundColor: colors.primaryTint}, text: colors.primary},
} as const;

const styles = StyleSheet.create({
  base: {minHeight: touchTarget + 4, borderRadius: radius.md, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center'},
  content: {flexDirection: 'row', alignItems: 'center', gap: space.xs},
  label: {fontSize: fontSize.md, fontWeight: fontWeight.semibold},
  inactive: {opacity: 0.5},
});
