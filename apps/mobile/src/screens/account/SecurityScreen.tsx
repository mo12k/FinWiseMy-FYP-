import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, Header, SettingsRow, StatusBadge} from '../../components';
import {UC05} from '../../constants/messages';
import {useAccountSnapshot} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Security'>;

const clock = (ms: number) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** AccountUI: Account Security (UC-05 entry: Security > Wallet PIN). */
export function SecurityScreen({navigation}: Props) {
  const account = useAccountSnapshot();
  const locked = account.pinLockedUntil !== null;

  return (
    <AppScreen>
      <Header icon="key" title="Wallet PIN" subtitle="Your 6-digit PIN confirms payments and transfers. It is never shown to you or to anyone else." />
      {!account.hasPin ? <Banner tone="info" message={UC05.M8} /> : null}
      {locked ? <Banner tone="danger" message={UC05.M6} /> : null}
      <Card>
        <View style={styles.status}>
          <AppText variant="heading">PIN status</AppText>
          {!account.hasPin
            ? <StatusBadge tone="warning" label="Not set" />
            : locked ? <StatusBadge tone="danger" label={`Locked until ${clock(account.pinLockedUntil as number)}`} /> : <StatusBadge tone="success" label="Set" />}
        </View>
        {account.hasPin
          ? <Button label="Change PIN" onPress={() => navigation.navigate('ChangePin')} />
          : <Button label="Set Wallet PIN" onPress={() => navigation.navigate('SetPin')} />}
        {account.hasPin ? <Button label="Forgot PIN" variant="secondary" onPress={() => navigation.navigate('ForgotPin')} /> : null}
      </Card>
      <Card padded={false}>
        <View style={styles.list}>
          {account.provider === 'password'
            ? <SettingsRow icon="lock" title="Change password" onPress={() => navigation.navigate('ChangePassword')} />
            : <SettingsRow icon="lock" title="Password" subtitle="Managed by Google" onPress={() => navigation.navigate('Profile')} />}
        </View>
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  status: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm},
  list: {paddingHorizontal: space.lg},
});
