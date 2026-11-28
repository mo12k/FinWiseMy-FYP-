import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, DetailRow, EmptyState, Header, Icon, IconName, SettingsRow, StatusBadge} from '../../components';
import {UC07} from '../../constants/messages';
import {useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import type {MerchantProfile, Workspace} from '../../controllers/account/AccountService';
import {formatMalaysianMobile} from '../../controllers/account/accountValidation';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, radius, space} from '../../theme/tokens';

const options: Array<{id: Workspace; icon: IconName; title: string; subtitle: string}> = [
  {id: 'personal', icon: 'wallet', title: 'Personal workspace', subtitle: 'Wallet, budgets, savings and guidance'},
  {id: 'merchant', icon: 'store', title: 'Merchant workspace', subtitle: 'Your merchant profile and business tools'},
];

/** AccountUI: Switch Workspace (UC-07 steps 1-5, A1-A3). */
export function SwitchWorkspaceScreen({navigation}: NativeStackScreenProps<RootStackParamList, 'SwitchWorkspace'>) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const [loading, setLoading] = useState<Workspace | null>(null);
  const [error, setError] = useState('');

  const choose = (to: Workspace) => {
    setError('');
    if (to === account.workspace) return navigation.reset({index: 0, routes: [{name: to === 'merchant' ? 'MerchantWorkspace' : 'MainTabs'}]});
    controller.switchWorkspace(to, {
      setLoading: on => setLoading(on ? to : null),
      showError: setError, // A2: M1 (no approved role) or A3: M2 (cannot load); the current workspace stays
      onDone: () => navigation.reset({index: 0, routes: [{name: to === 'merchant' ? 'MerchantWorkspace' : 'MainTabs'}]}),
    });
  };

  return (
    <AppScreen>
      <Header icon="swap" title="Switch workspace" subtitle="Choose where you want to work. Your current workspace is highlighted." />
      {error ? <Banner tone="danger" message={error} onClose={() => setError('')} /> : null}
      {options.map(option => {
        const current = option.id === account.workspace;
        return (
          <Card key={option.id} onPress={() => choose(option.id)}>
            <View style={[styles.option, current && styles.optionCurrent]}>
              <View style={styles.optionIcon}><Icon name={option.icon} size={22} color={colors.primary} /></View>
              <View style={styles.optionText}>
                <AppText variant="heading">{option.title}</AppText>
                <AppText variant="caption" tone="muted">{option.subtitle}</AppText>
              </View>
              {loading === option.id ? <ActivityIndicator color={colors.primary} /> : current ? <StatusBadge tone="success" label="Current" /> : null}
            </View>
          </Card>
        );
      })}
    </AppScreen>
  );
}

/** AccountUI: merchant workspace home (UC-07 step 5). Payment tools belong to the wallet module (UC-07 C2). */
export function MerchantWorkspaceScreen({navigation}: NativeStackScreenProps<RootStackParamList, 'MerchantWorkspace'>) {
  const account = useAccountSnapshot();
  const approved = account.merchantStatus === 'Approved';

  if (!approved) {
    return (
      <AppScreen>
        <EmptyState icon="store" title="Merchant workspace unavailable" message={UC07.M1} action={<Button label="View Application" onPress={() => navigation.replace('MerchantStatus')} />} />
      </AppScreen>
    );
  }
  return (
    <AppScreen safeTop>
      <Header icon="store" title={account.application?.businessName ?? 'Merchant workspace'} subtitle="Merchant workspace" />
      <Card padded={false}>
        <View style={styles.list}>
          <SettingsRow icon="briefcase" title="Merchant profile" subtitle="Business details and merchant ID" onPress={() => navigation.navigate('MerchantProfile')} />
        </View>
      </Card>
      <Card>
        <AppText variant="label">Merchant payments</AppText>
        <AppText tone="muted">Payment and QR tools for merchants are part of the wallet module and are not shown here.</AppText>
      </Card>
      <Button label="Switch to Personal Workspace" variant="secondary" icon="swap" onPress={() => navigation.navigate('SwitchWorkspace')} />
    </AppScreen>
  );
}

/** AccountUI: Merchant Profile (UC-07 steps 6-8). Contact details come from the account holder's profile (C4). */
export function MerchantProfileScreen() {
  const controller = useAccountUIController();
  const [profile, setProfile] = useState<MerchantProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setError('');
    controller.loadMerchantProfile({setLoading, showError: setError, onDone: setProfile});
  }, [controller, attempt]);

  return (
    <AppScreen>
      <Header icon="briefcase" title="Merchant profile" subtitle="Only you can see this profile." />
      {loading ? <ActivityIndicator color={colors.primary} style={styles.spinner} accessibilityLabel="Loading" /> : null}
      {error ? (
        <>
          <Banner tone="danger" message={error} />
          <Button label="Try Again" variant="secondary" onPress={() => setAttempt(value => value + 1)} />
        </>
      ) : null}
      {profile ? (
        <>
          <Card>
            <StatusBadge tone="success" label={`Role: ${profile.roleStatus}`} />
            <DetailRow label="Merchant ID" value={profile.merchantId} />
            <DetailRow label="Business name" value={profile.businessName} />
            <DetailRow label="Business type" value={profile.businessType} />
            <DetailRow label="Business category" value={profile.businessCategory} />
          </Card>
          <Card>
            <AppText variant="label">Contact information</AppText>
            <AppText variant="caption" tone="muted">From your profile. Change it in My Profile.</AppText>
            <DetailRow label="Email" value={profile.email} />
            <DetailRow label="Mobile number" value={formatMalaysianMobile(profile.phone)} />
          </Card>
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  option: {flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.xs, borderRadius: radius.md},
  optionCurrent: {backgroundColor: colors.primaryTint},
  optionIcon: {width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  optionText: {flex: 1, gap: 2},
  list: {paddingHorizontal: space.lg},
  spinner: {paddingVertical: space.xl},
});
