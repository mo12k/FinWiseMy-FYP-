import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, DetailRow, FormSection, Header, TextField} from '../../components';
import {AccountView, useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'GoogleSetup'>;
type Field = 'phone';

/** AccountUI: first-time Google sign-in (UC-02 A2). Malaysian mobile number. */
export function GoogleSetupScreen({navigation, route}: Props) {
  const controller = useAccountUIController();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState('');

  const view: AccountView<Field> = {
    setLoading,
    showFieldErrors: setErrors,
    showError: setError,
    showMessage: () => undefined,
    onSignedIn: () => navigation.reset({index: 0, routes: [{name: 'SetPin', params: {fromRegistration: true}}]}),
  };
  const submit = () => { setError(''); controller.completeGoogleAccount(phone, view); };

  return (
    <AppScreen>
      <Header icon="phone" title="One last step" subtitle="We need your mobile number to create your FinWiseMY account." />
      {error ? <Banner tone="danger" message={error} onClose={() => setError('')} /> : null}
      <Card>
        <AppText variant="label" tone="muted">SIGNED IN WITH GOOGLE</AppText>
        <DetailRow label="Name" value={route.params.displayName} />
        <DetailRow label="Email" value={route.params.email} />
      </Card>
      <FormSection>
        <TextField label="Malaysian mobile number" icon="phone" value={phone} onChangeText={setPhone} error={errors.phone}
          keyboardType="phone-pad" autoComplete="tel" placeholder="012-345 6789" helper="One account per mobile number." />
      </FormSection>
      <Button label="Create Account" onPress={submit} loading={loading} />
    </AppScreen>
  );
}
