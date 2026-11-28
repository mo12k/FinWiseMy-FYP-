import React, {useState} from 'react';
import {Pressable, StyleSheet, TextInput, TextInputProps, View} from 'react-native';
import {colors, fontSize, radius, space, touchTarget} from '../theme/tokens';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

type Props = TextInputProps & {
  label: string;
  /** Text from messages.ts, shown in red under the field. */
  error?: string;
  helper?: string;
  icon?: IconName;
  /** Adds a show/hide button for passwords and PINs. */
  secret?: boolean;
};

export function TextField({label, error, helper, icon, secret, editable = true, ...input}: Props) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrapper}>
      <AppText variant="label">{label}</AppText>
      <View style={[styles.box, focused && styles.boxFocused, !!error && styles.boxError, !editable && styles.boxReadOnly]}>
        {icon ? <Icon name={icon} size={18} color={colors.textMuted} /> : null}
        <TextInput
          {...input}
          editable={editable}
          secureTextEntry={secret ? hidden : input.secureTextEntry}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          accessibilityHint={error}
          onFocus={event => { setFocused(true); input.onFocus?.(event); }}
          onBlur={event => { setFocused(false); input.onBlur?.(event); }}
          style={[styles.input, !editable && styles.inputReadOnly]}
        />
        {secret ? (
          <Pressable onPress={() => setHidden(value => !value)} hitSlop={space.xs} accessibilityRole="button" accessibilityLabel={hidden ? `Show ${label.toLowerCase()}` : `Hide ${label.toLowerCase()}`}>
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name="alert" size={14} color={colors.danger} />
          <AppText variant="caption" tone="danger" style={styles.messageText}>{error}</AppText>
        </View>
      ) : helper ? (
        <AppText variant="caption" tone="muted">{helper}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {gap: space.xs},
  box: {minHeight: touchTarget + 4, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md},
  boxFocused: {borderColor: colors.primary, borderWidth: 2},
  boxError: {borderColor: colors.danger, borderWidth: 2},
  boxReadOnly: {backgroundColor: colors.surfaceMuted},
  input: {flex: 1, fontSize: fontSize.md, color: colors.text, paddingVertical: space.sm},
  inputReadOnly: {color: colors.textMuted},
  message: {flexDirection: 'row', alignItems: 'flex-start', gap: space.xxs},
  messageText: {flex: 1},
});
