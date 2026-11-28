# Task 3 plan: Account Management (FR-01 to FR-08, UC-01 to UC-07)

> **Status:** draft for review, version 3 (reviewer changes applied). **Approved.** Implementation starts with A0.

## Context
The cleanup is done (branch `cleanup/layered-mvc`). Today the account screens only use fake data from `apps/mobile/src/demo/DemoStore.tsx`, and the backend (`services/api`) has only `/api/health`. This task builds the **first real feature end to end** with the brief's layers and names:

```
AccountUI (screens) -> AccountUIController -> accountApi (HTTP client)
  -> AccountController (NestJS) -> AuthenticationService / ProfileService / WalletPinService / MerchantService
  -> UserModel / WalletPinModel / MerchantModel -> Supabase PostgreSQL
Supabase Auth is called only by the backend services.
```
All other screens (budgets, savings, guidance, notifications, wallet) keep using the demo store.

**Sources:**
- `docs/usecases/UC-01-07_account_management.md`. M-codes are used word for word, and the `[REPORT FIX]` versions are followed (no contact field and no M3 in UC-06).
- NFR-01, NFR-03, NFR-04, NFR-05, NFR-06, NFR-09.

## Confirmed decisions
| Topic | Decision |
|---|---|
| Email confirmation | **Off.** After UC-01 the user is logged in and sent to Set Wallet PIN |
| Password rules (NFR-01) | ≥ 8 chars, upper + lower + digit + symbol. **Enforced by Supabase Auth.** The backend maps Supabase's "weak password" error to M4 / M9 / M8, and the app pre-checks only for quick feedback |
| Wallet PIN | Exactly 6 digits, bcrypt hash only, lock 30 min after 5 consecutive wrong tries |
| Forgot PIN | Re-authenticate with **account password or Google**. Success **clears the lock**, and it is allowed while locked |
| Reset password | **Email link**, single-use, expires in **15 min** (NFR-03, UC-02 C2) |
| Idle timeout | 30 min, **enforced by our backend** (NFR-04) |
| Merchant fields | Business name, business type, business category only |
| Tests | **Jest** for the mobile app and **Vitest** for the backend. Jest was tried first (report Tables 2.10, 2.13), but in ES-module mode it cannot load `@nestjs/throttler` under NestJS 12. Details in `docs/class-list.md` |
| Network errors | One shared message `COMMON_NETWORK`: "Unable to connect. Please check your internet connection and try again." for all account screens |
| Shared NestJS app | **Not final.** Waiting for your teammate. `AccountModule` exports stay undecided until you confirm |
| Find user by phone | **Not built.** Phone stays unique in `+60…` format, so it can be added later without changes |
| Passwords / PINs | Never stored in our tables, never in API responses, never logged |

---

## How it works (simple explanation)
- **Signing in:** the app sends email and password to **our backend**. The backend asks **Supabase Auth** to check them and gets back a *session token*. The app keeps that token in Android's secure storage and sends it with every request. The backend checks the token on every call (`SessionGuard`) and finds out **who you are from the token**, never from what the app sends (NFR-05).
- **Wrong login (NFR-03):** wrong email and wrong password both return the same message (UC-02 M1). Because every login reaches Supabase from our backend's single address, Supabase's own rate limit would treat all users as one. So our backend also limits login and forgot-password attempts **per phone/IP and per email** (`@nestjs/throttler`).
- **Google sign-in:** the app shows the normal Google account picker and gets a Google *ID token*. It sends the token to the backend, which calls Supabase `signInWithIdToken`.
  - **Returning user** (a `users` row exists): logged in.
  - **First time** (UC-02 A2): the backend answers `needsAccount: true`. The app shows the privacy notice and the phone form. The app then calls `POST /accounts/register/google` with the phone and privacy acceptance, and only then is the FinWiseMY account (`users` row) created. Display name is taken from the Google profile.
