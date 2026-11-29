import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Body, Button, Card, DemoBanner, Eyebrow, Progress, Row, Screen, SectionHeader, TransactionRow} from '../../components/ui';
import {useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import {useDemoStore} from '../../demo/DemoStore';
import {useLogout} from '../account/formHooks';
import {budgetRemaining, budgetStatus, budgetUtilisation, confirmedWalletFlow, currency, goalProgress, goalRemaining, goalSaved} from '../../models';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors} from '../../theme/theme';
import {Icon, IconName} from '../../components/Icon';

type Navigation = NativeStackNavigationProp<RootStackParamList>;
const useRootNavigation = () => useNavigation<Navigation>();

export function HomeScreen() {
  const navigation = useRootNavigation();
  const {budgets, goals, unreadNotifications, walletBalance, transactions} = useDemoStore();
  const profile = useAccountSnapshot();
  const food = budgets.find(item => item.category === 'Food');
  const goal = goals[0];
  const flow = confirmedWalletFlow(transactions);

  return <Screen safeTop contentStyle={styles.homeScreen}>
    <View style={styles.appHeader}>
      <View><Text style={styles.brand}>FinWiseMY</Text><Text style={styles.greeting}>Hi, {profile.displayName}</Text></View>
      <View style={styles.headerActions}>
        <HeaderButton label="Profile" glyph="DU" onPress={() => navigation.navigate('Profile')} />
        <HeaderButton label="Notifications" glyph="🔔" badge={unreadNotifications} onPress={() => navigation.navigate('Notifications')} />
      </View>
    </View>
    <DemoBanner />
    <Pressable accessibilityRole="button" accessibilityLabel="Open wallet" onPress={() => navigation.navigate('MainTabs', {screen: 'Wallet'})} style={({pressed}) => [styles.walletHero, pressed && styles.pressed]}>
      <View style={styles.walletHeroTop}><Text style={styles.walletLabel}>Available wallet balance</Text><Text style={styles.walletPill}>SIMULATED</Text></View>
      <Text style={styles.walletAmount}>{currency(walletBalance)}</Text>
      <View style={styles.walletHeroBottom}><Text style={styles.walletMeta}>November net flow +{currency(flow.net)}</Text><Text style={styles.walletLink}>Open wallet ›</Text></View>
    </Pressable>
    <View style={styles.quickActions}>
      <QuickAction glyph="▦" label="Scan / Pay" onPress={() => navigation.navigate('WalletAction', {action: 'Scan QR / Pay'})} />
      <QuickAction glyph="↗" label="Transfer" onPress={() => navigation.navigate('WalletAction', {action: 'Transfer'})} />
      <QuickAction glyph="↙" label="Receive" onPress={() => navigation.navigate('WalletAction', {action: 'Receive'})} />
      <QuickAction glyph="+" label="Top Up" onPress={() => navigation.navigate('WalletAction', {action: 'Top up'})} />
    </View>
    <SectionHeader title="Your month" action="View cash flow" onPress={() => navigation.navigate('CashFlow')} />
    <View style={styles.previewGrid}>
      <View style={styles.previewCell}><Card compact onPress={() => food ? navigation.navigate('BudgetDetails', {budgetId: food.id}) : navigation.navigate('MainTabs', {screen: 'Budgets'})}>
        <View style={styles.previewHeading}><View style={[styles.miniIcon, styles.budgetIcon]}><Text style={styles.miniIconText}>B</Text></View><Text style={styles.previewLabel}>Monthly budget</Text></View>
        <Text style={styles.previewValue}>{food ? `${Math.round(budgetUtilisation(food))}% used` : 'Not set'}</Text>
        {food ? <><Progress value={budgetUtilisation(food)} /><Text style={styles.previewMeta}>{currency(food.spent)} of {currency(food.limit)} · {budgetStatus(food)}</Text></> : <Text style={styles.previewMeta}>Create your first budget</Text>}
      </Card></View>
      <View style={styles.previewCell}><Card compact onPress={() => goal ? navigation.navigate('SavingsDetails', {goalId: goal.id}) : navigation.navigate('MainTabs', {screen: 'Savings'})}>
        <View style={styles.previewHeading}><View style={[styles.miniIcon, styles.savingsIcon]}><Text style={styles.miniIconText}>S</Text></View><Text style={styles.previewLabel}>Savings goal</Text></View>
        <Text style={styles.previewValue}>{goal ? `${Math.round(goalProgress(goal))}% saved` : 'No goal'}</Text>
        {goal ? <><Progress value={goalProgress(goal)} /><Text style={styles.previewMeta}>{currency(goalSaved(goal))} of {currency(goal.target)} recorded</Text></> : <Text style={styles.previewMeta}>Start a savings goal</Text>}
      </Card></View>
    </View>
    <Pressable accessibilityRole="button" onPress={() => navigation.navigate('GuidanceDetail')} style={({pressed}) => [styles.guidancePreview, pressed && styles.pressed]}>
      <View style={styles.guidanceIcon}><Text style={styles.guidanceGlyph}>!</Text></View>
      <View style={styles.guidanceCopy}><Text style={styles.guidanceEyebrow}>Smart guidance</Text><Text style={styles.guidanceTitle}>Food spending is nearing its limit</Text><Text style={styles.guidanceMeta}>84% used · Based on confirmed spending</Text></View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
    <SectionHeader title="Recent transactions" action="View all" onPress={() => navigation.navigate('WalletTransactions')} />
    <Card compact>{transactions.slice(0, 3).map(transaction => <TransactionRow key={transaction.id} transaction={transaction} onPress={() => navigation.navigate('WalletTransactions')} />)}</Card>
    <View style={styles.twoButtons}><View style={styles.buttonCell}><Button label="Cash Flow" variant="secondary" onPress={() => navigation.navigate('CashFlow')} /></View><View style={styles.buttonCell}><Button label="Spending Insights" variant="secondary" onPress={() => navigation.navigate('SpendingInsights')} /></View></View>
  </Screen>;
}

