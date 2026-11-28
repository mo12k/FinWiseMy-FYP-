/**
 * Every user message in the administrator portal, in ONE place.
 *
 * Wording is copied word for word from the report's use case descriptions
 * (docs/usecases/UC-18-23_administration.md). `messages.test.ts` compares this file with
 * that document, so a wording change must be made in both.
 *
 * The backend never sends sentences. It sends a code such as { "code": "UC20_M5" }, and the
 * UI controller looks the code up here with `messageFor(code)`.
 */

/** UC-18 Log In to Admin Portal (FR-33) */
export const UC18 = {
  M1: "Incorrect email or password.",
  M2: "You do not have permission to access the administrator portal.",
  M3: "Please enter your email address and password.",
} as const;

/** UC-19 Log Out of Admin Portal (FR-34). No confirmation dialog: the report has none. */
export const UC19 = {
  M1: "Your session has expired. Please log in again.",
} as const;

/** UC-20 Manage User Account (FR-35) */
export const UC20 = {
  M1: "Suspend this account? The user will be logged out and unable to log in.",
  M2: "Account suspended.",
  M3: "Account reactivated.",
  M4: "No accounts match your search.",
  M5: "Please enter a reason for the suspension.",
} as const;

/** UC-21 Review Merchant Applications (FR-36) */
export const UC21 = {
  M1: "Approve this merchant application?",
  M2: "Application approved. The user has been notified.",
  M3: "Application rejected. The user has been notified.",
  M4: "Please enter a reason for rejection.",
  M5: "This application has already been reviewed.",
} as const;

/** UC-22 Configure Guidance Rules (FR-37) */
export const UC22 = {
  M1: "Guidance rule updated.",
  M2: "Percentages must be whole numbers.",
  M3: "Default needs, wants and savings must total exactly 100%.",
  M4: "The default savings percentage must not be below the minimum savings percentage.",
} as const;

/** UC-23 View System Report (FR-38) */
export const UC23 = {
  M1: "No data for the selected period.",
  M2: "The report could not be exported. Please try again.",
} as const;

/** Shared messages, same wording as the mobile app (confirmed 27 Nov 2026). */
export const COMMON = {
  NETWORK: "Unable to connect. Please check your internet connection and try again.",
  SERVER_ERROR: "Something went wrong. Please try again later.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait 15 minutes and try again.",
  INVALID_REQUEST: "Something went wrong. Please try again.",
} as const;

const GROUPS = {UC18, UC19, UC20, UC21, UC22, UC23} as const;

/** A code as the backend sends it: `UC20_M5`, `COMMON_NETWORK`, … */
export type AdminMessageCode =
  | {[G in keyof typeof GROUPS]: `${G}_${keyof (typeof GROUPS)[G] & string}`}[keyof typeof GROUPS]
  | `COMMON_${keyof typeof COMMON}`;

export const ADMIN_MESSAGES: Readonly<Record<AdminMessageCode, string>> = Object.freeze(
  Object.fromEntries([
    ...Object.entries(GROUPS).flatMap(([group, messages]) => Object.entries(messages).map(([code, text]) => [`${group}_${code}`, text])),
    ...Object.entries(COMMON).map(([name, text]) => [`COMMON_${name}`, text]),
  ]) as Record<AdminMessageCode, string>,
);

function isMessageCode(code: string): code is AdminMessageCode {
  return Object.prototype.hasOwnProperty.call(ADMIN_MESSAGES, code);
}

/** Text for a backend code. An unknown code shows the general message. */
export function messageFor(code: string): string {
  return isMessageCode(code) ? ADMIN_MESSAGES[code] : COMMON.INVALID_REQUEST;
}
