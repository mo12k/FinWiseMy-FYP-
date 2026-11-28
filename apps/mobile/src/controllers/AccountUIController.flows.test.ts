import {UC01, UC02, UC03, UC04, UC05, UC06, UC07, COMMON} from '../constants/messages';
import {AccountUIController, AccountView, FormView} from './AccountUIController';
import {PLACEHOLDER, createPlaceholderAccountService} from './account/placeholderAccountService';
import {formatMalaysianMobile, isValidPin, parseIncome} from './account/accountValidation';

/** A fake screen that records what the controller told it to show. */
function fakeForm<F extends string, R = void>() {
  const calls = {fieldErrors: [] as Array<Partial<Record<F, string>>>, errors: [] as string[], messages: [] as string[], done: [] as R[], loading: [] as boolean[], signedIn: 0};
  const view: FormView<F, R> & AccountView<F> = {
    setLoading: value => calls.loading.push(value),
    showFieldErrors: value => calls.fieldErrors.push(value),
    showError: value => calls.errors.push(value),
    showMessage: value => calls.messages.push(value),
    onDone: value => calls.done.push(value),
    onSignedIn: () => { calls.signedIn += 1; },
  };
  return {view, calls, lastFieldErrors: () => calls.fieldErrors.at(-1)};
}

/** A controller with an instant placeholder service, already signed in as the demo user. */
async function signedInController() {
  let clock = 1_000_000;
  const service = createPlaceholderAccountService(0, () => clock);
  const controller = new AccountUIController(service);
  await controller.submitLogin(PLACEHOLDER.demoEmail, PLACEHOLDER.password, fakeForm<'email' | 'password'>().view);
  return {controller, service, advance: (minutes: number) => { clock += minutes * 60_000; }};
}

describe('UC-02 A2 first-time Google sign-in', () => {
  it('asks for the phone number first, then signs in directly the next time', async () => {
    const {controller} = await signedInController();
    const first = fakeForm<never>();
    const needs = jest.fn();
    await controller.signInWithGoogle(first.view, needs);
    expect(needs).toHaveBeenCalledWith({status: 'needsAccount', displayName: 'Google Demo', email: 'google.demo@example.com'});
    expect(first.calls.signedIn).toBe(0);

    const invalid = fakeForm<'phone' | 'privacy'>();
    await controller.completeGoogleAccount('12345', true, invalid.view);
    expect(invalid.lastFieldErrors()).toEqual({phone: UC02.M5});

    const taken = fakeForm<'phone' | 'privacy'>();
    await controller.completeGoogleAccount('012-345 6789', true, taken.view);
    expect(taken.lastFieldErrors()).toEqual({phone: UC02.M6});

    const unticked = fakeForm<'phone' | 'privacy'>();
    await controller.completeGoogleAccount('019-876 5432', false, unticked.view);
    expect(unticked.lastFieldErrors()).toEqual({privacy: UC01.M9});

    const ok = fakeForm<'phone' | 'privacy'>();
    await controller.completeGoogleAccount('019-876 5432', true, ok.view);
    expect(ok.calls.signedIn).toBe(1);

    const again = fakeForm<never>();
    await controller.signInWithGoogle(again.view, needs);
    expect(again.calls.signedIn).toBe(1);
    expect(needs).toHaveBeenCalledTimes(1);
  });
});

describe('UC-02 A6 forgot and reset password', () => {
  it('always answers M3 and checks the email format on screen', async () => {
    const {controller} = await signedInController();
    const bad = fakeForm<'email'>();
    await controller.requestPasswordReset('nope', bad.view);
    expect(bad.lastFieldErrors()).toEqual({email: UC01.M2});

    const registered = fakeForm<'email'>();
    await controller.requestPasswordReset(PLACEHOLDER.demoEmail, registered.view);
    const unknown = fakeForm<'email'>();
    await controller.requestPasswordReset('nobody@example.com', unknown.view);
    expect(registered.calls.messages).toEqual([UC02.M3]);
    expect(unknown.calls.messages).toEqual(registered.calls.messages); // never reveals whether the email exists
  });

  it('shows M9 for a weak password, M10 for a mismatch, M7 for a used link and M4 on success', async () => {
    const {controller} = await signedInController();
    const checks = fakeForm<'password' | 'confirmPassword'>();
    await controller.resetPassword({recoveryToken: 'token', password: 'weak', confirmPassword: 'other'}, checks.view);
    expect(checks.lastFieldErrors()).toEqual({password: UC02.M9, confirmPassword: UC02.M10});

    const expired = fakeForm<'password' | 'confirmPassword'>();
    await controller.resetPassword({recoveryToken: PLACEHOLDER.expiredToken, password: 'Strong#123', confirmPassword: 'Strong#123'}, expired.view);
    expect(expired.calls.errors).toEqual([UC02.M7]);

    const ok = fakeForm<'password' | 'confirmPassword'>();
    await controller.resetPassword({recoveryToken: 'token', password: 'Strong#123', confirmPassword: 'Strong#123'}, ok.view);
    expect(ok.calls.messages).toEqual([UC02.M4]);
    expect(ok.calls.done).toHaveLength(1);
  });
});

