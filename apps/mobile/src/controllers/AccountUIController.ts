import {useMemo, useRef, useSyncExternalStore} from 'react';
import {MessageCode, messageFor} from '../constants/messages';
import type {
  AccountService, AccountSnapshot, GoogleSignIn, LoginField, MerchantDetails, MerchantProfile, Reauth, ReauthProof,
  RegistrationField, RegistrationForm, SignedInUser, Workspace,
} from './account/AccountService';
import {isValidEmail, isValidPin, meetsPasswordRules, parseIncome, toMalaysianMobile} from './account/accountValidation';
import {PLACEHOLDER, placeholderAccountService} from './account/placeholderAccountService';

/**
 * What a screen (View, "AccountUI") must offer so the controller can update it.
 * The controller decides WHAT to show; the screen decides HOW it looks.
 */
export interface AccountView<F extends string> {
  setLoading(loading: boolean): void;
  showFieldErrors(errors: Partial<Record<F, string>>): void;
  showError(message: string): void;
  showMessage(message: string): void;
  /** Called after a successful sign-in or registration. */
  onSignedIn(user: SignedInUser): void;
}

/** The same, for forms that do not sign anyone in. `onDone` receives the result, if there is one. */
export type FormView<F extends string, R = void> = Omit<AccountView<F>, 'onSignedIn'> & {onDone(result: R): void};

export type RegistrationInput = RegistrationForm & {confirmPassword: string};
export type ProfileInput = {displayName: string; income: string};
export type PasswordChangeInput = {currentPassword: string; newPassword: string; confirmPassword: string};
export type PinInput = {pin: string; confirmPin: string};
export type PinChangeInput = {currentPin: string; newPin: string; confirmPin: string};
export type ResetPasswordInput = {recoveryToken: string; password: string; confirmPassword: string};
export type IdentityPurpose = 'phone' | 'pin';

/** UC-06 step 1 / A2 / A4: where "Become a Merchant" leads, and the message to show there. */
export type MerchantEntry = {screen: 'MerchantApplication' | 'MerchantStatus'; message?: string};

/**
 * AccountUIController (brief §3): handles AccountUI events, does simple form checks,
 * calls the account service and tells the View what to show. No business rules here.
 */
export class AccountUIController {
  constructor(private readonly service: AccountService = placeholderAccountService) {}

  /** True while the placeholder answers; screens may then offer clearly marked "Demo" shortcuts. */
  get demo(): boolean { return this.service.demo; }
  getSnapshot(): AccountSnapshot { return this.service.getSnapshot(); }
  subscribe(listener: () => void): () => void { return this.service.subscribe(listener); }

  /* ---------- UC-01 Register Account ---------- */
  /** The form checks of UC-01 step 6. Returns one message code per failing field. */
  validateRegistration(form: RegistrationInput): Partial<Record<RegistrationField | 'confirmPassword', MessageCode>> {
    const errors: Partial<Record<RegistrationField | 'confirmPassword', MessageCode>> = {};
    if (!isValidEmail(form.email)) errors.email = 'UC01_M2';
    if (!form.displayName.trim()) errors.displayName = 'UC01_M3';
    if (!toMalaysianMobile(form.phone)) errors.phone = 'UC01_M6';
    if (!meetsPasswordRules(form.password)) errors.password = 'UC01_M4';
    if (form.confirmPassword !== form.password) errors.confirmPassword = 'UC01_M5';
    return errors;
  }

  async submitRegistration(form: RegistrationInput, view: AccountView<RegistrationField | 'confirmPassword'>): Promise<void> {
    const errors = this.validateRegistration(form);
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.register({...form, email: form.email.trim(), displayName: form.displayName.trim()});
    view.setLoading(false);
    if (!result.ok) return showFailure(view, result.code, result.field);
    view.showMessage(messageFor('UC01_M1'));
    view.onSignedIn(result.value);
  }