- **Forgot password by link (UC-02 A6):**
  1. The backend asks Supabase to send the reset email.
  1. The backend asks Supabase to send the reset email (`resetPasswordForEmail`, `redirectTo = finwisemy://reset-password`). Emails go through custom SMTP (Gmail). The Reset Password template is FinWiseMY-branded and keeps `{{ .ConfirmationURL }}` as the link.
  2. The link in the email goes to Supabase. Supabase checks it: it works **once** and only within **15 min** (Email OTP Expiration = 900 s).
  3. Supabase then opens the app: `finwisemy://reset-password#access_token=…&type=recovery`. If the link was used or expired, it opens `finwisemy://reset-password#error_code=otp_expired…` instead, and the app shows UC-02 M7 straight away.
  4. When you tap Save, the app sends the recovery token and the new password to `POST /password/reset`. The backend checks the token with Supabase (`checkRecoveryToken`: a live session that was started by a reset link, opened no more than 15 min ago), saves the new password, then ends that recovery session so the token can't be used a second time.
  - Invalid, used or expired → UC-02 M7.
  - Opening the link needs no connection to our backend. Saving the new password does, like every other screen.
- **Re-authentication** (change phone, forgot PIN): the user either re-enters the account password, or does Google sign-in again. The backend checks it really is the **same user** and then closes that extra check-session. If the check fails → UC-04 M5 / UC-05 M10.
- **Messages:** the backend never sends sentences. It sends a code such as `{ "code": "UC01_M7" }`. The code includes the UC number because each UC has its own M1, M2…. The app has **one file**, `apps/mobile/src/constants/messages.ts`, that turns codes into your exact report wording.
- **Idle sign-out (NFR-04):** the backend stores `last_active_at` for each user. A request more than 30 minutes after the last one is rejected and the Supabase session is ended. **Only user-initiated requests count as activity.** `POST /session/refresh` *checks* the 30-minute rule but **never updates** `last_active_at`, so the app refreshing its token in the background cannot keep a session alive. To avoid a database write on every request, `last_active_at` is only written when the stored value is **older than 1 minute**. The app then shows UC-03 M2 "Your session has expired. Please log in again." The app also runs its own 30-minute timer.
- **Current workspace (UC-07 step 5):** "remembers it as current" is stored on the server in `users.current_workspace`. Switching to merchant first checks the approved role in the backend (UC-07 A2 → M1).

---

## Database (Supabase migration, account tables only)
File: `supabase/migrations/<timestamp>_account_management.sql`. It only **adds** tables, and nothing is deleted.

| Table | Columns | Notes |
|---|---|---|
| `users` | `id uuid PK = auth.users.id`, `email text` (not editable, UC-01 C3), `display_name text not null`, `phone_e164 text unique not null`, `estimated_monthly_income_sen bigint null` (≥ 0), `account_status ('active','suspended') default 'active'`, `is_admin boolean default false`, `current_workspace ('personal','merchant') default 'personal'`, `privacy_accepted_at timestamptz not null`, `last_active_at timestamptz`, `created_at`, `updated_at` | `phone_e164` is now **not null**, because a Google user only gets a row after adding a phone. The unique index enforces NFR-09. `account_status` and `is_admin` are for FR-33/35 later. There is **no password column** |
| `wallet_pins` | `user_id uuid PK FK users`, `pin_hash text not null` (bcrypt), `failed_attempts int default 0`, `locked_until timestamptz null`, `updated_at` | The PIN itself is never stored. A successful reset sets `failed_attempts = 0`, `locked_until = null` |
| `merchant_applications` | `id uuid PK`, `user_id FK`, `business_name`, `business_type`, `business_category`, `status ('pending','approved','rejected')`, `rejection_reason null`, `submitted_at`, `reviewed_at null`, `reviewed_by FK users null` | A resubmission creates a **new row** (history kept). A partial unique index allows only one *pending* application per user (UC-06 C1). There is no contact column |
| `merchants` | `id uuid PK`, `merchant_code text unique` (e.g. `MY-M-00042`), `user_id FK unique`, `business_name`, `business_type`, `business_category`, `status ('active') default 'active'`, `approved_at` | Created when an admin approves (FR-36, later). The merchant profile (UC-07) shows these, **plus email and phone from `users`** |

