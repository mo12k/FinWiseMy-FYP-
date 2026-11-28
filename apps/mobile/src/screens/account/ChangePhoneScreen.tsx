import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, Banner, Button, FormSection, Header, TextField, useToast} from '../../components';
import {useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import {formatMalaysianMobile} from '../../controllers/account/accountValidation';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from './formHooks';
import {IdentityStep} from './IdentityStep';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePhone'>;

/** AccountUI: Change Phone (UC-04 A2-A4). Step 1: prove it is you. Step 2: the new number. */
export function ChangePhoneScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const toast = useToast();
  const [proof, setProof] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const form = useFormView<'phone'>((_result, message) => { if (message) toast.show(message); navigation.goBack(); });

  if (!proof) return <IdentityStep purpose="phone" title="Verify it is you" subtitle="For your security, confirm your identity before changing your mobile number." onVerified={setProof} />;

  const save = () => { form.reset(); controller.changePhone(phone, proof, form.view); };
  return (
    <AppScreen>
      <Header icon="phone" title="New mobile number" subtitle={`Your current number is ${formatMalaysianMobile(account.phone)}.`} />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <TextField label="New Malaysian mobile number" icon="phone" value={phone} onChangeText={setPhone} error={form.errors.phone}
          keyboardType="phone-pad" autoComplete="tel" placeholder="012-345 6789" helper="One account per mobile number." onSubmitEditing={save} returnKeyType="done" />
      </FormSection>
      <Button label="Update Phone Number" onPress={save} loading={form.loading} />
    </AppScreen>
  );
}
