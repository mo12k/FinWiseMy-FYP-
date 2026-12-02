# FinWiseMY class list (Flame's module)

Names follow the brief (`docs/FinWiseMY_Code_Review_Brief_for_Claude_Code.md`, section 3) and are
used as lifeline names in the sequence diagrams. **Status** shows what exists in the code today.

## Testing tools (decision, 27 Nov 2026)

| Part | Test tool |
|---|---|
| Mobile app (`apps/mobile`) | **Jest** |
| Backend API (`services/api`) | **Vitest** |
| Administrator portal (`apps/admin`) | none yet |

**Why the backend uses Vitest, not Jest:** NestJS 12 packages are ES modules only, so Jest has to
run in its experimental ES-module mode (`--experimental-vm-modules`). In that mode Jest cannot load
`@nestjs/throttler`, which is still a CommonJS package that `require()`s NestJS. Jest stops with
*"Cannot require() ES Module … in a cycle"*. The real server (plain Node.js) is not affected. Vitest
loads both module styles, and its test API (`describe`, `it`, `expect`, `vi.fn()`) is almost the
same as Jest's. Report wording: **"Jest (mobile) and Vitest (backend)"**.

## Account Management (FR-01 to FR-08)

| Layer | Class | File | Status |
|---|---|---|---|
| View | `AccountUI` | `apps/mobile/src/screens/auth/*`, `apps/mobile/src/screens/account/*` | UI done with placeholder answers |
| UI controller | `AccountUIController` | `apps/mobile/src/controllers/AccountUIController.ts` | done for UC-01..UC-07 (placeholder service); the real `accountApi` is plugged in later |
| Service interface | `AccountService` | `apps/mobile/src/controllers/account/AccountService.ts` | the one interface the controller needs; `placeholderAccountService` answers it today |
| HTTP client | `accountApi` | `apps/mobile/src/api/accountApi.ts` | planned (A8) |
| API controller | `AccountController` | `services/api/src/account/account.controller.ts` | planned (A4) |
| Service | `AuthenticationService` | `services/api/src/account/authentication.service.ts` | planned (A4) |
| Service | `ProfileService` | `services/api/src/account/profile.service.ts` | planned (A5) |
| Service | `WalletPinService` | `services/api/src/account/wallet-pin.service.ts` | planned (A6) |
| Service | `MerchantService` | `services/api/src/account/merchant.service.ts` | planned (A7) |
| Model | `UserModel` | `services/api/src/account/user.model.ts` | planned (A4) |
| Model | `WalletPinModel` | `services/api/src/account/wallet-pin.model.ts` | planned (A6) |
| Model | `MerchantModel` | `services/api/src/account/merchant.model.ts` | planned (A7) |

### Account Management: agreed method names (28 Nov 2026)

These names are used in `docs/sequence-call-chains.md` and must be used exactly when A4 to A7 are built.
**Service** method names come from the plan. **Controller**, **Model** and the extra **mobile** names were agreed on
28 Nov 2026 (`PLANNED-NAMED`). Service methods take the user id from `SessionGuard`, so it is not shown in their arguments.

**`AccountController`** (`services/api/src/account/account.controller.ts`, all routes under `/api/accounts`; signed-in routes run `SessionGuard` first)

| Method | Route | Calls | UC |
|---|---|---|---|
| `register(dto)` | `POST /register` | `AuthenticationService.registerAccount` | UC-01 |
| `login(dto)` | `POST /login` | `AuthenticationService.loginWithPassword` | UC-02 |
| `loginWithGoogle(dto)` | `POST /login/google` | `AuthenticationService.loginWithGoogle` | UC-02 A1 |
| `registerGoogle(dto)` | `POST /register/google` | `AuthenticationService.registerGoogleAccount` | UC-02 A2 |
| `forgotPassword(dto)` | `POST /password/forgot` | `AuthenticationService.requestPasswordReset` | UC-02 A6 |
| `resetPassword(dto)` | `POST /password/reset` | `AuthenticationService.resetPasswordWithLink` | UC-02 A6 |
| `refreshSession(dto)` | `POST /session/refresh` | `AuthenticationService.refreshSession` | UC-02/03 |
| `logout(session)` | `POST /logout` | `AuthenticationService.logout` | UC-03 |
| `getProfile(session)` | `GET /me` | `ProfileService.getProfile` | UC-04 |
| `updateProfile(session, dto)` | `PATCH /me` | `ProfileService.updateProfile` | UC-04 |
| `changePhone(session, dto)` | `PUT /me/phone` | `ProfileService.changePhoneNumber(newPhone, reauth)` | UC-04 A2 |
| `changePassword(session, dto)` | `PUT /me/password` | `ProfileService.changePassword` | UC-04 A5 |
| `getPinStatus(session)` | `GET /me/wallet-pin` | `WalletPinService.getPinStatus` | UC-05 |
| `setPin(session, dto)` | `POST /me/wallet-pin` | `WalletPinService.setPin` | UC-05 |
| `changePin(session, dto)` | `PUT /me/wallet-pin` | `WalletPinService.changePin` | UC-05 A1 |
| `resetPin(session, dto)` | `POST /me/wallet-pin/reset` | `WalletPinService.resetForgottenPin(reauth, newPin)` | UC-05 A2 |
| `submitMerchantApplication(session, dto)` | `POST /me/merchant-application` | `MerchantService.submitApplication` | UC-06 |
| `getMerchantApplication(session)` | `GET /me/merchant-application` | `MerchantService.getLatestApplication` | UC-06 |
| `switchWorkspace(session, dto)` | `PUT /me/workspace` | `MerchantService.switchWorkspace` | UC-07 |
| `getMerchantProfile(session)` | `GET /me/merchant` | `MerchantService.getMerchantProfile` | UC-07 |