All tables get **Row Level Security on with no public policies**. Only our backend (secret service key) can read or write them.

**What your teammate's module needs.** How they reach it (importing `AccountModule` in the same NestJS app, or another way) is **waiting for your confirmation**:
- `WalletPinService.verifyPin(userId, pin)` → OK / UC05_M5 incorrect / UC05_M6 locked. This is UC-05 C4 "PIN verification result". The lock counter is shared, so a wrong PIN at payment time also counts.
- `WalletPinService.hasPin(userId)` → if false they show UC-05 M8 ("Please set your wallet PIN before making payments or transfers.").
- `MerchantService.getMerchantStatus(userId)` / `getMerchantProfile(userId)`, and `merchants.id` as the merchant reference in their transactions.
- `users.id` as `owner_user_id` in their tables.
- No "find user by phone" for now.

---

## Backend design (`services/api/src`)
```
common/
  supabase/supabase.provider.ts      Supabase clients (publishable + secret key) from .env
  supabase/supabase-auth.gateway.ts  SupabaseAuthGateway: the ONLY class that calls Supabase Auth (signUp,
                                     signInWithPassword, signInWithIdToken, resetPasswordForEmail, verifyOtp,
                                     updateUserPassword, deleteUser, signOut, getUser). Tests fake it. It is the
                                     "External" lifeline in sequence diagrams and is listed in docs/class-list.md
  guards/session.guard.ts            token check, 30-min idle check, suspended check, sets req.userId
  errors/app-error.ts                AppError('UC01_M7', status) -> { code } JSON
  validation/                        zod schemas + StandardSchemaValidationPipe
  throttling/                        login / forgot-password limits
account/
  account.module.ts                  exports: NOT FINAL until you confirm with your teammate (shared NestJS app?)
  account.controller.ts              AccountController
  authentication.service.ts          AuthenticationService
  profile.service.ts                 ProfileService
  wallet-pin.service.ts              WalletPinService
  merchant.service.ts                MerchantService
  user.model.ts                      UserModel
  wallet-pin.model.ts                WalletPinModel
  merchant.model.ts                  MerchantModel (applications + merchants)
  dto/*.ts                           zod schemas
```
**Rules:**
- The controller only checks input and calls one service method.
- Services hold every rule. Models only read and write their tables.
- No request bodies are logged, and no response contains a password, PIN or hash.

**Endpoints** (all under `/api/accounts`; ✱ = needs sign-in):

| UC | Endpoint → service method | Possible messages |
|---|---|---|
| UC-01 | `POST /register` → `AuthenticationService.registerAccount(dto)`, which uses `UserModel.existsByEmailOrPhone()`, `SupabaseAuthGateway.signUp()`, `UserModel.create()`, and returns a session (logged in). **No half-created accounts:** if `UserModel.create()` fails after sign-up, the service deletes the Supabase auth user (`SupabaseAuthGateway.deleteUser()`). If two people register at the same moment, a unique-index violation on `phone_e164` → **UC01_M8** and on `email` → **UC01_M7**, never a 500 | M1, M2–M9 |
| UC-02 | `POST /login` → `loginWithPassword()` | M1, M2 |
| UC-02 | `POST /login/google` → `loginWithGoogle(idToken)` → session, or `needsAccount` | M2 |
| UC-02 A2 | `POST /register/google` → `registerGoogleAccount(phone, privacyAccepted)` | M5, M6 |
| UC-02 A6 | `POST /password/forgot` → `requestPasswordReset(email)` (always M3) | M3 |
| UC-02 A6 | `POST /password/reset` → `resetPasswordWithLink(recoveryToken, newPassword)` | M4, M7, M9 |
| UC-02/03 | `POST /session/refresh` → `refreshSession()` | UC03_M2 |
| UC-03 | ✱`POST /logout` → `logout()` | — |
| UC-04 | ✱`GET /me` → `ProfileService.getProfile()` (includes `hasPassword` so Google-only accounts hide Change Password, A6) | — |
| UC-04 | ✱`PATCH /me` → `updateProfile(displayName, estimatedIncome)` | M1, M11, M12 |
| UC-04 A2 | ✱`PUT /me/phone` → `changePhoneNumber(newPhone, reauth)` (`reauth` = password or Google token) | M2, M3, M4, M5 |
| UC-04 A5 | ✱`PUT /me/password` → `changePassword(current, new)` | M6, M7, M8, M10 |
| UC-05 | ✱`GET /me/wallet-pin` → `getPinStatus()` (set? locked until?) | — |
| UC-05 | ✱`POST /me/wallet-pin` → `setPin()` | M1, M3 |
| UC-05 A1 | ✱`PUT /me/wallet-pin` → `changePin(current, new)` | M2, M3, M5, M6, M7 |
| UC-05 A2 | ✱`POST /me/wallet-pin/reset` → `resetForgottenPin(reauth, newPin)` | M9, M10, M3 |
| UC-06 | ✱`POST /me/merchant-application` → `MerchantService.submitApplication()` (also resubmit after rejection) | M1, M2, M4 |
| UC-06 | ✱`GET /me/merchant-application` → `getLatestApplication()` (status, date, details, rejection reason) | M5 |
| UC-07 | ✱`PUT /me/workspace` → `switchWorkspace('personal' \| 'merchant')` | M1 |
| UC-07 | ✱`GET /me/merchant` → `getMerchantProfile()` | M1, M2 |

