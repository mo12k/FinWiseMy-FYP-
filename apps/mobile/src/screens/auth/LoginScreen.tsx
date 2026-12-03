import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, BrandLogo, Button, FormSection, Header, TextField} from '../../components';
import {AccountView, useAccountUIController} from '../../controllers/AccountUIController';
import {UC03} from '../../constants/messages';
import type {LoginField} from '../../controllers/account/AccountService';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;


/** AccountUI: Log In (UC-02). Talks only to AccountUIController. */
export function SignInScreen({navigation, route}: Props) {
  const controller = useAccountUIController();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState<'password' | 'google' | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<LoginField, string>>>({});
  const [error, setError] = useState('');
  // A reset (M4) or an expired session (UC-03 M2) sends the user back here with a message.
  const notice = route.params?.notice;
  const expired = route.params?.expired ? UC03.M2 : undefined;

  const view = (source: 'password' | 'google'): AccountView<LoginField> => ({
    setLoading: on => setLoading(on ? source : null),
    showFieldErrors: setFieldErrors,
    showError: setError,
    showMessage: () => undefined,
    onSignedIn: () => navigation.reset({index: 0, routes: [{name: 'MainTabs'}]}),
  });

  const logIn = () => {
    setError('');
    controller.submitLogin(email, password, view('password'));
  };
  const google = () => {
    setError('');
    controller.signInWithGoogle(view('google'), details => navigation.navigate('GoogleSetup', {displayName: details.displayName, email: details.email}));
  };

  return (
    <AppScreen safeTop>
      <View style={styles.heading}>
        <BrandLogo />
        <Header title="Welcome back" subtitle="Log in to manage your wallet, budgets and savings." />
      </View>
      {notice ? <Banner tone="success" message={notice} /> : null}
      {expired ? <Banner tone="info" message={expired} /> : null}
      {error ? <Banner tone="danger" message={error} onClose={() => setError('')} /> : null}
      <FormSection>
        <TextField label="Email" icon="mail" value={email} onChangeText={setEmail} error={fieldErrors.email}
          autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" placeholder="name@example.com" />
        <View style={styles.passwordBlock}>
          <TextField label="Password" icon="lock" secret value={password} onChangeText={setPassword} error={fieldErrors.password}
            autoCapitalize="none" autoComplete="password" textContentType="password" onSubmitEditing={logIn} returnKeyType="go" />
          <View style={styles.forgot}>
            <Button label="Forgot password?" variant="ghost" onPress={() => navigation.navigate('ForgotPassword')} />
          </View>
        </View>
      </FormSection>
      <View style={styles.actions}>
        <Button label="Log In" onPress={logIn} loading={loading === 'password'} disabled={loading === 'google'} />
        <View style={styles.divider}>
          <View style={styles.line} />
          <AppText variant="caption" tone="muted">or</AppText>
          <View style={styles.line} />
        </View>
        <Button label="Continue with Google" variant="secondary" icon="user" onPress={google} loading={loading === 'google'} disabled={loading === 'password'} />
      </View>
      <View style={styles.footer}>
        <AppText tone="muted">New to FinWiseMY?</AppText>
        <Button label="Create an account" variant="ghost" onPress={() => navigation.navigate('Register')} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: {gap: space.md},
  passwordBlock: {gap: space.xxs},
  forgot: {alignSelf: 'flex-end', marginRight: -space.lg},
  actions: {gap: space.md},
  divider: {flexDirection: 'row', alignItems: 'center', gap: space.sm},
  line: {flex: 1, height: 1, backgroundColor: colors.border},
  footer: {alignItems: 'center', marginTop: 'auto'},
});
