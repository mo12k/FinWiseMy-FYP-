import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, Banner, Button, FormSection, Header, TextField, useToast} from '../../components';
import {useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from './formHooks';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePassword'>;

/** AccountUI: Change Password (UC-04 A5). Only for email/password accounts (A6 hides it for Google accounts). */
export function ChangePasswordScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const form = useFormView<'currentPassword' | 'newPassword' | 'confirmPassword'>((_result, message) => { if (message) toast.show(message); navigation.goBack(); });

  const save = () => { form.reset(); controller.changePassword({currentPassword, newPassword, confirmPassword}, form.view); };

  return (
    <AppScreen>
      <Header icon="lock" title="Change password" subtitle="Use at least 8 characters with uppercase and lowercase letters, a digit and a symbol." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <TextField label="Current password" icon="lock" secret value={currentPassword} onChangeText={setCurrentPassword} error={form.errors.currentPassword}
          autoCapitalize="none" autoComplete="current-password" />
        <TextField label="New password" icon="lock" secret value={newPassword} onChangeText={setNewPassword} error={form.errors.newPassword}
          autoCapitalize="none" autoComplete="new-password" />
        <TextField label="Confirm new password" icon="lock" secret value={confirmPassword} onChangeText={setConfirmPassword} error={form.errors.confirmPassword}
          autoCapitalize="none" autoComplete="new-password" onSubmitEditing={save} returnKeyType="done" />
      </FormSection>
      <Button label="Change Password" onPress={save} loading={form.loading} />
    </AppScreen>
  );
}
