import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, DemoShortcut, FormSection, Header, TextField} from '../../components';
import {useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from '../account/formHooks';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

/** AccountUI: Forgot Password (UC-02 A6 step 1). The answer is always M3, so it never reveals whether an email is registered. */
export function ForgotPasswordScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const form = useFormView<'email'>(() => setSent(true));

  const send = () => { form.reset(); setSent(false); controller.requestPasswordReset(email, form.view); };

  return (
    <AppScreen>
      <Header icon="mail" title="Forgot your password?" subtitle="Enter your email and we will send you a link to choose a new one." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.banner.tone === 'danger' ? form.reset : undefined} /> : null}
      <FormSection>
        <TextField label="Email" icon="mail" value={email} onChangeText={setEmail} error={form.errors.email}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="name@example.com" onSubmitEditing={send} returnKeyType="send" />
      </FormSection>
      <Button label={sent ? 'Send Again' : 'Send Reset Link'} onPress={send} loading={form.loading} />
      <Button label="Back to Log In" variant="ghost" onPress={() => navigation.navigate('SignIn')} />
      {controller.demo ? (
        <DemoShortcut title="Demo only: the email is not really sent">
          <AppText variant="caption" tone="muted">These buttons act like opening the link from the email on this phone.</AppText>
          <Button label="Open the reset link" variant="secondary" onPress={() => navigation.navigate('ResetPassword', {recoveryToken: controller.demoRecoveryToken(false)})} />
          <Button label="Open an expired link" variant="secondary" onPress={() => navigation.navigate('ResetPassword', {recoveryToken: controller.demoRecoveryToken(true)})} />
        </DemoShortcut>
      ) : null}
    </AppScreen>
  );
}