"Passwords do not match" (UC-01 M5, UC-02 M10, UC-04 M9) and "PINs do not match" (UC-05 M4) are checked in the app's UI controller, because confirm fields are never sent to the backend.

**New backend packages:** `@supabase/supabase-js`, `zod`, `bcryptjs`, `libphonenumber-js` (Malaysian mobile → `+60…`), `@nestjs/config`, `@nestjs/throttler`.

## Mobile design (`apps/mobile/src`)
```
config/env.example.ts        committed template;  config/env.ts (git-ignored): API URL + Google web client ID
api/httpClient.ts            base URL, adds token, refreshes once, {code} -> error, network failure -> COMMON_NETWORK
api/accountApi.ts            one function per endpoint
session/sessionStore.ts      tokens in secure storage (react-native-keychain)
session/idleTimer.ts         30-minute idle sign-out -> UC03_M2
controllers/AccountUIController.ts
   submitRegistration(form), submitLogin(email, password), signInWithGoogle(), completeGoogleAccount(phone, privacy),
   requestPasswordReset(email), submitNewPassword(recoveryToken, pw, confirm), confirmLogout(), logout(),
   loadProfile(), saveProfile(), changePhone(newPhone, reauth), changePassword(current, new, confirm),
   setPin(pin, confirm), skipPinForNow(), changePin(current, new, confirm), resetPin(reauth, new, confirm),
   openMerchantApplication(), submitMerchantApplication(details), loadMerchantApplication(),
   switchWorkspace(target), loadMerchantProfile()
   Receives a "view" ({showMessage, showError, confirm, navigate}), e.g. view.showMessage(UC01.M1).
constants/messages.ts        all M-codes from UC-01..UC-07, grouped by UC, word for word, plus COMMON_NETWORK
```
**AccountUI screens** (current files updated, new ones added):
- `auth/AuthScreens.tsx`:
  - Register: email, password + confirm, display name, mobile number, and the privacy checkbox (**Create Account disabled until ticked**, M9).
  - Log In: email/password and Google.
  - Forgot Password, plus Reset Password opened from the email link.
- New `auth/GoogleAccountSetupScreen.tsx`: privacy notice + phone for a first-time Google user.
- `PrivacyNoticeScreen` (in `auth/AuthScreens.tsx`), opened from the privacy link on **Register** and on **Google account setup**. It must say that **only aggregated spending figures without personal details are sent to the AI service** (UC-01 C4).
- `account/AccountScreens.tsx`:
  - Profile: shows the email but not as editable. Edit display name and income. Change Phone. Change Password (hidden for Google-only accounts).
  - Log Out with the M1 confirmation.
  - Merchant application, status, Correct and Resubmit (pre-filled).
  - Switch Workspace (two choices, the current one highlighted).
  - Merchant Profile.
