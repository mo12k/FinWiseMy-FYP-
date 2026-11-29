import React from 'react';
import ReactTestRenderer, {ReactTestInstance} from 'react-test-renderer';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ToastProvider} from '../../components';
import {UC01, UC02, UC03, UC05, UC06, UC07} from '../../constants/messages';
import {placeholderAccountService} from '../../controllers/account/placeholderAccountService';
import {WelcomeScreen} from '../auth/WelcomeScreen';
import {PrivacyNoticeScreen} from '../auth/PrivacyNoticeScreen';
import {GoogleSetupScreen} from '../auth/GoogleSetupScreen';
import {ForgotPasswordScreen} from '../auth/ForgotPasswordScreen';
import {ResetPasswordScreen} from '../auth/ResetPasswordScreen';
import {SignInScreen} from '../auth/LoginScreen';
import {ProfileScreen} from './ProfileScreen';
import {ChangePhoneScreen} from './ChangePhoneScreen';
import {ChangePasswordScreen} from './ChangePasswordScreen';
import {SecurityScreen} from './SecurityScreen';
import {ChangePinScreen, ForgotPinScreen, SetPinScreen} from './PinScreens';
import {MerchantApplicationScreen, MerchantStatusScreen} from './MerchantScreens';
import {MerchantProfileScreen, MerchantWorkspaceScreen, SwitchWorkspaceScreen} from './WorkspaceScreens';

const mockNavigation = {navigate: jest.fn(), reset: jest.fn(), goBack: jest.fn(), replace: jest.fn()};
jest.mock('@react-navigation/native', () => ({...jest.requireActual('@react-navigation/native'), useNavigation: () => mockNavigation}));