function HeaderButton({label, glyph, badge, onPress}: {label: string; glyph: string; badge?: number; onPress: () => void}) { return <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={({pressed}) => [styles.headerButton, pressed && styles.pressed]}><Text style={styles.headerGlyph}>{glyph}</Text>{badge ? <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View> : null}</Pressable>; }
function QuickAction({glyph, label, onPress}: {glyph: string; label: string; onPress: () => void}) { return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed}) => [styles.quickAction, pressed && styles.pressed]}><View style={styles.quickIcon}><Text style={styles.quickGlyph}>{glyph}</Text></View><Text style={styles.quickLabel}>{label}</Text></Pressable>; }

export function WalletScreen() {
  const navigation = useRootNavigation(); const {walletBalance, transactions} = useDemoStore(); const flow = confirmedWalletFlow(transactions);
  return <Screen safeTop><View><Eyebrow>Everyday wallet</Eyebrow><Text style={styles.screenTitle}>Wallet</Text></View><DemoBanner /><View style={styles.walletHero}><Text style={styles.walletLabel}>Available wallet balance</Text><Text style={styles.walletAmount}>{currency(walletBalance)}</Text><Text style={styles.walletMeta}>Opening balance RM 450.00 · November flow +{currency(flow.net)}</Text></View><View style={styles.quickActions}><QuickAction glyph="▦" label="Scan / Pay" onPress={() => navigation.navigate('WalletAction', {action: 'Scan QR / Pay'})} /><QuickAction glyph="↗" label="Transfer" onPress={() => navigation.navigate('WalletAction', {action: 'Transfer'})} /><QuickAction glyph="↙" label="Receive" onPress={() => navigation.navigate('WalletAction', {action: 'Receive'})} /><QuickAction glyph="+" label="Top Up" onPress={() => navigation.navigate('WalletAction', {action: 'Top up'})} /></View><SectionHeader title="Latest activity" action="View all" onPress={() => navigation.navigate('WalletTransactions')} /><Card compact>{transactions.slice(0, 4).map(transaction => <TransactionRow key={transaction.id} transaction={transaction} onPress={() => navigation.navigate('WalletTransactions')} />)}</Card><Card accent><Text style={styles.cardTitle}>Safe demonstration</Text><Body>No real money moves in this prototype. Payment, QR and receipt processing will connect through the wallet module&apos;s agreed backend boundary.</Body></Card></Screen>;
}

