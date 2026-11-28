import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, FormSection, Icon, SettingsRow, TextField, useToast} from '../../components';
import {useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import {formatMalaysianMobile} from '../../controllers/account/accountValidation';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, radius, space} from '../../theme/tokens';
import {useFormView, useLogout} from './formHooks';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

/** AccountUI: My Profile (UC-04). Log Out (UC-03) starts here, from the profile menu. */
export function ProfileScreen({navigation}: Props) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const toast = useToast();
  const {requestLogout, dialog} = useLogout();
  const [displayName, setDisplayName] = useState(account.displayName);
  const [income, setIncome] = useState(account.estimatedIncome === null ? '' : account.estimatedIncome.toFixed(2));
  const form = useFormView<'displayName' | 'income'>((_result, message) => { if (message) toast.show(message); });

  const save = () => { form.reset(); controller.saveProfile({displayName, income}, form.view); };

  return (
    <AppScreen>
      <View style={styles.identity}>
        <View style={styles.avatar}><AppText variant="title" tone="primary">{account.displayName.slice(0, 1).toUpperCase()}</AppText></View>
        <View style={styles.identityText}>
          <AppText variant="heading">{account.displayName}</AppText>
          <AppText tone="muted">{account.email}</AppText>
        </View>
      </View>

      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.banner.tone === 'danger' ? form.reset : undefined} /> : null}

      <Card>
        <AppText variant="heading">Personal details</AppText>
        <FormSection>
          <TextField label="Email" icon="mail" value={account.email} editable={false} helper="Your email is your login and cannot be changed." />
          <TextField label="Display name" icon="user" value={displayName} onChangeText={setDisplayName} error={form.errors.displayName} autoComplete="name" />
          <TextField label="Estimated monthly income (RM), optional" icon="income" value={income} onChangeText={setIncome} error={form.errors.income}
            keyboardType="decimal-pad" placeholder="3500.00" helper="Used only for planning. It is never added to your wallet or spending." />
        </FormSection>
        <Button label="Save Changes" onPress={save} loading={form.loading} />
      </Card>

      <Card padded={false}>
        <View style={styles.list}>
          <SettingsRow icon="phone" title="Mobile number" value={formatMalaysianMobile(account.phone)} onPress={() => navigation.navigate('ChangePhone')} />
          <SettingsRow icon="key" title="Wallet PIN" subtitle={account.hasPin ? 'Change or reset your PIN' : 'Not set yet'} onPress={() => navigation.navigate('Security')} />
          {account.provider === 'password'
            ? <SettingsRow icon="lock" title="Change password" onPress={() => navigation.navigate('ChangePassword')} />
            : (
              <View style={styles.googleNote}>
                <Icon name="info" size={18} color={colors.info} />
                <AppText variant="caption" tone="muted" style={styles.googleText}>Your password is managed by Google. Change it in your Google account.</AppText>
              </View>
            )}
        </View>
      </Card>

      <Button label="Log Out" variant="secondary" icon="logout" onPress={requestLogout} />
      {dialog}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  identity: {flexDirection: 'row', alignItems: 'center', gap: space.md},
  avatar: {width: 64, height: 64, borderRadius: radius.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  identityText: {flex: 1, gap: 2},
  list: {paddingHorizontal: space.lg},
  googleNote: {flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', paddingVertical: space.md},
  googleText: {flex: 1},
});