describe('UC-03 Log Out', () => {
  it('has the M1 confirmation text and ends the session', async () => {
    const {controller} = await signedInController();
    expect(controller.confirmLogoutMessage()).toBe(UC03.M1);
    expect(controller.getSnapshot().signedIn).toBe(true);
    const view = fakeForm<never>();
    await controller.logout(view.view);
    expect(view.calls.done).toHaveLength(1);
    expect(controller.getSnapshot().signedIn).toBe(false);
  });
});

describe('UC-04 Manage Profile', () => {
  it('rejects an empty name (M11) and a bad income (M12) but allows an empty income', async () => {
    const {controller} = await signedInController();
    const bad = fakeForm<'displayName' | 'income'>();
    await controller.saveProfile({displayName: ' ', income: '-5'}, bad.view);
    expect(bad.lastFieldErrors()).toEqual({displayName: UC04.M11, income: UC04.M12});
    const decimals = fakeForm<'displayName' | 'income'>();
    await controller.saveProfile({displayName: 'Aisyah', income: '3500.123'}, decimals.view);
    expect(decimals.lastFieldErrors()).toEqual({income: UC04.M12});

    const ok = fakeForm<'displayName' | 'income'>();
    await controller.saveProfile({displayName: 'Aisyah', income: ''}, ok.view);
    expect(ok.calls.messages).toEqual([UC04.M1]);
    expect(controller.getSnapshot()).toMatchObject({displayName: 'Aisyah', estimatedIncome: null});
    await controller.saveProfile({displayName: 'Aisyah', income: '3,500.50'}, fakeForm<'displayName' | 'income'>().view);
    expect(controller.getSnapshot().estimatedIncome).toBe(3500.5);
  });

  it('changes the phone only after the identity check (M5 / M3 / M4 / M2)', async () => {
    const {controller} = await signedInController();
    const wrong = fakeForm<'password', string>();
    await controller.verifyIdentity({method: 'password', password: 'Wrong#123'}, 'phone', wrong.view);
    expect(wrong.calls.errors).toEqual([UC04.M5]);

    const proof = fakeForm<'password', string>();
    await controller.verifyIdentity({method: 'password', password: PLACEHOLDER.password}, 'phone', proof.view);
    const token = proof.calls.done[0];

    const invalid = fakeForm<'phone'>();
    await controller.changePhone('12345', token, invalid.view);
    expect(invalid.lastFieldErrors()).toEqual({phone: UC04.M3});
    const taken = fakeForm<'phone'>();
    await controller.changePhone('012-345 6789', token, taken.view);
    expect(taken.lastFieldErrors()).toEqual({phone: UC04.M4});
    const noProof = fakeForm<'phone'>();
    await controller.changePhone('019-876 5432', 'forged', noProof.view);
    expect(noProof.calls.errors).toEqual([UC04.M5]);

    const ok = fakeForm<'phone'>();
    await controller.changePhone('019-876 5432', token, ok.view);
    expect(ok.calls.messages).toEqual([UC04.M2]);
    expect(controller.getSnapshot().phone).toBe('+60198765432');
  });

  it('changes the password with M7 / M8 / M9 / M10 / M6', async () => {
    const {controller} = await signedInController();
    const rules = fakeForm<'currentPassword' | 'newPassword' | 'confirmPassword'>();
    await controller.changePassword({currentPassword: PLACEHOLDER.password, newPassword: 'weak', confirmPassword: 'other'}, rules.view);
    expect(rules.lastFieldErrors()).toEqual({newPassword: UC04.M8, confirmPassword: UC04.M9});
    const same = fakeForm<'currentPassword' | 'newPassword' | 'confirmPassword'>();
    await controller.changePassword({currentPassword: PLACEHOLDER.password, newPassword: PLACEHOLDER.password, confirmPassword: PLACEHOLDER.password}, same.view);
    expect(same.lastFieldErrors()).toEqual({newPassword: UC04.M10});
    const wrong = fakeForm<'currentPassword' | 'newPassword' | 'confirmPassword'>();
    await controller.changePassword({currentPassword: 'Wrong#123', newPassword: 'Strong#123', confirmPassword: 'Strong#123'}, wrong.view);
    expect(wrong.lastFieldErrors()).toEqual({currentPassword: UC04.M7});
    const ok = fakeForm<'currentPassword' | 'newPassword' | 'confirmPassword'>();
    await controller.changePassword({currentPassword: PLACEHOLDER.password, newPassword: 'Strong#123', confirmPassword: 'Strong#123'}, ok.view);
    expect(ok.calls.messages).toEqual([UC04.M6]);
  });

  it('only a Google account is re-authenticated with Google; a password account cannot use it', async () => {
    const {controller} = await signedInController();
    const view = fakeForm<'password', string>();
    await controller.verifyIdentity({method: 'google'}, 'phone', view.view);
    expect(view.calls.errors).toEqual([UC04.M5]);
  });
});