export function BudgetListScreen() { const navigation = useRootNavigation(); const {budgets} = useDemoStore(); return <Screen safeTop><View style={styles.listHeader}><View><Eyebrow>November 2026</Eyebrow><Text style={styles.screenTitle}>Budgets</Text></View><Button label="+ Create" onPress={() => navigation.navigate('BudgetForm')} /></View><DemoBanner />{budgets.length ? budgets.map(budget => { const usage = budgetUtilisation(budget); return <Card key={budget.id} onPress={() => navigation.navigate('BudgetDetails', {budgetId: budget.id})}><View style={styles.cardHeader}><Text style={styles.cardTitle}>{budget.category}</Text><Text style={styles.status}>{budgetStatus(budget)}</Text></View><Progress value={usage} /><Row label={`${currency(budget.spent)} spent`} value={`${Math.round(usage)}%`} /><Row label="Remaining" value={currency(budgetRemaining(budget))} /><Text style={styles.link}>View details ›</Text></Card>; }) : <Card><Body>No budgets for November. Create one to get started.</Body></Card>}<View style={styles.twoButtons}><View style={styles.buttonCell}><Button label="Monthly Review" variant="secondary" onPress={() => navigation.navigate('MonthlyReview')} /></View><View style={styles.buttonCell}><Button label="Quarterly Review" variant="secondary" onPress={() => navigation.navigate('QuarterlyReview')} /></View></View></Screen>; }

export function SavingsListScreen() { const navigation = useRootNavigation(); const {goals} = useDemoStore(); return <Screen safeTop><View style={styles.listHeader}><View><Eyebrow>Voluntary planning</Eyebrow><Text style={styles.screenTitle}>Savings</Text></View><Button label="+ Goal" onPress={() => navigation.navigate('SavingsForm')} /></View><DemoBanner />{goals.length ? goals.map(goal => { const saved = goalSaved(goal); const progress = goalProgress(goal); return <Card key={goal.id} onPress={() => navigation.navigate('SavingsDetails', {goalId: goal.id})}><View style={styles.cardHeader}><Text style={styles.cardTitle}>{goal.name}</Text><Text style={styles.status}>{progress >= 100 ? 'Achieved' : 'On track'}</Text></View><Progress value={progress} /><Row label="Saved" value={currency(saved)} /><Row label="Remaining" value={currency(goalRemaining(goal))} /><Row label="Target date" value={goal.targetDate} /><Text style={styles.link}>View goal ›</Text></Card>; }) : <Card><Body>No savings goals yet.</Body></Card>}<Body muted>Contributions record goal progress and never deduct money from the wallet.</Body></Screen>; }