  /* ---------- UC-02 Log In ---------- */
  async submitLogin(email: string, password: string, view: AccountView<LoginField>): Promise<void> {
    view.showFieldErrors({});
    if (!email.trim() || !password) return view.showError(messageFor('UC02_M8'));

    view.setLoading(true);
    const result = await this.service.login(email.trim(), password);
    view.setLoading(false);
    // UC-02 A4: the same message for a wrong email and a wrong password (NFR-03).
    if (!result.ok) return view.showError(messageFor(result.code));
    view.onSignedIn(result.value);
  }

  /** UC-02 A1 Continue with Google (simulated until Google sign-in is set up). A first-time user goes to onNeedsAccount (A2). */
  async signInWithGoogle(view: AccountView<never>, onNeedsAccount: (details: Extract<GoogleSignIn, {status: 'needsAccount'}>) => void): Promise<void> {
    view.setLoading(true);
    const result = await this.service.loginWithGoogle();
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    if (result.value.status === 'needsAccount') return onNeedsAccount(result.value);
    view.onSignedIn(result.value.user);
  }

  /** UC-02 A2: first-time Google sign-in. Malaysian mobile number. */
  async completeGoogleAccount(phone: string, view: AccountView<'phone'>): Promise<void> {
    const errors: Partial<Record<'phone', MessageCode>> = {};
    if (!toMalaysianMobile(phone)) errors.phone = 'UC02_M5';
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.completeGoogleAccount(phone);
    view.setLoading(false);
    if (!result.ok) return showFailure(view, result.code, result.field);
    view.onSignedIn(result.value);
  }

  /** UC-02 A6 step 1: Send Reset Link. The answer is always M3 (NFR-03). */
  async requestPasswordReset(email: string, view: FormView<'email'>): Promise<void> {
    view.showFieldErrors({});
    if (!isValidEmail(email)) return view.showFieldErrors({email: messageFor('UC01_M2')});
    view.setLoading(true);
    const result = await this.service.requestPasswordReset(email.trim());
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC02_M3'));
    view.onDone();
  }

  /** Placeholder only: a stand-in for the token that the reset link in the email carries. */
  demoRecoveryToken(expired: boolean): string { return expired ? PLACEHOLDER.expiredToken : 'demo-token'; }

  /** UC-02 A6 step 2: new password twice. M9 rules, M10 mismatch, M7 invalid or used link, M4 success. */
  async resetPassword(input: ResetPasswordInput, view: FormView<'password' | 'confirmPassword'>): Promise<void> {
    const errors: Partial<Record<'password' | 'confirmPassword', MessageCode>> = {};
    if (!meetsPasswordRules(input.password)) errors.password = 'UC02_M9';
    if (input.confirmPassword !== input.password) errors.confirmPassword = 'UC02_M10';
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.resetPassword(input.recoveryToken, input.password);
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC02_M4'));
    view.onDone();
  }

  /* ---------- UC-03 Log Out ---------- */
  confirmLogoutMessage(): string { return messageFor('UC03_M1'); }

  async logout(view: Pick<FormView<never>, 'setLoading' | 'showError' | 'onDone'>): Promise<void> {
    view.setLoading(true);
    const result = await this.service.logout();
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.onDone();
  }

  /* ---------- UC-04 Manage Profile ---------- */
  async saveProfile(input: ProfileInput, view: FormView<'displayName' | 'income'>): Promise<void> {
    const errors: Partial<Record<'displayName' | 'income', MessageCode>> = {};
    const income = parseIncome(input.income);
    if (!input.displayName.trim()) errors.displayName = 'UC04_M11';
    if (income === undefined) errors.income = 'UC04_M12';
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.saveProfile({displayName: input.displayName.trim(), estimatedIncome: income ?? null});
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC04_M1'));
    view.onDone();
  }

  /** UC-04 A2 / UC-05 A2 step 1: prove it is the account holder. A failure shows M5 (phone) or M10 (PIN). */
  async verifyIdentity(reauth: Reauth, purpose: IdentityPurpose, view: FormView<'password', ReauthProof>): Promise<void> {
    view.showFieldErrors({});
    if (reauth.method === 'password' && !reauth.password) return view.showFieldErrors({password: messageFor(purpose === 'phone' ? 'UC04_M5' : 'UC05_M10')});
    view.setLoading(true);
    const result = await this.service.reauthenticate(reauth);
    view.setLoading(false);
    if (result.ok) return view.onDone(result.value);
    if (result.code === 'COMMON_NETWORK') return view.showError(messageFor(result.code));
    view.showError(messageFor(purpose === 'phone' ? 'UC04_M5' : 'UC05_M10'));
  }