describe('UC-05 Manage Wallet PIN', () => {
  const pinForm = () => fakeForm<'pin' | 'confirmPin'>();

  it('sets a PIN: M3 not 6 digits, M4 mismatch, M1 success, and "Later" gives M8', async () => {
    const {controller} = await signedInController();
    expect(controller.laterMessage()).toBe(UC05.M8);
    const short = pinForm();
    await controller.setPin({pin: '12345', confirmPin: '12345'}, short.view);
    expect(short.lastFieldErrors()).toEqual({pin: UC05.M3});
    const mismatch = pinForm();
    await controller.setPin({pin: '123456', confirmPin: '654321'}, mismatch.view);
    expect(mismatch.lastFieldErrors()).toEqual({confirmPin: UC05.M4});
    expect(controller.getSnapshot().hasPin).toBe(false);
    const ok = pinForm();
    await controller.setPin({pin: '123456', confirmPin: '123456'}, ok.view);
    expect(ok.calls.messages).toEqual([UC05.M1]);
    expect(controller.getSnapshot().hasPin).toBe(true);
  });

  it('changes a PIN: M7 same, M5 wrong, M6 after 5 wrong attempts, M2 success', async () => {
    const {controller, advance} = await signedInController();
    await controller.setPin({pin: '123456', confirmPin: '123456'}, pinForm().view);
    const change = () => fakeForm<'currentPin' | 'newPin' | 'confirmPin'>();

    const same = change();
    await controller.changePin({currentPin: '123456', newPin: '123456', confirmPin: '123456'}, same.view);
    expect(same.lastFieldErrors()).toEqual({newPin: UC05.M7});

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const wrong = change();
      await controller.changePin({currentPin: '000000', newPin: '654321', confirmPin: '654321'}, wrong.view);
      expect(wrong.lastFieldErrors()).toEqual({currentPin: UC05.M5});
    }
    const locking = change();
    await controller.changePin({currentPin: '000000', newPin: '654321', confirmPin: '654321'}, locking.view);
    expect(locking.calls.errors).toEqual([UC05.M6]);
    expect(controller.getSnapshot().pinLockedUntil).not.toBeNull();

    const stillLocked = change();
    await controller.changePin({currentPin: '123456', newPin: '654321', confirmPin: '654321'}, stillLocked.view);
    expect(stillLocked.calls.errors).toEqual([UC05.M6]);

    advance(31);
    const ok = change();
    await controller.changePin({currentPin: '123456', newPin: '654321', confirmPin: '654321'}, ok.view);
    expect(ok.calls.messages).toEqual([UC05.M2]);
  });

  it('forgot PIN: identity check (M10), then a new PIN (M9) that clears the lock', async () => {
    const {controller} = await signedInController();
    await controller.setPin({pin: '123456', confirmPin: '123456'}, pinForm().view);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await controller.changePin({currentPin: '000000', newPin: '654321', confirmPin: '654321'}, fakeForm<'currentPin' | 'newPin' | 'confirmPin'>().view);
    }
    expect(controller.getSnapshot().pinLockedUntil).not.toBeNull();

    const fail = fakeForm<'password', string>();
    await controller.verifyIdentity({method: 'password', password: 'Wrong#123'}, 'pin', fail.view);
    expect(fail.calls.errors).toEqual([UC05.M10]);
    const forged = pinForm();
    await controller.resetPin({pin: '111111', confirmPin: '111111'}, 'forged', forged.view);
    expect(forged.calls.errors).toEqual([UC05.M10]);

    const proof = fakeForm<'password', string>();
    await controller.verifyIdentity({method: 'password', password: PLACEHOLDER.password}, 'pin', proof.view);
    const ok = pinForm();
    await controller.resetPin({pin: '111111', confirmPin: '111111'}, proof.calls.done[0], ok.view);
    expect(ok.calls.messages).toEqual([UC05.M9]);
    expect(controller.getSnapshot().pinLockedUntil).toBeNull();
  });
});

