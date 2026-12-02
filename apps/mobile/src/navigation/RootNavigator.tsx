import React from 'react';
import {StyleSheet} from 'react-native';
import {Icon, IconName} from '../components/Icon';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {MainTabParamList, RootStackParamList} from './routeTypes';
import {WelcomeScreen} from '../screens/auth/WelcomeScreen';
import {PrivacyNoticeScreen} from '../screens/auth/PrivacyNoticeScreen';
import {ForgotPasswordScreen} from '../screens/auth/ForgotPasswordScreen';
import {ResetPasswordScreen} from '../screens/auth/ResetPasswordScreen';
import {GoogleSetupScreen} from '../screens/auth/GoogleSetupScreen';
import {SignInScreen} from '../screens/auth/LoginScreen';
import {RegisterScreen} from '../screens/auth/RegisterScreen';
import {HomeScreen, WalletScreen, BudgetListScreen, SavingsListScreen, MoreScreen} from '../screens/tabs/TabScreens';
import {CashFlowScreen, SpendingInsightsScreen, CategoryTransactionsScreen, WalletTransactionsScreen, WalletActionScreen} from '../screens/finance/FinanceScreens';
import {ReceiptScanScreen} from '../screens/finance/ReceiptScanScreen';
import {BudgetFormScreen, BudgetDetailsScreen, MonthlyReviewScreen, QuarterlyReviewScreen} from '../screens/budgets/BudgetScreens';
import {SavingsFormScreen, SavingsDetailsScreen, ContributionFormScreen} from '../screens/savings/SavingsScreens';
import {GuidanceHomeScreen, GuidanceDetailScreen, GuidanceAllocationScreen, IrregularExpenseReviewScreen, SpendingEstimateScreen, NotificationPreferencesScreen} from '../screens/guidance/GuidanceScreens';
import {NotificationsScreen} from '../screens/account/AccountScreens';
import {ProfileScreen} from '../screens/account/ProfileScreen';
import {ChangePhoneScreen} from '../screens/account/ChangePhoneScreen';
import {ChangePasswordScreen} from '../screens/account/ChangePasswordScreen';
import {SecurityScreen} from '../screens/account/SecurityScreen';
import {ChangePinScreen, ForgotPinScreen, SetPinScreen} from '../screens/account/PinScreens';
import {MerchantApplicationScreen, MerchantStatusScreen} from '../screens/account/MerchantScreens';
import {MerchantProfileScreen, MerchantWorkspaceScreen, SwitchWorkspaceScreen} from '../screens/account/WorkspaceScreens';
import {colors} from '../theme/theme';

const Root = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const icons: Record<keyof MainTabParamList, IconName> = {Home: 'home', Wallet: 'wallet', Budgets: 'budget', Savings: 'savings', More: 'settings'};

function MainTabs() {
  const insets = useSafeAreaInsets();
  return <Tabs.Navigator screenOptions={({route}) => ({headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarHideOnKeyboard: true, tabBarStyle: [styles.tabBar, {height: 62 + insets.bottom, paddingBottom: Math.max(insets.bottom, 7)}], tabBarLabelStyle: styles.tabLabel, tabBarIcon: ({color, focused}) => <Icon name={icons[route.name]} size={22} color={color} strokeWidth={focused ? 2.5 : 1.8} />})}>
    <Tabs.Screen name="Home" component={HomeScreen} />
    <Tabs.Screen name="Wallet" component={WalletScreen} />
    <Tabs.Screen name="Budgets" component={BudgetListScreen} />
    <Tabs.Screen name="Savings" component={SavingsListScreen} />
    <Tabs.Screen name="More" component={MoreScreen} options={{title: 'Settings'}} />
  </Tabs.Navigator>;
}

