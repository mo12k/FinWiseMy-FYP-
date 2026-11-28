/**
 * Every message code the backend may send as `{ code }`, grouped by use case.
 * The wording lives only in the mobile app (apps/mobile/src/constants/messages.ts).
 *
 * Success messages (e.g. UC01_M1) and checks done only in the app ("passwords do not match",
 * "UC01_M10 / COMMON_NETWORK no connection") are not listed: the backend never sends them.
 * `message-codes.spec.ts` checks that every code here exists in the use case document.
 */
export const ApiCode = {
  UC01: { InvalidEmail: 'UC01_M2', MissingDisplayName: 'UC01_M3', WeakPassword: 'UC01_M4', InvalidPhone: 'UC01_M6', EmailTaken: 'UC01_M7', PhoneTaken: 'UC01_M8', PrivacyNotAccepted: 'UC01_M9' },
  UC02: { WrongCredentials: 'UC02_M1', Suspended: 'UC02_M2', InvalidPhone: 'UC02_M5', PhoneTaken: 'UC02_M6', InvalidResetLink: 'UC02_M7', MissingCredentials: 'UC02_M8', WeakPassword: 'UC02_M9' },
  UC03: { SessionExpired: 'UC03_M2' },
  UC04: { InvalidPhone: 'UC04_M3', PhoneTaken: 'UC04_M4', ReauthFailedPhone: 'UC04_M5', WrongCurrentPassword: 'UC04_M7', WeakPassword: 'UC04_M8', SamePassword: 'UC04_M10', MissingDisplayName: 'UC04_M11', InvalidIncome: 'UC04_M12' },
  UC05: { InvalidPin: 'UC05_M3', WrongPin: 'UC05_M5', PinLocked: 'UC05_M6', SamePin: 'UC05_M7', PinNotSet: 'UC05_M8', ReauthFailedPin: 'UC05_M10' },
  UC06: { MissingBusinessDetails: 'UC06_M2', AlreadyPending: 'UC06_M4' },
  UC07: { NotApprovedMerchant: 'UC07_M1', WorkspaceUnavailable: 'UC07_M2' },
  COMMON: { ServerError: 'COMMON_SERVER_ERROR', TooManyRequests: 'COMMON_TOO_MANY_REQUESTS', InvalidRequest: 'COMMON_INVALID_REQUEST' },
} as const;

type Values<T> = T[keyof T];
export type ApiMessageCode = Values<{ [G in keyof typeof ApiCode]: Values<(typeof ApiCode)[G]> }>;

export const ALL_API_CODES: readonly ApiMessageCode[] = Object.values(ApiCode).flatMap(group => Object.values(group));
