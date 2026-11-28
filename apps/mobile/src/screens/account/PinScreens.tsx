import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, Banner, Button, FormSection, Header, TextField, useToast} from '../../components';
import {useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from './formHooks';
import {IdentityStep} from './IdentityStep';

/** A PIN field: digits only, 6 of them, hidden with a show/hide button. */
function PinField({label, value, onChangeText, error, onSubmitEditing}: {label: string; value: string; onChangeText: (value: string) => void; error?: string; onSubmitEditing?: () => void}) {
  return (
    <TextField label={label} icon="key" secret value={value} onChangeText={text => onChangeText(text.replace(/\D/g, ''))} error={error}
      keyboardType="number-pad" maxLength={6} autoComplete="off" onSubmitEditing={onSubmitEditing} />
  );
}

/** AccountUI: Set Wallet PIN (UC-05). After registration it also offers "Later" (A6). */
export function SetPinScreen({navigation, route}: NativeStackScreenProps<RootStackParamList, 'SetPin'>) {
  const controller = useAccountUIController();
  const toast = useToast();
  const fromRegistration = route.params?.fromRegistration === true;
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const goOn = () => (fromRegistration ? navigation.reset({index: 0, routes: [{name: 'MainTabs'}]}) : navigation.goBack());
  const form = useFormView<'pin' | 'confirmPin'>((_result, message) => { if (message) toast.show(message); goOn(); });

  const save = () => { form.reset(); controller.setPin({pin, confirmPin}, form.view); };
  const later = () => { toast.show(controller.laterMessage(), 'info'); goOn(); };

  return (
    <AppScreen>
      <Header icon="key" title="Set your wallet PIN" subtitle="Choose a 6-digit PIN. You will use it to confirm payments and transfers." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <PinField label="New PIN" value={pin} onChangeText={setPin} error={form.errors.pin} />
        <PinField label="Confirm PIN" value={confirmPin} onChangeText={setConfirmPin} error={form.errors.confirmPin} onSubmitEditing={save} />
      </FormSection>
      <Button label="Set PIN" onPress={save} loading={form.loading} />
      {fromRegistration ? <Button label="Later" variant="ghost" onPress={later} /> : null}
    </AppScreen>
  );
}

/** AccountUI: Change PIN (UC-05 A1). */
export function ChangePinScreen({navigation}: NativeStackScreenProps<RootStackParamList, 'ChangePin'>) {
  const controller = useAccountUIController();
  const toast = useToast();
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const form = useFormView<'currentPin' | 'newPin' | 'confirmPin'>((_result, message) => { if (message) toast.show(message); navigation.goBack(); });

  const save = () => { form.reset(); controller.changePin({currentPin, newPin, confirmPin}, form.view); };

  return (
    <AppScreen>
      <Header icon="key" title="Change your wallet PIN" subtitle="Enter your current PIN, then choose a new 6-digit PIN." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <PinField label="Current PIN" value={currentPin} onChangeText={setCurrentPin} error={form.errors.currentPin} />
        <PinField label="New PIN" value={newPin} onChangeText={setNewPin} error={form.errors.newPin} />
        <PinField label="Confirm new PIN" value={confirmPin} onChangeText={setConfirmPin} error={form.errors.confirmPin} onSubmitEditing={save} />
      </FormSection>
      <Button label="Change PIN" onPress={save} loading={form.loading} />
      <Button label="Forgot PIN?" variant="ghost" onPress={() => navigation.replace('ForgotPin')} />
    </AppScreen>
  );
}

/** AccountUI: Forgot PIN (UC-05 A2). Step 1: prove it is you. Step 2: a new PIN. Works even while the PIN is locked. */
export function ForgotPinScreen({navigation}: NativeStackScreenProps<RootStackParamList, 'ForgotPin'>) {
  const controller = useAccountUIController();
  const toast = useToast();
  const [proof, setProof] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const form = useFormView<'pin' | 'confirmPin'>((_result, message) => { if (message) toast.show(message); navigation.goBack(); });

  if (!proof) return <IdentityStep purpose="pin" title="Verify it is you" subtitle="Confirm your identity to reset your wallet PIN. This also removes a PIN lock." onVerified={setProof} />;

  const save = () => { form.reset(); controller.resetPin({pin, confirmPin}, proof, form.view); };
  return (
    <AppScreen>
      <Header icon="key" title="Choose a new PIN" subtitle="Enter a new 6-digit PIN twice." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <PinField label="New PIN" value={pin} onChangeText={setPin} error={form.errors.pin} />
        <PinField label="Confirm new PIN" value={confirmPin} onChangeText={setConfirmPin} error={form.errors.confirmPin} onSubmitEditing={save} />
      </FormSection>
      <Button label="Reset PIN" onPress={save} loading={form.loading} />
    </AppScreen>
  );
}
