import React, {useState} from 'react';
import {AppScreen, Banner, Button, FormSection, Header, TextField} from '../../components';
import {IdentityPurpose, useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import {useFormView} from './formHooks';

/**
 * Identity check shared by Change Phone (UC-04 A2) and Forgot PIN (UC-05 A2):
 * the account password, or Google again for a Google account. A failure shows M5 or M10.
 */
export function IdentityStep({purpose, title, subtitle, onVerified}: {purpose: IdentityPurpose; title: string; subtitle: string; onVerified: (proof: string) => void}) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const [password, setPassword] = useState('');
  const form = useFormView<'password', string>(proof => onVerified(proof));

  const verify = () => {
    form.reset();
    controller.verifyIdentity(account.provider === 'google' ? {method: 'google'} : {method: 'password', password}, purpose, form.view);
  };

  return (
    <AppScreen>
      <Header icon="shield" title={title} subtitle={subtitle} />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      {account.provider === 'google' ? (
        <Button label="Continue with Google" icon="user" onPress={verify} loading={form.loading} />
      ) : (
        <>
          <FormSection>
            <TextField label="Account password" icon="lock" secret value={password} onChangeText={setPassword} error={form.errors.password}
              autoCapitalize="none" autoComplete="current-password" onSubmitEditing={verify} returnKeyType="go" />
          </FormSection>
          <Button label="Continue" onPress={verify} loading={form.loading} />
        </>
      )}
    </AppScreen>
  );
}
