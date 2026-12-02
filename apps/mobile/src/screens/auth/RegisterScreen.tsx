import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, FormSection, Header, TextField} from '../../components';
import {AccountView, useAccountUIController} from '../../controllers/AccountUIController';
import type {RegistrationField} from '../../controllers/account/AccountService';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;
type Field = RegistrationField | 'confirmPassword';

const SUCCESS_PAUSE_MS = 1500;

/** AccountUI: Register Account (UC-01). Talks only to AccountUIController. */
export function RegisterScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const [form, setForm] = useState({email: '', displayName: '', phone: '', password: '', confirmPassword: ''});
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
    controller.submitRegistration(form, view);
  };

  return (
    <AppScreen safeTop>
      <Header icon="user" title="Create your account" subtitle="It takes about a minute. Set up your FinWiseMY account." />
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

      <View style={styles.actions}>
        <Button label="Create Account" onPress={submit} loading={loading} />
        <View style={styles.footer}>
          <AppText tone="muted">Already have an account?</AppText>
          <Button label="Log in" variant="ghost" onPress={() => navigation.navigate('SignIn')} />
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  actions: {gap: space.md},
  footer: {alignItems: 'center'},
});