export function RootNavigator() {
  return <Root.Navigator initialRouteName="Welcome" screenOptions={{headerShadowVisible: false, headerStyle: {backgroundColor: colors.background}, headerTintColor: colors.ink, headerTitleStyle: {fontWeight: '800'}, contentStyle: {backgroundColor: colors.background}}}>
    <Root.Screen name="Welcome" component={WelcomeScreen} options={{headerShown: false}} />
    <Root.Screen name="SignIn" component={SignInScreen} options={{headerShown: false}} />
    <Root.Screen name="Register" component={RegisterScreen} options={{headerShown: false}} />
    <Root.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{title: 'Forgot Password'}} />
    <Root.Screen name="ResetPassword" component={ResetPasswordScreen} options={{title: 'Reset Password'}} />
    <Root.Screen name="GoogleSetup" component={GoogleSetupScreen} options={{title: 'Create Account'}} />
    <Root.Screen name="SetPin" component={SetPinScreen} options={{title: 'Wallet PIN', headerBackVisible: false}} />
    <Root.Screen name="PrivacyNotice" component={PrivacyNoticeScreen} options={{title: 'Privacy Notice'}} />
    <Root.Screen name="MainTabs" component={MainTabs} options={{headerShown: false}} />
    <Root.Screen name="CashFlow" component={CashFlowScreen} options={{title: 'Cash Flow'}} />
    <Root.Screen name="SpendingInsights" component={SpendingInsightsScreen} options={{title: 'Spending Insights'}} />
    <Root.Screen name="CategoryTransactions" component={CategoryTransactionsScreen} options={{title: 'Category Transactions'}} />
    <Root.Screen name="WalletTransactions" component={WalletTransactionsScreen} options={{title: 'Transactions'}} />
    <Root.Screen name="WalletAction" component={WalletActionScreen} options={({route}) => ({title: route.params.action})} />
    <Root.Screen name="ReceiptScan" component={ReceiptScanScreen} options={{headerShown: false}} />
    <Root.Screen name="BudgetForm" component={BudgetFormScreen} options={{title: 'Budget'}} />
    <Root.Screen name="BudgetDetails" component={BudgetDetailsScreen} options={{title: 'Budget Details'}} />
    <Root.Screen name="MonthlyReview" component={MonthlyReviewScreen} options={{title: 'Monthly Review'}} />
    <Root.Screen name="QuarterlyReview" component={QuarterlyReviewScreen} options={{title: 'Quarterly Review'}} />
    <Root.Screen name="SavingsForm" component={SavingsFormScreen} options={{title: 'Savings Goal'}} />
    <Root.Screen name="SavingsDetails" component={SavingsDetailsScreen} options={{title: 'Goal Details'}} />
    <Root.Screen name="ContributionForm" component={ContributionFormScreen} options={{title: 'Contribution'}} />
    <Root.Screen name="GuidanceHome" component={GuidanceHomeScreen} options={{title: 'Guidance'}} />
    <Root.Screen name="GuidanceDetail" component={GuidanceDetailScreen} options={{title: 'Guidance Details'}} />
    <Root.Screen name="GuidanceAllocation" component={GuidanceAllocationScreen} options={{title: 'Allocation Planner'}} />
    <Root.Screen name="IrregularExpenseReview" component={IrregularExpenseReviewScreen} options={{title: 'Expense Review'}} />
    <Root.Screen name="SpendingEstimate" component={SpendingEstimateScreen} options={{title: 'Spending Estimate'}} />
    <Root.Screen name="Notifications" component={NotificationsScreen} options={{title: 'Notifications'}} />
    <Root.Screen name="NotificationPreferences" component={NotificationPreferencesScreen} options={{title: 'Notification Preferences'}} />
    <Root.Screen name="Profile" component={ProfileScreen} options={{title: 'My Profile'}} />
    <Root.Screen name="ChangePhone" component={ChangePhoneScreen} options={{title: 'Change Phone Number'}} />
    <Root.Screen name="ChangePassword" component={ChangePasswordScreen} options={{title: 'Change Password'}} />
    <Root.Screen name="ChangePin" component={ChangePinScreen} options={{title: 'Change PIN'}} />
    <Root.Screen name="ForgotPin" component={ForgotPinScreen} options={{title: 'Reset PIN'}} />
    <Root.Screen name="Security" component={SecurityScreen} options={{title: 'Wallet PIN'}} />
    <Root.Screen name="MerchantApplication" component={MerchantApplicationScreen} options={{title: 'Merchant Application'}} />
    <Root.Screen name="MerchantStatus" component={MerchantStatusScreen} options={{title: 'Application Status'}} />
    <Root.Screen name="SwitchWorkspace" component={SwitchWorkspaceScreen} options={{title: 'Switch Workspace'}} />
    <Root.Screen name="MerchantWorkspace" component={MerchantWorkspaceScreen} options={{headerShown: false}} />
    <Root.Screen name="MerchantProfile" component={MerchantProfileScreen} options={{title: 'Merchant Profile'}} />
  </Root.Navigator>;
}

const styles = StyleSheet.create({tabBar: {paddingTop: 7, backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1}, tabLabel: {fontSize: 11, fontWeight: '800'}});