- New `account/WalletPinScreens.tsx`: Set PIN (with a "Later" option → M8), Change PIN, Forgot PIN.
- Android `AndroidManifest.xml` gets a deep link for `finwisemy://reset-password`.

Screens only call the controller. **Keeping the rest working:** `DemoStore.authenticated` and `merchantStatus` are replaced by the real session and merchant status. Everything else in the demo store stays, and the Home greeting and More menu read from the account controller.

**New mobile packages (native, so the Android app is rebuilt once):** `react-native-keychain`, `@react-native-google-signin/google-signin`.

---

## Secrets and settings: what you do yourself (never in chat, never committed)
I'll commit `services/api/.env.example` and `apps/mobile/src/config/env.example.ts` with empty values. `.env` is already git-ignored, and I'll add `apps/mobile/src/config/env.ts`.

| Where | Value / setting |
|---|---|
| `services/api/.env` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`), `SUPABASE_SECRET_KEY` (`sb_secret_…`, **secret**, only in `services/api`), `PORT=3001`, `PUBLIC_API_URL` (not used by the reset link any more; set later) |
| `apps/mobile/src/config/env.ts` | `API_BASE_URL`, `GOOGLE_WEB_CLIENT_ID` (public ID, kept out of git anyway) |
| **Supabase → Authentication → Sign In / Providers → Email** | **Turn OFF "Confirm email"** (UC-01: logged in right after registering). Set **"Email OTP Expiration" = 900 seconds** (15 min). This controls how long the reset link works, and the link already works only once. Set **minimum password length 8** and **password requirements = lowercase, uppercase, digits and symbols** |
| **Supabase → Authentication → Sign In / Providers → Google** | Turn ON. Enter the Google **Web client ID** and **client secret** (typed only in the dashboard). If Google sign-in fails with a "nonce" error, turn on "Skip nonce check" |
| **Supabase → SMTP Settings + Emails → Templates** | Custom SMTP (Gmail app password, typed only in the dashboard). Reset Password template from `docs/setup-account.md` (keeps `{{ .ConfirmationURL }}`) |
| **Supabase → Authentication → URL Configuration** | Add `finwisemy://reset-password` to the Redirect URLs |
| **Google Cloud Console** | OAuth "Web" client + "Android" client (package `com.finwisemymobile` + the SHA-1 of `android/app/debug.keystore`; I'll give the command) |

Supabase dashboard menu names change sometimes. If you can't find a setting, tell me what you see and I'll guide you. Emails go through custom SMTP (Gmail, about 500 a day). Supabase's own auth-email rate limit is under **Authentication → Rate Limits**.

---

## Steps (vertical slices for RAD; one commit each; `npm.cmd run check` after each; I stop if it fails)

**Foundation**
- **A0, you (setup, ~30 min):** the Supabase project, the settings above, the Google OAuth clients and the two env files. Run `! npx supabase login` and `! npx supabase link`. Guide: `docs/setup-account.md`.
- **A1, backend foundation:** keep **Vitest** for the API (Jest was tried and failed, see `docs/class-list.md`). Add packages, config, `SupabaseAuthGateway`, `SessionGuard` (idle + suspended), `AppError`, validation and throttling. Add an empty `AccountModule` with **no exports yet**, `.env.example` and `docs/class-list.md`.
- **A2, database:** migration (4 tables, indexes, RLS, `updated_at` trigger). You run `! npx supabase db push`. Add `docs/database-account.md`.
- **A3, messages:** `messages.ts` with every M-code from the UC file and the backend code list, plus these shared codes (wording confirmed by you, none of them reuses another):
  - `COMMON_NETWORK`: "Unable to connect. Please check your internet connection and try again."
  - `COMMON_SERVER_ERROR`: "Something went wrong. Please try again later."
  - `COMMON_TOO_MANY_REQUESTS`: "Too many attempts. Please wait 15 minutes and try again."
  - `COMMON_INVALID_REQUEST`: "Something went wrong. Please try again."

**Slice 1: UC-01 to UC-03** (register, log in, Google, forgot password, log out)
- **A4, backend:** register (with clean-up and race handling), login, Google + first-time Google account, forgot/reset by link, session refresh (checks idle, never updates activity), logout, plus Vitest tests.
- **A8, mobile foundation:** config, `httpClient`, `accountApi`, `sessionStore`, `idleTimer`, `AccountUIController` (Jest tests with a fake API and a fake view).
- **A9, mobile screens:** UC-01 to UC-03, Privacy Notice, Google setup, the reset-link deep link (Android intent filter for `finwisemy://reset-password`; the Reset Password screen reads `access_token`, or `error_code` → M7, from the link). Remove the "Enter Demo User" shortcut. Add checklist sections for UC-01..03.
- **⏸ STOP:** you test UC-01..UC-03 on your phone and tell me the results.

**Slice 2: UC-04** (profile, phone, password)
- **A5 + A10a:** backend + Vitest tests, then the screens + checklist. **⏸ STOP** for your phone test.

**Slice 3: UC-05** (wallet PIN)
- **A6 + A10b:** backend (lock, reset clears the lock, `verifyPin` / `hasPin`) + Vitest tests, then the screens + checklist. **⏸ STOP** for your phone test.

**Slice 4: UC-06 and UC-07** (merchant application, workspace)
- **A7 + A10c:** backend + Vitest tests, then the screens + checklist, including the approve/reject SQL snippet. Connect the More menu and Home greeting. **⏸ STOP** for your phone test.

**Finish**
- **A11, docs:** `docs/sequence-call-chains.md` (UC-01..UC-07, the real call order including `SupabaseAuthGateway`, brief §6 rules), an updated `docs/screen-map.md` and the completed `docs/test-checklist-account.md`.

**Unit tests (Vitest, `services/api/src/account/*.spec.ts`, fake Models + fake Supabase gateway):**
- **UC-01:** duplicate email (M7) and phone (M8), phone formats (`012-345 6789` → `+60123456789`; non-Malaysian rejected), weak password from Supabase → M4, privacy not accepted refused, success returns a session, users-row insert failure deletes the auth user, unique-violation race on phone → UC01_M8 and on email → UC01_M7.
- **UC-02:** same M1 for a wrong email and a wrong password, suspended → M2, first Google sign-in → `needsAccount` with no row created yet, forgot-password always M3, **even if Supabase reports an email-sending limit or error** (only registered emails get an email, so a different answer would reveal that the email exists), used/expired link → M7.
- **UC-03 / NFR-04:** idle > 30 min → UC03_M2 and the session ended. `/session/refresh` rejects an idle session but does not move `last_active_at`. `last_active_at` is not rewritten if it is under 1 minute old.
- **UC-04:** empty name → M11, income −1 or 10.123 → M12, wrong current password → M7, same password → M10, failed re-auth → M5 with the phone unchanged, Google-only account → change password refused.
- **UC-05:**
  - The PIN is stored as a bcrypt hash and never returned.
  - The 5th wrong PIN → M6 lock, and a correct PIN while locked is still refused.
  - The lock ends after 30 min.
  - Reset while locked works and clears the lock. A failed reset re-auth → M10. New PIN equal to the current one → M7.
- **UC-06/07:** second pending application → M4, resubmit only after rejection, workspace switch without an approved role → UC07_M1, merchant profile includes contact details from `users`.
- **NFR-05:** the userId always comes from the guard, so one user can never read another's data.
- **NFR-01:** responses and errors never contain a password, PIN or hash.

## Verification
- After every step: `npm.cmd run check`, and from A4 onward also `npm.cmd --prefix services/api run test:e2e`.
- `docs/test-checklist-account.md` is a tick-list for your phone with the expected M-message for each check. It covers every basic and alternate flow of UC-01..UC-07.
  - For the idle-timeout test, a dev-only setting shortens 30 min to 1 min.
  - For merchant approve/reject, I'll give an SQL snippet until the admin portal exists.
  - It also checks that the other screens still work on demo data.
- In the Supabase table editor: `wallet_pins.pin_hash` starts with `$2`, phones are stored as `+60…`, and there is no password column anywhere.