export function MoreScreen() {
  const navigation = useRootNavigation();
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const {requestLogout, dialog} = useLogout();
  const openMerchant = () => {
    const entry = controller.merchantEntry(account);
    if (entry.screen === 'MerchantStatus') navigation.navigate('MerchantStatus', entry.message ? {message: entry.message} : undefined);
    else navigation.navigate('MerchantApplication');
  };
  const merchantHint = account.merchantStatus === 'Not applied' ? 'Apply to sell with FinWiseMY' : `Application status: ${account.merchantStatus}`;
  return <Screen safeTop contentStyle={styles.settingsScreen}><Eyebrow>{account.workspace === 'merchant' ? 'Merchant workspace' : 'Personal workspace'}</Eyebrow><Text style={styles.screenTitle}>Settings</Text>
    <SettingsGroup title="Financial tools">
      <SettingsOption icon="income" title="Cash Flow" subtitle="Wallet inflows, outflows and net flow" onPress={() => navigation.navigate('CashFlow')} />
      <SettingsOption icon="budget" title="Spending Insights" subtitle="Confirmed expense spending by category" onPress={() => navigation.navigate('SpendingInsights')} />
      <SettingsOption icon="info" title="Financial Guidance" subtitle="Rule-based messages and allocation reference" onPress={() => navigation.navigate('GuidanceHome')} />
    </SettingsGroup>
    <SettingsGroup title="Account & profile">
      <SettingsOption icon="profile" title="Personal Information" subtitle="Personal details, phone number and password" onPress={() => navigation.navigate('Profile')} />
      <SettingsOption icon="store" title={account.merchantStatus === 'Not applied' ? 'Become a Merchant' : 'Merchant Application'} subtitle={merchantHint} onPress={openMerchant} />
      {account.merchantStatus !== 'Not applied' ? <SettingsOption icon="swap" title="Switch Workspace" subtitle="Personal or merchant workspace" onPress={() => navigation.navigate('SwitchWorkspace')} /> : null}
    </SettingsGroup>
    <SettingsGroup title="App preferences">
      <SettingsOption icon="notifications" title="Notification Preferences" subtitle="Choose your in-app messages" onPress={() => navigation.navigate('NotificationPreferences')} />
    </SettingsGroup>
    <SettingsGroup title="Security & privacy">
      <SettingsOption icon="pin" title="Wallet PIN" subtitle={account.hasPin ? 'Change or reset your PIN' : 'Not set yet'} onPress={() => navigation.navigate('Security')} />
      <SettingsOption icon="privacy" title="Privacy Notice" subtitle="How financial and optional AI data is used" onPress={() => navigation.navigate('PrivacyNotice')} />
    </SettingsGroup>
    <View style={styles.dangerCard}><View style={styles.dangerCopy}><Text style={styles.dangerTitle}>Sign out</Text><Text style={styles.dangerSubtitle}>Log out of your FinWiseMY account</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Log Out" onPress={requestLogout} style={({pressed}) => [styles.logoutButton, pressed && styles.pressed]}><Icon name="logout" size={19} color={colors.danger} /><Text style={styles.logoutText}>Log Out</Text></Pressable></View>
    {dialog}
  </Screen>;
}
function SettingsGroup({title, children}: React.PropsWithChildren<{title: string}>) { return <View style={styles.settingsGroup}><Text style={styles.settingsSectionTitle}>{title}</Text><View style={styles.settingsCard}>{children}</View></View>; }
function SettingsOption({icon, title, subtitle, onPress}: {icon: IconName; title: string; subtitle: string; onPress: () => void}) { return <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} onPress={onPress} style={({pressed}) => [styles.settingsRow, pressed && styles.settingsRowPressed]}><View style={styles.settingsIcon}><Icon name={icon} size={20} color={colors.primary} /></View><View style={styles.settingsText}><Text style={styles.settingsTitle}>{title}</Text><Text style={styles.settingsSubtitle}>{subtitle}</Text></View><Icon name="chevronRight" size={20} color={colors.muted} /></Pressable>; }
const styles = StyleSheet.create({settingsScreen: {paddingBottom: 36}, settingsGroup: {gap: 8}, settingsSectionTitle: {fontSize: 15, fontWeight: '800', color: colors.ink, paddingHorizontal: 3}, settingsCard: {backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, overflow: 'hidden'}, settingsRow: {minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border}, settingsRowPressed: {opacity: 0.65}, settingsIcon: {width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'}, settingsText: {flex: 1, gap: 3}, settingsTitle: {fontSize: 15, fontWeight: '800', color: colors.ink}, settingsSubtitle: {fontSize: 12, lineHeight: 17, color: colors.muted}, dangerCard: {backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: colors.danger, borderRadius: 20, padding: 16, gap: 14}, dangerCopy: {gap: 3}, dangerTitle: {fontSize: 15, fontWeight: '800', color: colors.danger}, dangerSubtitle: {fontSize: 12, color: colors.muted}, logoutButton: {minHeight: 46, borderWidth: 1, borderColor: colors.danger, borderRadius: 14, backgroundColor: '#FFF', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center'}, logoutText: {fontSize: 14, fontWeight: '800', color: colors.danger},
  homeScreen: {paddingTop: 10}, appHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}, brand: {fontSize: 24, fontWeight: '900', letterSpacing: -0.8, color: colors.ink}, greeting: {fontSize: 13, color: colors.muted, marginTop: 2}, headerActions: {flexDirection: 'row', gap: 9}, headerButton: {width: 42, height: 42, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center'}, headerGlyph: {fontSize: 15, fontWeight: '900', color: colors.primaryDark}, badge: {position: 'absolute', right: -4, top: -5, minWidth: 18, height: 18, borderRadius: 99, paddingHorizontal: 4, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.background}, badgeText: {fontSize: 9, fontWeight: '900', color: '#FFF'},
  walletHero: {backgroundColor: colors.wallet, borderRadius: 25, padding: 20, gap: 9, shadowColor: '#062B25', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: {width: 0, height: 9}, elevation: 5}, walletHeroTop: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}, walletLabel: {fontSize: 13, fontWeight: '700', color: '#BFE6DE'}, walletPill: {fontSize: 9, fontWeight: '900', color: '#DDF9F3', borderWidth: 1, borderColor: '#3D766B', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4}, walletAmount: {fontSize: 38, lineHeight: 46, fontWeight: '900', letterSpacing: -1.3, color: '#FFF'}, walletHeroBottom: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}, walletMeta: {fontSize: 12, color: '#BFE6DE'}, walletLink: {fontSize: 12, color: '#FFF', fontWeight: '800'},
  quickActions: {flexDirection: 'row', justifyContent: 'space-between', gap: 7, paddingVertical: 2}, quickAction: {flex: 1, minWidth: 0, alignItems: 'center', gap: 7}, quickIcon: {width: 51, height: 51, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'}, quickGlyph: {fontSize: 23, fontWeight: '900', color: colors.primaryDark}, quickLabel: {fontSize: 11, lineHeight: 14, textAlign: 'center', fontWeight: '800', color: colors.ink}, pressed: {opacity: 0.66},
  previewGrid: {flexDirection: 'row', gap: 10, alignItems: 'stretch'}, previewCell: {flex: 1}, previewHeading: {flexDirection: 'row', alignItems: 'center', gap: 7}, miniIcon: {width: 25, height: 25, borderRadius: 9, alignItems: 'center', justifyContent: 'center'}, budgetIcon: {backgroundColor: colors.warningSoft}, savingsIcon: {backgroundColor: colors.primarySoft}, miniIconText: {fontSize: 11, fontWeight: '900', color: colors.primaryDark}, previewLabel: {fontSize: 12, fontWeight: '800', color: colors.muted, flex: 1}, previewValue: {fontSize: 19, fontWeight: '900', color: colors.ink}, previewMeta: {fontSize: 10, lineHeight: 14, color: colors.muted},
  guidancePreview: {backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: '#F0D8AD', borderRadius: 19, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 11}, guidanceIcon: {width: 39, height: 39, borderRadius: 14, backgroundColor: '#F4D39A', alignItems: 'center', justifyContent: 'center'}, guidanceGlyph: {fontSize: 20, fontWeight: '900', color: colors.warning}, guidanceCopy: {flex: 1, gap: 2}, guidanceEyebrow: {fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.7, color: colors.warning}, guidanceTitle: {fontSize: 14, fontWeight: '900', color: colors.ink}, guidanceMeta: {fontSize: 11, color: colors.muted}, chevron: {fontSize: 28, color: colors.primary},
  twoButtons: {flexDirection: 'row', gap: 10}, buttonCell: {flex: 1}, screenTitle: {fontSize: 31, lineHeight: 38, fontWeight: '900', letterSpacing: -0.8, color: colors.ink}, listHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12}, cardHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12}, cardTitle: {fontSize: 17, fontWeight: '800', color: colors.ink}, link: {color: colors.primary, fontWeight: '800'}, status: {fontSize: 11, fontWeight: '800', color: colors.primaryDark, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 99}, menuRow: {flexDirection: 'row', alignItems: 'center', gap: 12}, menuIcon: {width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'}, menuGlyph: {fontSize: 11, fontWeight: '900', color: colors.primaryDark}, menuText: {flex: 1, gap: 2},
});
