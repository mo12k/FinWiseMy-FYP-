/**
 * Every user message in Account Management, in ONE place.
 *
 * Wording is copied word for word from the report's use case descriptions
 * (docs/usecases/UC-01-07_account_management.md). `messages.test.ts` compares this file with
 * that document, so a wording change must be made in both.
 *
 * The backend never sends sentences. It sends a code such as { "code": "UC01_M7" }, and the
 * UI controller looks the code up here with `messageFor(code)`.
 */

/** UC-01 Register Account (FR-01) */
export const UC01 = {
  M1: 'Your account has been created successfully.',
  M2: 'Please enter a valid email address.',
  M3: 'Please enter a display name.',
  M4: 'Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol.',
  M5: 'Passwords do not match.',
  M6: 'Please enter a valid Malaysian mobile number.',
  M7: 'This email address is already registered.',
  M8: 'This phone number is already linked to another account.',
  // M9 was removed; M10 keeps its number so the other documents stay valid.
  M10: 'Unable to connect. Please check your internet connection and try again.',
} as const;

/** UC-02 Log In (FR-02, FR-04) */
export const UC02 = {
  M1: 'Incorrect email or password.',
  M2: 'Your account has been suspended. Please contact support.',
  M3: 'If this email is registered, a password reset link has been sent.',
  M4: 'Your password has been reset. Please log in with your new password.',
  M5: 'Please enter a valid Malaysian mobile number.',
  M6: 'This phone number is already linked to another account.',
  M7: 'This reset link is invalid or has expired. Please request a new one.',
  M8: 'Please enter your email address and password.',
  M9: 'Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol.',
  M10: 'Passwords do not match.',
} as const;

/** UC-03 Log Out (FR-03) */
export const UC03 = {
  M1: 'Are you sure you want to log out?',
  M2: 'Your session has expired. Please log in again.',
} as const;

/** UC-04 Manage Profile (FR-05) */
export const UC04 = {
  M1: 'Profile updated.',
  M2: 'Phone number updated.',
  M3: 'Please enter a valid Malaysian mobile number.',
  M4: 'This phone number is already linked to another account.',
  M5: 'We could not verify your identity. Your phone number was not changed.',
  M6: 'Your password has been changed.',
  M7: 'The current password is incorrect.',
  M8: 'Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol.',
  M9: 'New passwords do not match.',
  M10: 'The new password must be different from the current password.',
  M11: 'Please enter a display name.',
  M12: 'Please enter a valid income amount, such as 3500.00.',
} as const;

/** UC-05 Manage Wallet PIN (FR-06) */
export const UC05 = {
  M1: 'Wallet PIN set successfully.',
  M2: 'Wallet PIN updated.',
  M3: 'PIN must be exactly 6 digits.',
  M4: 'PINs do not match.',
  M5: 'Incorrect PIN.',
  M6: 'Too many incorrect attempts. Please try again in 30 minutes or reset your PIN.',
  M7: 'The new PIN must be different from the current PIN.',
  M8: 'Please set your wallet PIN before making payments or transfers.',
  M9: 'Your wallet PIN has been reset.',
  M10: 'We could not verify your identity. Your PIN was not changed.',
} as const;

/** UC-06 Manage Merchant Application (FR-07). M3 removed by [REPORT FIX]: no contact field. */
export const UC06 = {
  M1: 'Your merchant application has been submitted for review.',
  M2: 'Please complete all required business details.',
  M4: 'You already have a pending merchant application.',
  M5: 'Your merchant application has been approved. You can now switch to the merchant workspace.',
} as const;

/** UC-07 Access Merchant Workspace (FR-08) */
export const UC07 = {
  M1: 'The merchant workspace is available only after your merchant application is approved.',
  M2: 'Unable to load the workspace. Please try again.',
} as const;

/** Shared messages for all account screens (wording confirmed by Flame, 27 Nov 2026). */
export const COMMON = {
  NETWORK: 'Unable to connect. Please check your internet connection and try again.',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  TOO_MANY_REQUESTS: 'Too many attempts. Please wait 15 minutes and try again.',
  INVALID_REQUEST: 'Something went wrong. Please try again.',
} as const;

const byUseCase = { UC01, UC02, UC03, UC04, UC05, UC06, UC07 } as const;
type UseCaseKey = keyof typeof byUseCase;

/** A code as the backend sends it: `UC01_M7`, `COMMON_NETWORK`, … */
export type MessageCode =
  | { [U in UseCaseKey]: `${U}_${Extract<keyof (typeof byUseCase)[U], string>}` }[UseCaseKey]
  | `COMMON_${keyof typeof COMMON}`;

/** Every code and its text, e.g. MESSAGES.UC01_M7. */
export const MESSAGES: Readonly<Record<MessageCode, string>> = Object.freeze(
  Object.fromEntries([
    ...Object.entries(byUseCase).flatMap(([uc, messages]) =>
      Object.entries(messages).map(([m, text]) => [`${uc}_${m}`, text]),
    ),
    ...Object.entries(COMMON).map(([name, text]) => [`COMMON_${name}`, text]),
  ]) as Record<MessageCode, string>,
);

export function isMessageCode(code: string): code is MessageCode {
  return Object.prototype.hasOwnProperty.call(MESSAGES, code);
}

/** Text for a backend code. Unknown codes show the general "try again" message. */
export function messageFor(code: string): string {
  return isMessageCode(code) ? MESSAGES[code] : COMMON.INVALID_REQUEST;
}
