import type {MerchantStatus} from '../../models';
import {formatDate} from '../../theme/format';
import type {AccountService, AccountSnapshot, MerchantApplication, Provider, RegistrationForm, Reauth} from './AccountService';
import {toMalaysianMobile} from './accountValidation';

/**
 * PLACEHOLDER answers until the real API is connected (no network, nothing saved after the app closes).
 * Answers use the same { code } errors the backend will send, so every message can be shown.
 * These values must NEVER become real accounts, PINs or passwords.
 *
 * Test values (also listed in docs/test-checklist-account.md):
 *   Log in   demo@finwisemy.my       / Demo#1234   → success
 *            suspended@finwisemy.my  / Demo#1234   → UC02_M2 account suspended
 *            any other email/password              → UC02_M1 incorrect email or password
 *   Register taken@finwisemy.my                    → UC01_M7 email already registered
 *            phone 012-345 6789                     → UC01_M8 / UC02_M6 / UC04_M4 phone already linked
 *   Any      offline@finwisemy.my                   → COMMON_NETWORK no connection
 *   Continue with Google: the first time shows the first-time setup (UC-02 A2), then signs in directly.
 *   Reset link (the demo shortcut): token "expired" → UC02_M7.
 */
export const PLACEHOLDER = {
  demoEmail: 'demo@finwisemy.my',
  suspendedEmail: 'suspended@finwisemy.my',
  password: 'Demo#1234',
  takenEmail: 'taken@finwisemy.my',
  takenPhone: '+60123456789',
  offlineEmail: 'offline@finwisemy.my',
  expiredToken: 'expired',
  merchantId: 'MY-M-00042',
  pinLockMinutes: 30,
  maxPinAttempts: 5,
} as const;

const same = (a: string, b: string) => a.trim().toLowerCase() === b;

type State = {
  signedIn: boolean;
  displayName: string;
  email: string;
  phone: string;
  estimatedIncome: number | null;
  provider: Provider;
  password: string;
  googleLinked: boolean;
  pin: string | null;
  pinFailures: number;
  pinLockedUntil: number | null;
  application: MerchantApplication | null;
  workspace: 'personal' | 'merchant';
  proof: string | null;
};

const demoUser = (): Omit<State, 'googleLinked' | 'signedIn'> => ({
  displayName: 'Demo User', email: PLACEHOLDER.demoEmail, phone: '+60191112222', estimatedIncome: 2500, provider: 'password',
  password: PLACEHOLDER.password, pin: null, pinFailures: 0, pinLockedUntil: null, application: null, workspace: 'personal', proof: null,
});