  /** UC-04 A2 steps 2-3: the new number. M3 not valid, M4 already linked, M5 identity not verified, M2 success. */
  async changePhone(newPhone: string, proof: ReauthProof, view: FormView<'phone'>): Promise<void> {
    if (!toMalaysianMobile(newPhone)) return view.showFieldErrors({phone: messageFor('UC04_M3')});
    view.showFieldErrors({});
    view.setLoading(true);
    const result = await this.service.changePhone(newPhone, proof);
    view.setLoading(false);
    if (!result.ok) return showFailure(view, result.code, result.field);
    view.showMessage(messageFor('UC04_M2'));
    view.onDone();
  }

  /** UC-04 A5: M7 wrong current, M8 rules, M9 mismatch, M10 same as current, M6 success. */
  async changePassword(input: PasswordChangeInput, view: FormView<'currentPassword' | 'newPassword' | 'confirmPassword'>): Promise<void> {
    const errors: Partial<Record<'currentPassword' | 'newPassword' | 'confirmPassword', MessageCode>> = {};
    if (!input.currentPassword) errors.currentPassword = 'UC04_M7';
    if (!meetsPasswordRules(input.newPassword)) errors.newPassword = 'UC04_M8';
    else if (input.newPassword === input.currentPassword) errors.newPassword = 'UC04_M10';
    if (input.confirmPassword !== input.newPassword) errors.confirmPassword = 'UC04_M9';
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.changePassword(input.currentPassword, input.newPassword);
    view.setLoading(false);
    if (!result.ok) return showFailure(view, result.code, result.field);
    view.showMessage(messageFor('UC04_M6'));
    view.onDone();
  }

  /* ---------- UC-05 Manage Wallet PIN ---------- */
  /** Set PIN: M3 not 6 digits, M4 mismatch, M1 success. */
  async setPin(input: PinInput, view: FormView<'pin' | 'confirmPin'>): Promise<void> {
    const errors = checkNewPin(input.pin, input.confirmPin);
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;
    view.setLoading(true);
    const result = await this.service.setPin(input.pin);
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC05_M1'));
    view.onDone();
  }

  /** UC-05 A6 "Later": the message to show on the way to the home screen. */
  laterMessage(): string { return messageFor('UC05_M8'); }

  /** UC-05 A1: M3 / M4 format, M7 same as current, M5 wrong current, M6 locked, M2 success. */
  async changePin(input: PinChangeInput, view: FormView<'currentPin' | 'newPin' | 'confirmPin'>): Promise<void> {
    const errors: Partial<Record<'currentPin' | 'newPin' | 'confirmPin', MessageCode>> = {};
    if (!isValidPin(input.currentPin)) errors.currentPin = 'UC05_M3';
    const fresh = checkNewPin(input.newPin, input.confirmPin);
    if (fresh.pin) errors.newPin = fresh.pin;
    if (fresh.confirmPin) errors.confirmPin = fresh.confirmPin;
    if (!errors.newPin && !errors.currentPin && input.newPin === input.currentPin) errors.newPin = 'UC05_M7';
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.changePin(input.currentPin, input.newPin);
    view.setLoading(false);
    if (!result.ok) return showFailure(view, result.code, result.field);
    view.showMessage(messageFor('UC05_M2'));
    view.onDone();
  }

  /** UC-05 A2 step 2: the new PIN after the identity check. M10 identity not verified, M9 success (lock cleared). */
  async resetPin(input: PinInput, proof: ReauthProof, view: FormView<'pin' | 'confirmPin'>): Promise<void> {
    const errors = checkNewPin(input.pin, input.confirmPin);
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;
    view.setLoading(true);
    const result = await this.service.resetPin(input.pin, proof);
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC05_M9'));
    view.onDone();
  }

