import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, Banner, Button, FormSection, Header, TextField} from '../../components';
import {UC02} from '../../constants/messages';
import {useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from '../account/formHooks';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

/**
 * AccountUI: Reset Password (UC-02 A6 step 2). The recovery token comes from the link in the email
 * (finwisemy://reset-password). Used or expired link → M7 with a way to ask for a new one.
 */
export function ResetPasswordScreen({navigation, route}: Props) {
  const controller = useAccountUIController();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const form = useFormView<'password' | 'confirmPassword'>((_result, message) =>
    navigation.reset({index: 0, routes: [{name: 'SignIn', params: {notice: message ?? UC02.M4}}]}));

  const save = () => { form.reset(); controller.resetPassword({recoveryToken: route.params.recoveryToken, password, confirmPassword}, form.view); };
  const linkProblem = form.banner?.text === UC02.M7;

  return (
    <AppScreen>
      <Header icon="lock" title="Choose a new password" subtitle="Use at least 8 characters with uppercase and lowercase letters, a digit and a symbol." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} /> : null}
      {linkProblem ? (
        <Button label="Request a new link" variant="secondary" onPress={() => navigation.navigate('ForgotPassword')} />
      ) : (
        <>
          <FormSection>
            <TextField label="New password" icon="lock" secret value={password} onChangeText={setPassword} error={form.errors.password}
              autoCapitalize="none" autoComplete="new-password" />
            <TextField label="Confirm new password" icon="lock" secret value={confirmPassword} onChangeText={setConfirmPassword} error={form.errors.confirmPassword}
              autoCapitalize="none" autoComplete="new-password" onSubmitEditing={save} returnKeyType="done" />
          </FormSection>
          <Button label="Save New Password" onPress={save} loading={form.loading} />
        </>
      )}
    </AppScreen>
  );
}