/** delayMs imitates network time so loading spinners can be seen; tests use 0. */
export function createPlaceholderAccountService(delayMs = 600, now: () => number = Date.now): AccountService {
  const wait = () => new Promise(resolve => setTimeout(resolve, delayMs));
  let state: State = {...demoUser(), signedIn: false, googleLinked: false};
  let snapshot: AccountSnapshot;
  const listeners = new Set<() => void>();

  const build = (): AccountSnapshot => {
    const locked = state.pinLockedUntil !== null && state.pinLockedUntil > now();
    const merchantStatus: MerchantStatus = state.application ? state.application.status : 'Not applied';
    return {
      signedIn: state.signedIn, displayName: state.displayName, email: state.email, phone: state.phone,
      estimatedIncome: state.estimatedIncome, provider: state.provider, hasPin: state.pin !== null,
      pinLockedUntil: locked ? state.pinLockedUntil : null, merchantStatus, application: state.application, workspace: state.workspace,
    };
  };
  snapshot = build();
  const update = (changes: Partial<State>) => {
    state = {...state, ...changes};
    snapshot = build();
    listeners.forEach(listener => listener());
  };
  const offline = (email = '') => same(email, PLACEHOLDER.offlineEmail);
  const proofOk = (proof: string) => state.proof !== null && state.proof === proof;

  return {
    demo: true,
    getSnapshot: () => {
      // A lock that has run out disappears on the next read (the snapshot keeps its identity otherwise).
      if (snapshot.pinLockedUntil !== null && snapshot.pinLockedUntil <= now()) snapshot = build();
      return snapshot;
    },
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },

    async register(form: RegistrationForm) {
      await wait();
      if (offline(form.email)) return {ok: false, code: 'COMMON_NETWORK'};
      if (same(form.email, PLACEHOLDER.takenEmail)) return {ok: false, code: 'UC01_M7', field: 'email'};
      const phone = toMalaysianMobile(form.phone);
      if (phone === PLACEHOLDER.takenPhone) return {ok: false, code: 'UC01_M8', field: 'phone'};
      update({...demoUser(), signedIn: true, displayName: form.displayName.trim(), email: form.email.trim(), phone: phone ?? form.phone, estimatedIncome: null, password: form.password, googleLinked: false});
      return {ok: true, value: {displayName: state.displayName, email: state.email}};
    },

    async login(email, password) {
      await wait();
      if (offline(email)) return {ok: false, code: 'COMMON_NETWORK'};
      const knownAccount = same(email, PLACEHOLDER.demoEmail) || same(email, PLACEHOLDER.suspendedEmail);
      if (!knownAccount || password !== PLACEHOLDER.password) return {ok: false, code: 'UC02_M1'};
      if (same(email, PLACEHOLDER.suspendedEmail)) return {ok: false, code: 'UC02_M2'};
      update({...demoUser(), signedIn: true, googleLinked: state.googleLinked});
      return {ok: true, value: {displayName: state.displayName, email: state.email}};
    },

    async loginWithGoogle() {
      await wait();
      if (!state.googleLinked) return {ok: true, value: {status: 'needsAccount', displayName: 'Google Demo', email: 'google.demo@example.com'}};
      update({...demoUser(), signedIn: true, provider: 'google', displayName: 'Google Demo', email: 'google.demo@example.com', googleLinked: true});
      return {ok: true, value: {status: 'signedIn', user: {displayName: state.displayName, email: state.email}}};
    },

    async completeGoogleAccount(phone) {
      await wait();
      const international = toMalaysianMobile(phone);
      if (international === PLACEHOLDER.takenPhone) return {ok: false, code: 'UC02_M6', field: 'phone'};
      update({...demoUser(), signedIn: true, provider: 'google', displayName: 'Google Demo', email: 'google.demo@example.com', phone: international ?? phone, estimatedIncome: null, googleLinked: true});
      return {ok: true, value: {displayName: state.displayName, email: state.email}};
    },

    async requestPasswordReset(email) {
      await wait();
      if (offline(email)) return {ok: false, code: 'COMMON_NETWORK'};
      return {ok: true}; // always the same answer, so it never shows whether the email is registered (NFR-03)
    },

    async resetPassword(recoveryToken, newPassword) {
      await wait();
      if (recoveryToken === PLACEHOLDER.expiredToken) return {ok: false, code: 'UC02_M7'};
      update({password: newPassword});
      return {ok: true};
    },

    async logout() {
      await wait();
      update({signedIn: false, proof: null});
      return {ok: true};
    },

    async saveProfile({displayName, estimatedIncome}) {
      await wait();
      update({displayName, estimatedIncome});
      return {ok: true};
    },

    async reauthenticate(reauth: Reauth) {
      await wait();
      const valid = reauth.method === 'google' ? state.provider === 'google' : state.provider === 'password' && reauth.password === state.password;
      if (!valid) return {ok: false, code: 'UC02_M1'};
      const proof = `proof-${now()}`;
      update({proof});
      return {ok: true, value: proof};
    },

    async changePhone(newPhone, proof) {
      await wait();
      if (!proofOk(proof)) return {ok: false, code: 'UC04_M5'};
      const international = toMalaysianMobile(newPhone);
      if (!international) return {ok: false, code: 'UC04_M3', field: 'phone'};
      if (international === PLACEHOLDER.takenPhone) return {ok: false, code: 'UC04_M4', field: 'phone'};
      update({phone: international, proof: null});
      return {ok: true};
    },

    async changePassword(currentPassword, newPassword) {
      await wait();
      if (currentPassword !== state.password) return {ok: false, code: 'UC04_M7', field: 'currentPassword'};
      update({password: newPassword});
      return {ok: true};
    },

    async setPin(pin) {
      await wait();
      update({pin, pinFailures: 0, pinLockedUntil: null});
      return {ok: true};
    },

    async changePin(currentPin, newPin) {
      await wait();
      if (state.pinLockedUntil !== null && state.pinLockedUntil > now()) return {ok: false, code: 'UC05_M6'};
      if (currentPin !== state.pin) {
        const failures = state.pinFailures + 1;
        if (failures >= PLACEHOLDER.maxPinAttempts) {
          update({pinFailures: 0, pinLockedUntil: now() + PLACEHOLDER.pinLockMinutes * 60_000});
          return {ok: false, code: 'UC05_M6'};
        }
        update({pinFailures: failures});
        return {ok: false, code: 'UC05_M5', field: 'currentPin'};
      }
      update({pin: newPin, pinFailures: 0});
      return {ok: true};
    },

    async resetPin(newPin, proof) {
      await wait();
      if (!proofOk(proof)) return {ok: false, code: 'UC05_M10'};
      update({pin: newPin, pinFailures: 0, pinLockedUntil: null, proof: null}); // clears any PIN lock (UC-05 A2)
      return {ok: true};
    },

    async submitMerchantApplication(details) {
      await wait();
      if (state.application?.status === 'Pending') return {ok: false, code: 'UC06_M4'};
      const application: MerchantApplication = {...details, status: 'Pending', submittedOn: formatDate(new Date(now()))};
      update({application});
      return {ok: true, value: application};
    },

    async switchWorkspace(to) {
      await wait();
      if (to === 'merchant' && state.application?.status !== 'Approved') return {ok: false, code: 'UC07_M1'};
      update({workspace: to});
      return {ok: true};
    },

    async getMerchantProfile() {
      await wait();
      const application = state.application;
      if (application?.status !== 'Approved') return {ok: false, code: 'UC07_M1'};
      return {ok: true, value: {
        businessName: application.businessName, businessType: application.businessType, businessCategory: application.businessCategory,
        email: state.email, phone: state.phone, merchantId: PLACEHOLDER.merchantId, roleStatus: 'Active'},
      };
    },

    demoDecideApplication(status) {
      if (!state.application) return;
      update({application: {...state.application, status, rejectionReason: status === 'Rejected' ? 'Business details were incomplete.' : undefined}});
    },
  };
}

export const placeholderAccountService = createPlaceholderAccountService();
