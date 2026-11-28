import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Checkbox, FormSection, Header, Icon, TextField} from '../../components';
import {UC01} from '../../constants/messages';
import {AccountView, useAccountUIController} from '../../controllers/AccountUIController';
import type {RegistrationField} from '../../controllers/account/AccountService';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, radius, space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;
type Field = RegistrationField | 'confirmPassword';

const SUCCESS_PAUSE_MS = 1500;

/** AccountUI: Register Account (UC-01). Talks only to AccountUIController. */
export function RegisterScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const [form, setForm] = useState({email: '', displayName: '', phone: '', password: '', confirmPassword: ''});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [banner, setBanner] = useState<{tone: 'success' | 'danger'; text: string} | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const set = (key: keyof typeof form) => (value: string) => setForm(current => ({...current, [key]: value}));

  const view: AccountView<Field> = {
    setLoading,
    showFieldErrors: setErrors,
    showError: text => setBanner({tone: 'danger', text}),
    showMessage: text => setBanner({tone: 'success', text}),
    // UC-01 post-condition: logged in and sent to Set Wallet PIN (UC-05).
    onSignedIn: () => { timer.current = setTimeout(() => navigation.reset({index: 0, routes: [{name: 'SetPin', params: {fromRegistration: true}}]}), SUCCESS_PAUSE_MS); },
  };

  const submit = () => {
    setBanner(null);
    controller.submitRegistration({...form, privacyAccepted}, view);
  };

  return (
    <AppScreen safeTop>
      <Header icon="user" title="Create your account" subtitle="It takes about a minute. All wallet money in FinWiseMY is simulated." />
      {banner ? <Banner tone={banner.tone} message={banner.text} onClose={banner.tone === 'danger' ? () => setBanner(null) : undefined} /> : null}
      <FormSection>
        <TextField label="Email" icon="mail" value={form.email} onChangeText={set('email')} error={errors.email}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="name@example.com"
          helper="You will use this to log in. It cannot be changed later." />
        <TextField label="Display name" icon="user" value={form.displayName} onChangeText={set('displayName')} error={errors.displayName}
          autoComplete="name" placeholder="e.g. Aisyah" />
        <TextField label="Malaysian mobile number" icon="phone" value={form.phone} onChangeText={set('phone')} error={errors.phone}
          keyboardType="phone-pad" autoComplete="tel" placeholder="012-345 6789" helper="One account per mobile number." />
        <TextField label="Password" icon="lock" secret value={form.password} onChangeText={set('password')} error={errors.password}
          autoCapitalize="none" autoComplete="new-password" helper="At least 8 characters with uppercase, lowercase, a digit and a symbol." />
        <TextField label="Confirm password" icon="lock" secret value={form.confirmPassword} onChangeText={set('confirmPassword')} error={errors.confirmPassword}
          autoCapitalize="none" autoComplete="new-password" />
      </FormSection>

      <View style={styles.privacy}>
        <Checkbox checked={privacyAccepted} onChange={setPrivacyAccepted} accessibilityLabel="I have read and accept the Privacy Notice">
          <AppText>I have read and accept the Privacy Notice.</AppText>
        </Checkbox>
        <View style={styles.privacyLink}>
          <Button label="Read the Privacy Notice" variant="ghost" icon="shield" onPress={() => navigation.navigate('PrivacyNotice')} />
        </View>
        {!privacyAccepted ? (
          <View style={styles.hint}>
            <Icon name="info" size={14} color={colors.textMuted} />
            <AppText variant="caption" tone="muted" style={styles.hintText}>{UC01.M9}</AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        {/* UC-01 A4: Create Account stays disabled until the privacy notice is accepted. */}
        <Button label="Create Account" onPress={submit} loading={loading} disabled={!privacyAccepted} />
        <View style={styles.footer}>
          <AppText tone="muted">Already have an account?</AppText>
          <Button label="Log in" variant="ghost" onPress={() => navigation.navigate('SignIn')} />
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  privacy: {gap: space.xs, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border},
  privacyLink: {alignSelf: 'flex-start', marginLeft: -space.sm},
  hint: {flexDirection: 'row', alignItems: 'center', gap: space.xxs},
  hintText: {flex: 1},
  actions: {gap: space.md},
  footer: {alignItems: 'center'},
});