  /* ---------- UC-06 Manage Merchant Application ---------- */
  /** Step 1: Become a Merchant. A2 pending → M4 + status; A4 approved → M5 + status; otherwise the form. */
  merchantEntry(snapshot: AccountSnapshot): MerchantEntry {
    if (snapshot.merchantStatus === 'Pending') return {screen: 'MerchantStatus', message: messageFor('UC06_M4')};
    if (snapshot.merchantStatus === 'Approved') return {screen: 'MerchantStatus', message: messageFor('UC06_M5')};
    if (snapshot.merchantStatus === 'Rejected') return {screen: 'MerchantStatus'}; // A3: reason + Correct and Resubmit
    return {screen: 'MerchantApplication'};
  }

  async submitMerchantApplication(details: MerchantDetails, view: FormView<keyof MerchantDetails>): Promise<void> {
    const errors: Partial<Record<keyof MerchantDetails, MessageCode>> = {};
    (['businessName', 'businessType', 'businessCategory'] as const).forEach(field => { if (!details[field].trim()) errors[field] = 'UC06_M2'; });
    view.showFieldErrors(toText(errors));
    if (Object.keys(errors).length > 0) return;

    view.setLoading(true);
    const result = await this.service.submitMerchantApplication({
      businessName: details.businessName.trim(), businessType: details.businessType.trim(), businessCategory: details.businessCategory.trim(),
    });
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.showMessage(messageFor('UC06_M1'));
    view.onDone();
  }

  /** Placeholder only: the administrator's decision (UC-21) until the portal is connected. */
  demoDecideApplication(status: 'Approved' | 'Rejected'): void { this.service.demoDecideApplication?.(status); }

  /* ---------- UC-07 Access Merchant Workspace ---------- */
  /** M1 if the role is not approved yet, M2 if the workspace cannot load. */
  async switchWorkspace(to: Workspace, view: Pick<FormView<never>, 'setLoading' | 'showError' | 'onDone'>): Promise<void> {
    view.setLoading(true);
    const result = await this.service.switchWorkspace(to);
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.onDone();
  }

  async loadMerchantProfile(view: Pick<FormView<never, MerchantProfile>, 'setLoading' | 'showError' | 'onDone'>): Promise<void> {
    view.setLoading(true);
    const result = await this.service.getMerchantProfile();
    view.setLoading(false);
    if (!result.ok) return view.showError(messageFor(result.code));
    view.onDone(result.value);
  }
}

function checkNewPin(pin: string, confirmPin: string): Partial<Record<'pin' | 'confirmPin', MessageCode>> {
  const errors: Partial<Record<'pin' | 'confirmPin', MessageCode>> = {};
  if (!isValidPin(pin)) errors.pin = 'UC05_M3';
  else if (confirmPin !== pin) errors.confirmPin = 'UC05_M4';
  return errors;
}

function toText<F extends string>(codes: Partial<Record<F, MessageCode>>): Partial<Record<F, string>> {
  return Object.fromEntries(Object.entries(codes).map(([field, code]) => [field, messageFor(code as string)])) as Partial<Record<F, string>>;
}

/** A failure tied to a field is shown under that field; anything else as a banner. */
function showFailure<F extends string>(view: Pick<AccountView<F>, 'showFieldErrors' | 'showError'>, code: MessageCode, field?: string): void {
  if (field) view.showFieldErrors({[field]: messageFor(code)} as Partial<Record<F, string>>);
  else view.showError(messageFor(code));
}

/** One controller per screen; the service can be swapped in tests or when the API is connected. */
export function useAccountUIController(service?: AccountService): AccountUIController {
  const serviceRef = useRef(service);
  return useMemo(() => new AccountUIController(serviceRef.current), []);
}

/** The signed-in account as the screens may read it. Re-renders when it changes. */
export function useAccountSnapshot(service: AccountService = placeholderAccountService): AccountSnapshot {
  return useSyncExternalStore(service.subscribe, service.getSnapshot);
}
