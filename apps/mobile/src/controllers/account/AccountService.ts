import type {MessageCode} from '../../constants/messages';
import type {MerchantStatus} from '../../models';

/**
 * What AccountUIController needs from the backend. Today it is answered by
 * `placeholderAccountService`; later `accountApi` (HTTP → AccountController) implements the
 * same interface, so screens and the controller do not change.
 */
export type Failure<F extends string = string> = {ok: false; code: MessageCode; field?: F};
export type Result<T = void, F extends string = string> = ({ok: true} & (T extends void ? {} : {value: T})) | Failure<F>;

export type RegistrationForm = {email: string; password: string; displayName: string; phone: string; privacyAccepted: boolean};
export type RegistrationField = 'email' | 'password' | 'displayName' | 'phone' | 'privacy';
export type LoginField = 'email' | 'password';

export type Provider = 'password' | 'google';
export type SignedInUser = {displayName: string; email: string};

/** UC-02 A1/A2: a returning Google user is signed in; a first-time one still needs a FinWiseMY account. */
export type GoogleSignIn =
  | {status: 'signedIn'; user: SignedInUser}
  | {status: 'needsAccount'; displayName: string; email: string};

/** UC-04 A2 / UC-05 A2: identity check with the account password, or Google again for Google accounts. */
export type Reauth = {method: 'password'; password: string} | {method: 'google'};
export type ReauthProof = string;

/** UC-06: what the user types. Contact details come from the profile (UC-07 C4). */
export type MerchantDetails = {businessName: string; businessType: string; businessCategory: string};
export type MerchantApplication = MerchantDetails & {status: 'Pending' | 'Approved' | 'Rejected'; submittedOn: string; rejectionReason?: string};
export type MerchantProfile = MerchantDetails & {email: string; phone: string; merchantId: string; roleStatus: 'Active'};
export type Workspace = 'personal' | 'merchant';

/** What the screens may read about the signed-in account. Never a password or PIN. */
export type AccountSnapshot = {
  signedIn: boolean;
  displayName: string;
  email: string;
  /** International format, e.g. +60123456789. */
  phone: string;
  estimatedIncome: number | null;
  provider: Provider;
  hasPin: boolean;
  /** Time (ms) until which the PIN is locked, or null (UC-05 C2). */
  pinLockedUntil: number | null;
  merchantStatus: MerchantStatus;
  application: MerchantApplication | null;
  workspace: Workspace;
};

export interface AccountService {
  /** True for the placeholder only: the UI may then show "Demo" shortcuts. */
  readonly demo: boolean;
  getSnapshot(): AccountSnapshot;
  subscribe(listener: () => void): () => void;

  register(form: RegistrationForm): Promise<Result<SignedInUser, RegistrationField>>;
  login(email: string, password: string): Promise<Result<SignedInUser, LoginField>>;
  loginWithGoogle(): Promise<Result<GoogleSignIn>>;
  completeGoogleAccount(phone: string, privacyAccepted: boolean): Promise<Result<SignedInUser, 'phone' | 'privacy'>>;
  requestPasswordReset(email: string): Promise<Result>;
  resetPassword(recoveryToken: string, newPassword: string): Promise<Result>;
  logout(): Promise<Result>;

  saveProfile(input: {displayName: string; estimatedIncome: number | null}): Promise<Result>;
  reauthenticate(reauth: Reauth): Promise<Result<ReauthProof>>;
  changePhone(newPhone: string, proof: ReauthProof): Promise<Result<void, 'phone'>>;
  changePassword(currentPassword: string, newPassword: string): Promise<Result<void, 'currentPassword'>>;

  setPin(pin: string): Promise<Result>;
  changePin(currentPin: string, newPin: string): Promise<Result<void, 'currentPin'>>;
  resetPin(newPin: string, proof: ReauthProof): Promise<Result>;

  submitMerchantApplication(details: MerchantDetails): Promise<Result<MerchantApplication>>;
  switchWorkspace(to: Workspace): Promise<Result>;
  getMerchantProfile(): Promise<Result<MerchantProfile>>;

  /** Placeholder only: stands in for the administrator's decision (UC-21) until the portal is connected. */
  demoDecideApplication?(status: 'Approved' | 'Rejected'): void;
}
