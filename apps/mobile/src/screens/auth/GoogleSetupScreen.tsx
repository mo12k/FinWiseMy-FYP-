import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, Checkbox, DetailRow, FormSection, Header, TextField} from '../../components';
import {UC01} from '../../constants/messages';
import {AccountView, useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, radius, space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'GoogleSetup'>;
type Field = 'phone' | 'privacy';

/** AccountUI: first-time Google sign-in (UC-02 A2). Privacy notice + Malaysian mobile number. */
export function GoogleSetupScreen({navigation, route}: Props) {
  const controller = useAccountUIController();
  const [phone, setPhone] = useState('');
  const [accepted, setAccepted] = useState(false);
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
  const submit = () => { setError(''); controller.completeGoogleAccount(phone, accepted, view); };

  return (
    <AppScreen>
      <Header icon="phone" title="One last step" subtitle="We need your mobile number and your agreement to the Privacy Notice to create your FinWiseMY account." />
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
      <View style={styles.privacy}>
        <Checkbox checked={accepted} onChange={setAccepted} accessibilityLabel="I have read and accept the Privacy Notice">
          <AppText>I have read and accept the Privacy Notice.</AppText>
        </Checkbox>
        <View style={styles.link}><Button label="Read the Privacy Notice" variant="ghost" icon="shield" onPress={() => navigation.navigate('PrivacyNotice')} /></View>
        {!accepted ? <AppText variant="caption" tone="muted">{UC01.M9}</AppText> : null}
      </View>
      <Button label="Create Account" onPress={submit} loading={loading} disabled={!accepted} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  privacy: {gap: space.xs, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border},
  link: {alignSelf: 'flex-start', marginLeft: -space.sm},
});
