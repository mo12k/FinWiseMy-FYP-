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