const metrics = {frame: {x: 0, y: 0, width: 390, height: 844}, insets: {top: 0, left: 0, right: 0, bottom: 0}};
const nav = mockNavigation as never;

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render(element: React.ReactElement) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<SafeAreaProvider initialMetrics={metrics}><ToastProvider>{element}</ToastProvider></SafeAreaProvider>);
  });
  mounted.push(tree);
  return tree;
}
const text = (tree: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(tree.toJSON());
const button = (tree: ReactTestRenderer.ReactTestRenderer, label: string): ReactTestInstance =>
  tree.root.find(node => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === label && typeof node.props.onPress === 'function');
const press = (tree: ReactTestRenderer.ReactTestRenderer, label: string) => ReactTestRenderer.act(async () => button(tree, label).props.onPress());
const typeInto = (tree: ReactTestRenderer.ReactTestRenderer, label: string, value: string) =>
  ReactTestRenderer.act(async () => tree.root.find(node => node.props.accessibilityLabel === label && typeof node.props.onChangeText === 'function').props.onChangeText(value));
const flush = (ms = 700) => ReactTestRenderer.act(async () => { jest.advanceTimersByTime(ms); });
/** Lets the placeholder service's pretend network delay pass (fake timers), then returns its answer. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  let answer!: T;
  await ReactTestRenderer.act(async () => { jest.advanceTimersByTime(700); answer = await promise; });
  return answer;
}

beforeEach(() => { jest.useFakeTimers(); Object.values(mockNavigation).forEach(fn => fn.mockClear()); });
afterEach(async () => {
  // Screens listen to the shared placeholder service, so unmount them before the next test changes it.
  await ReactTestRenderer.act(async () => { mounted.splice(0).forEach(tree => tree.unmount()); });
  jest.useRealTimers();
});

describe('account screens render', () => {
  it('shows the welcome, privacy and Google setup screens', async () => {
    expect(text(await render(<WelcomeScreen navigation={nav} route={{key: 'w', name: 'Welcome'} as never} />))).toContain('Register');
    expect(text(await render(<PrivacyNoticeScreen />))).toContain('aggregated spending figures, without personal details');
    const google = await render(<GoogleSetupScreen navigation={nav} route={{key: 'g', name: 'GoogleSetup', params: {displayName: 'Google Demo', email: 'google.demo@example.com'}} as never} />);
    expect(text(google)).toContain('google.demo@example.com');
    expect(button(google, 'Create Account').props.accessibilityState).toMatchObject({disabled: true});
    expect(text(google)).toContain(UC01.M9);
  });

  it('shows every other account screen without crashing', async () => {
    const route = (name: string, params?: object) => ({key: name, name, params}) as never;
    const screens: Array<[string, React.ReactElement]> = [
      ['Forgot your password?', <ForgotPasswordScreen key="a" navigation={nav} route={route('ForgotPassword')} />],
      ['Choose a new password', <ResetPasswordScreen key="b" navigation={nav} route={route('ResetPassword', {recoveryToken: 'demo-token'})} />],
      ['Welcome back', <SignInScreen key="c" navigation={nav} route={route('SignIn')} />],
      ['Personal details', <ProfileScreen key="d" navigation={nav} route={route('Profile')} />],
      ['Verify it is you', <ChangePhoneScreen key="e" navigation={nav} route={route('ChangePhone')} />],
      ['Change password', <ChangePasswordScreen key="f" navigation={nav} route={route('ChangePassword')} />],
      ['PIN status', <SecurityScreen key="g" navigation={nav} route={route('Security')} />],
      ['Set your wallet PIN', <SetPinScreen key="h" navigation={nav} route={route('SetPin', {fromRegistration: true})} />],
      ['Change your wallet PIN', <ChangePinScreen key="i" navigation={nav} route={route('ChangePin')} />],
      ['Verify it is you', <ForgotPinScreen key="j" navigation={nav} route={route('ForgotPin')} />],
      ['Become a merchant', <MerchantApplicationScreen key="k" navigation={nav} route={route('MerchantApplication')} />],
      ['No application yet', <MerchantStatusScreen key="l" navigation={nav} route={route('MerchantStatus')} />],
      ['Switch workspace', <SwitchWorkspaceScreen key="m" navigation={nav} route={route('SwitchWorkspace')} />],
      ['Merchant workspace unavailable', <MerchantWorkspaceScreen key="n" navigation={nav} route={route('MerchantWorkspace')} />],
    ];
    for (const [expected, element] of screens) expect(text(await render(element))).toContain(expected);
    expect(text(await render(<MerchantProfileScreen />))).toContain('Merchant profile');
  });
});

describe('account screens behave', () => {
  it('Forgot Password always answers M3 and hides nothing about the email (UC-02 A6)', async () => {
    const tree = await render(<ForgotPasswordScreen navigation={nav} route={{key: 'f', name: 'ForgotPassword'} as never} />);
    await typeInto(tree, 'Email', 'nobody@example.com');
    await press(tree, 'Send Reset Link');
    await flush();
    expect(text(tree)).toContain(UC02.M3);
    expect(text(tree)).not.toContain('DEMO ONLY');
  });

  it('Reset Password shows M7 and a way to get a new link when the link is expired', async () => {
    const tree = await render(<ResetPasswordScreen navigation={nav} route={{key: 'r', name: 'ResetPassword', params: {recoveryToken: 'expired'}} as never} />);
    await typeInto(tree, 'New password', 'Strong#123');
    await typeInto(tree, 'Confirm new password', 'Strong#123');
    await press(tree, 'Save New Password');
    await flush();
    expect(text(tree)).toContain(UC02.M7);
    await press(tree, 'Request a new link');
    expect(mockNavigation.navigate).toHaveBeenCalledWith('ForgotPassword');
  });

  it('Profile asks for confirmation before logging out (UC-03 M1)', async () => {
    await settle(placeholderAccountService.login('demo@finwisemy.my', 'Demo#1234'));
    const tree = await render(<ProfileScreen navigation={nav} route={{key: 'p', name: 'Profile'} as never} />);
    expect(text(tree)).toContain('Demo User');
    await press(tree, 'Log Out');
    expect(text(tree)).toContain(UC03.M1);
    expect(placeholderAccountService.getSnapshot().signedIn).toBe(true); // nothing happens until the user confirms
  });

  it('Set PIN offers "Later" after registration (UC-05 A6) and Security explains the PIN is missing', async () => {
    const tree = await render(<SetPinScreen navigation={nav} route={{key: 's', name: 'SetPin', params: {fromRegistration: true}} as never} />);
    await press(tree, 'Later');
    expect(mockNavigation.reset).toHaveBeenCalledWith({index: 0, routes: [{name: 'MainTabs'}]});
    const security = await render(<SecurityScreen navigation={nav} route={{key: 'x', name: 'Security'} as never} />);
    expect(text(security)).toContain(UC05.M8);
  });

  it('Switch Workspace says M1 until the merchant application is approved (UC-07 A2)', async () => {
    const tree = await render(<SwitchWorkspaceScreen navigation={nav} route={{key: 'w', name: 'SwitchWorkspace'} as never} />);
    expect(text(tree)).toContain('Current');
    const cards = tree.root.findAll(node => node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function');
    await ReactTestRenderer.act(async () => cards[1].props.onPress()); // the merchant workspace
    await flush();
    expect(text(tree)).toContain(UC07.M1);
    expect(mockNavigation.reset).not.toHaveBeenCalled();
  });

  it('the merchant status screen shows the Pending, Rejected and Approved states (UC-06)', async () => {
    const submitted = await settle(placeholderAccountService.submitMerchantApplication({businessName: 'Aisyah Kitchen', businessType: 'Sole proprietorship', businessCategory: 'Food & Beverage'}));
    expect(submitted.ok).toBe(true);
    const status = () => render(<MerchantStatusScreen navigation={nav} route={{key: 'm', name: 'MerchantStatus', params: {message: UC06.M4}} as never} />);
    let tree = await status();
    expect(text(tree)).toContain('Pending');
    expect(text(tree)).toContain(UC06.M4);

    await ReactTestRenderer.act(async () => placeholderAccountService.demoDecideApplication?.('Rejected'));
    tree = await status();
    expect(text(tree)).toContain('Correct and Resubmit');
    expect(text(tree)).toContain('Business details were incomplete.');

    await ReactTestRenderer.act(async () => placeholderAccountService.demoDecideApplication?.('Approved'));
    tree = await status();
    expect(text(tree)).toContain(UC06.M5);
    expect(text(await render(<MerchantWorkspaceScreen navigation={nav} route={{key: 'mw', name: 'MerchantWorkspace'} as never} />))).toContain('Merchant profile');
    expect(UC07.M1).toContain('approved');
  });
});