`reauth` is the account password or a Google ID token. There is no separate re-authentication route: the mobile
`AccountService.reauthenticate` step will be merged into `changePhone` and `resetPin` when the real API is connected.

**Services** (names from the plan)

| Class | Methods |
|---|---|
| `AuthenticationService` | `registerAccount`, `loginWithPassword`, `loginWithGoogle`, `registerGoogleAccount`, `requestPasswordReset`, `resetPasswordWithLink`, `refreshSession`, `logout` |
| `ProfileService` | `getProfile`, `updateProfile`, `changePhoneNumber`, `changePassword` |
| `WalletPinService` | `getPinStatus`, `setPin`, `changePin`, `resetForgottenPin`, and for the teammate's module `verifyPin`, `hasPin` |
| `MerchantService` | `submitApplication`, `getLatestApplication`, `switchWorkspace`, `getMerchantProfile`, and for the teammate's module `getMerchantStatus` |

**Models** (Models only read and write their tables; every rule stays in the Services)

| Class | Method | Does |
|---|---|---|
| `UserModel` | `findById(userId)` | user row, or none |
| | `findByEmail(email)` | user row, or none (UC-01 M7) |
| | `findByPhone(phoneE164)` | user row, or none (UC-01 M8, UC-02 M6, UC-04 M4) |
| | `create(newUser)` | new row; a unique-index violation on email or phone is reported so the service can answer M7 or M8 |
| | `updateProfile(userId, changes)` | display name and income |
| | `updatePhone(userId, phoneE164)` | phone |
| | `updateWorkspace(userId, workspace)` | `current_workspace` |
| | `findSessionState(userId)`, `recordActivity(userId, at)` | implement `SessionUserStore` (already defined in `session.guard.ts`) |
| `WalletPinModel` | `findByUserId(userId)` | hash, failed attempts, locked until |
| | `save(userId, pinHash)` | insert or replace the hash; sets failed attempts to 0 and clears the lock |
| | `updateAttempts(userId, failedAttempts, lockedUntil)` | count and lock after a wrong PIN |
| `MerchantModel` | `findLatestApplication(userId)` | newest application, or none |
| | `createApplication(userId, details)` | new Pending application (a second pending one is refused by the unique index) |
| | `findMerchantByUserId(userId)` | the approved merchant record, or none |

`UserModel.existsByEmailOrPhone` (brief, plan) is replaced by `findByEmail` and `findByPhone`: UC-01 needs a separate answer for M7 and M8.

**Mobile additions** (`AccountService`, `accountApi`, `AccountUIController`)

| Class | Method | Tag |
|---|---|---|
| `AccountService` / `accountApi` | `getProfile()`, `getPinStatus()`, `getMerchantApplication()` | PLANNED-NAMED |
| `AccountUIController` | `loadProfile()`, `loadMerchantApplication()` (plan names), `loadPinStatus()` | PLANNED / PLANNED-NAMED |
| `AccountService.changePhone`, `AccountService.resetPin`, `AccountUIController.changePhone`, `AccountUIController.resetPin` | the `proof` argument becomes `reauth` (password or Google ID token) | required change |
| `AccountUIController.switchWorkspace` | any failure except `UC07_M1` shows `UC07.M2` | required change |

## Shared infrastructure (backend `services/api/src/common`)

| Class | File | Role | Status |
|---|---|---|---|
| `SupabaseAuthGateway` | `common/supabase/supabase-auth.gateway.ts` | **The only class that calls Supabase Auth** (sign-up, sign-in, Google ID token, refresh, reset email (opens `finwisemy://reset-password`), check recovery token, change password, delete user, sign-out, get user). It is the "External" lifeline in the sequence diagrams | ✅ A1 |
| `SupabaseClients` | `common/supabase/supabase-clients.ts` | Creates the backend's Supabase clients (a fresh sign-in client per call, plus the service client for Models) | ✅ A1 |
| `SessionGuard` | `common/guards/session.guard.ts` | Runs before signed-in routes: checks the token, blocks suspended accounts, enforces the 30-min idle timeout (NFR-04), takes the userId from the token (NFR-05) | ✅ A1 |
| `AuthThrottlerGuard` | `common/throttling/auth-throttling.ts` | Limits login / forgot-password attempts per IP and per email (NFR-03) | ✅ A1 |
| `AppConfig` | `common/config/app-config.ts` | Reads `services/api/.env` | ✅ A1 |
| `AppError`, `AppExceptionFilter` | `common/errors/*` | Every error is sent as `{ code }` (an M-code). No sentences, passwords or PINs | ✅ A1 |

Other functional areas (personal finance, notifications, administration) are added to this list
when their tasks start.