describe('UC-06 / UC-07 merchant application and workspace', () => {
  const details = {businessName: 'Aisyah Kitchen', businessType: 'Sole proprietorship', businessCategory: 'Food & Beverage'};

  it('walks through Pending, Rejected (correct and resubmit) and Approved', async () => {
    const {controller} = await signedInController();
    expect(controller.merchantEntry(controller.getSnapshot())).toEqual({screen: 'MerchantApplication'});

    const empty = fakeForm<'businessName' | 'businessType' | 'businessCategory'>();
    await controller.submitMerchantApplication({businessName: '', businessType: 'x', businessCategory: ' '}, empty.view);
    expect(empty.lastFieldErrors()).toEqual({businessName: UC06.M2, businessCategory: UC06.M2});

    const ok = fakeForm<'businessName' | 'businessType' | 'businessCategory'>();
    await controller.submitMerchantApplication(details, ok.view);
    expect(ok.calls.messages).toEqual([UC06.M1]);
    expect(controller.getSnapshot()).toMatchObject({merchantStatus: 'Pending'});
    expect(controller.merchantEntry(controller.getSnapshot())).toEqual({screen: 'MerchantStatus', message: UC06.M4});

    const again = fakeForm<'businessName' | 'businessType' | 'businessCategory'>();
    await controller.submitMerchantApplication(details, again.view);
    expect(again.calls.errors).toEqual([UC06.M4]);

    controller.demoDecideApplication('Rejected');
    expect(controller.getSnapshot().application).toMatchObject({status: 'Rejected', rejectionReason: 'Business details were incomplete.'});
    expect(controller.merchantEntry(controller.getSnapshot())).toEqual({screen: 'MerchantStatus'});
    await controller.submitMerchantApplication({...details, businessName: 'Aisyah Kitchen Sdn'}, fakeForm<'businessName' | 'businessType' | 'businessCategory'>().view);
    expect(controller.getSnapshot().merchantStatus).toBe('Pending');

    controller.demoDecideApplication('Approved');
    expect(controller.merchantEntry(controller.getSnapshot())).toEqual({screen: 'MerchantStatus', message: UC06.M5});
  });

  it('opens the merchant workspace only when approved (M1) and shows contact details from the profile', async () => {
    const {controller} = await signedInController();
    const early = fakeForm<never>();
    await controller.switchWorkspace('merchant', early.view);
    expect(early.calls.errors).toEqual([UC07.M1]);
    expect(controller.getSnapshot().workspace).toBe('personal');

    await controller.submitMerchantApplication(details, fakeForm<'businessName' | 'businessType' | 'businessCategory'>().view);
    controller.demoDecideApplication('Approved');
    const view = fakeForm<never>();
    await controller.switchWorkspace('merchant', view.view);
    expect(view.calls.done).toHaveLength(1);
    expect(controller.getSnapshot().workspace).toBe('merchant');

    const profile = fakeForm<never, {businessName: string; email: string; phone: string; merchantId: string}>();
    await controller.loadMerchantProfile(profile.view as never);
    expect(profile.calls.done[0]).toMatchObject({businessName: 'Aisyah Kitchen', email: PLACEHOLDER.demoEmail, phone: '+60191112222', merchantId: PLACEHOLDER.merchantId});

    const back = fakeForm<never>();
    await controller.switchWorkspace('personal', back.view);
    expect(controller.getSnapshot().workspace).toBe('personal');
  });
});

describe('account validation helpers', () => {
  it('checks PINs, income and phone display format', () => {
    expect(isValidPin('123456')).toBe(true);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('12345a')).toBe(false);
    expect(parseIncome('')).toBeNull();
    expect(parseIncome('3500')).toBe(3500);
    expect(parseIncome('3500.5')).toBe(3500.5);
    expect(parseIncome('3500.555')).toBeUndefined();
    expect(parseIncome('-1')).toBeUndefined();
    expect(parseIncome('abc')).toBeUndefined();
    expect(formatMalaysianMobile('+60123456789')).toBe('+60 12-345 6789');
    expect(formatMalaysianMobile('+601123456789')).toBe('+60 11-2345 6789');
  });

  it('keeps the shared network message available for banners', () => {
    expect(COMMON.NETWORK).toContain('Unable to connect');
  });
});
