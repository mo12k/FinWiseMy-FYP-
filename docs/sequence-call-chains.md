# Account Management: sequence call chains (UC-01 to UC-07)

Source for drawing the Account Management sequence diagram. Every step comes from the code as it is
today, or from `docs/plans/task3-account-management-plan.md`, and is tagged so you can tell which.
Written 28 Nov 2026. Rules followed: brief §6 (`docs/FinWiseMY_Code_Review_Brief_for_Claude_Code.md`).

## How to read this document

**Lifelines, in this order:** `AccountUI`, `AccountUIController`, `AccountApi`, `AccountController`,
the Service (`AuthenticationService`, `ProfileService`, `WalletPinService` or `MerchantService`), the Model
(`UserModel`, `WalletPinModel` or `MerchantModel`), `SupabaseAuthGateway`. The database is **not** a lifeline.

**Tags**

| Tag | Meaning |
|---|---|
| `[REAL file:line]` | The method exists in the code now. Paths are in the index at the end. |
| `[PLANNED]` | The name is in the plan (`docs/plans/task3-account-management-plan.md`), but no code exists yet. |
| `[PLANNED-NAMED]` | The plan has no name. The name was **agreed on 28 Nov 2026** and is in `docs/class-list.md`. Use it as written when A4-A7 are built. |
| `[REQUIRED CHANGE]` | The code must change to match what is drawn. Listed under "Differences". |

**`AccountApi` today.** `accountApi` (the HTTP client) is planned (A8). Until then the controller talks to the
`AccountService` interface, answered by `placeholderAccountService`. So the lifeline `AccountApi` is the placeholder
now and the real client later. Steps from `AccountApi -> AccountController` onward do not exist in the code yet:
the placeholder answers them in one step (the line is given in each "Placeholder" note).

**Backend method arguments.** Service methods are written exactly as in the plan. The user id always comes from
`SessionGuard`, never from the request (NFR-05), so it is not repeated in the argument lists. Signed-in routes run
`SessionGuard` first (see "Cross-cutting C1").

**Messages.**
- Each message is written once, as `AccountUIController -> AccountUI: showError(UCxx.Mn)` or `showMessage(UCxx.Mn)`.
  `UCxx.Mn` is the constant in `messages.ts`. In the code it is `view.showError(messageFor('UC01_M7'))`.
- A failure that belongs to one input field is shown under that field with the real method `showFieldErrors(...)`
  (`AccountUIController.ts:316` `showFailure`, and the form checks). It is drawn the same way: `showFieldErrors(UCxx.Mn)`.
- `COMMON.NETWORK` is the shared no-connection message ("Unable to connect. Please check your internet connection and try again.").
- No HTTP status codes appear anywhere. The backend sends a code such as `UC01_M7`; the controller turns it into text.
- Two messages are not drawn with `showMessage`, because the code returns text instead of calling the screen:
  UC03.M1 (`confirmLogoutMessage()`) and UC05.M8 (`laterMessage()`). They are shown as "returns text".

**No return arrows to the actor.** Return values are written as a plain "Result:" line only where they matter.

---

## UC-01 Register Account (FR-01)

### Basic flow

1. User: Select Register on the welcome screen. `[REAL WelcomeScreen.tsx:21]` (navigation only, no controller call)
2. User: Enter email, display name, Malaysian mobile number, password and confirm password.
3. User: Click Create Account.
4. AccountUI -> AccountUIController: submitRegistration(form, view) `[REAL RegisterScreen.tsx:40, AccountUIController.ts:50]`
5. AccountUIController -> AccountUIController: validateRegistration(form), which calls isValidEmail(email), toMalaysianMobile(phone), meetsPasswordRules(password) `[REAL accountValidation.ts:7, :35, :12]` (also checks display name and confirm password)
6. AccountUIController -> AccountUI: setLoading(true) `[REAL AccountUIController.ts:61]`
7. AccountUIController -> AccountApi: register(form) `[REAL AccountService.ts:57; placeholder placeholderAccountService.ts:92]`
8. AccountApi -> AccountController: register(dto) `[PLANNED-NAMED]`
9. AccountController -> AuthenticationService: registerAccount(dto) `[PLANNED]`
10. AuthenticationService -> UserModel: findByEmail(email) `[PLANNED-NAMED]`
11. AuthenticationService -> UserModel: findByPhone(phoneE164) `[PLANNED-NAMED]`
12. AuthenticationService -> SupabaseAuthGateway: signUp(email, password) `[REAL supabase-auth.gateway.ts:99]`
13. AuthenticationService -> UserModel: create(newUser) `[PLANNED-NAMED]` (stores the phone as `+60...`)
14. AccountUIController -> AccountUI: setLoading(false) `[REAL AccountUIController.ts:63]`
15. AccountUIController -> AccountUI: showMessage(UC01.M1) `[REAL AccountUIController.ts:65]`
16. AccountUIController -> AccountUI: onSignedIn(user) `[REAL AccountUIController.ts:66]` (the screen waits 1.5 seconds, then opens Set Wallet PIN = UC-05, `RegisterScreen.tsx:35`)

*Result of step 7:* `ok` with the signed-in user (the real API also returns the session tokens, plan A8).
*Placeholder:* email check `placeholderAccountService.ts:95`, phone check `:96-97`, then the account is stored in memory `:98`.

### Alternate flows

**A1 Invalid input (step 5).** Nothing is sent to `AccountApi`.
- 1. AccountUIController -> AccountUI: showFieldErrors(UC01.M2 / UC01.M3 / UC01.M4 / UC01.M5 / UC01.M6) `[REAL AccountUIController.ts:58]`. All failing fields are shown at once. The user corrects and clicks Create Account again (back to step 3).

**A2 Email already registered (step 10).**
- 1. Steps 4 to 10 as in the basic flow.
- 2. AuthenticationService returns `UC01_M7` (no account is created). Also if two people register at the same moment and the email unique index is hit (`UserModel.create`), the answer is the same.
- 3. AccountUIController -> AccountUI: setLoading(false) `[REAL :63]`
- 4. AccountUIController -> AccountUI: showFieldErrors(UC01.M7) (under the email field) `[REAL :64, :316]`

**A3 Phone number already linked (step 11).**
- 1. Steps 4 to 9 and 11 as in the basic flow, then AuthenticationService returns `UC01_M8` (or the unique-index race on the phone).
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :63]`
- 3. AccountUIController -> AccountUI: showFieldErrors(UC01.M8) (under the phone field) `[REAL :64, :316]`. The user may enter another number.

**A4 removed** (the Privacy Notice feature no longer exists).

**A5 Connection error (step 7 to 13).**
- 1. Steps 4 to 7 as in the basic flow. The call to the backend fails to connect (`AccountApi` returns `COMMON_NETWORK`).
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :63]`
- 3. AccountUIController -> AccountUI: showError(COMMON.NETWORK) `[REAL :64, :316]`. Same wording as UC01.M10 (see Differences). The entered details stay on the screen and no account is created.
- *Placeholder:* `offline@finwisemy.my` returns `COMMON_NETWORK` `[placeholderAccountService.ts:94]`.

**Extra step, not in the use case (plan A4): no half-created account.** If `UserModel.create` fails after `signUp`:
- AuthenticationService -> SupabaseAuthGateway: deleteUser(userId) `[REAL supabase-auth.gateway.ts:163]`

### Messages (UC-01)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC01.M1 | Your account has been created successfully. | account created | shown by controller after success |
| UC01.M2 | Please enter a valid email address. | email format wrong | UI controller (service repeats it) |
| UC01.M3 | Please enter a display name. | display name empty | UI controller (service repeats it) |
| UC01.M4 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. | password rules not met | UI controller; also backend (Supabase "weak password") |
| UC01.M5 | Passwords do not match. | confirm password differs | **UI controller only** (the confirm field is never sent) |
| UC01.M6 | Please enter a valid Malaysian mobile number. | phone not a Malaysian mobile | UI controller (service repeats it) |
| UC01.M7 | This email address is already registered. | email exists | **backend service** (`findByEmail`, or unique-index race) |
| UC01.M8 | This phone number is already linked to another account. | phone exists | **backend service** (`findByPhone`, or unique-index race) |
| UC01.M10 | Unable to connect. Please check your internet connection and try again. | no connection | **not used by code**; `COMMON.NETWORK` (same wording) is shown instead |

**Checked in the UI controller:** M2, M3, M4, M5, M6.
**Checked in the backend service:** M7, M8 (decided only here), and again M2, M3, M4, M6 (NFR-06). M5 never reaches the backend.

### Differences from `UC-01-07_account_management.md`
- A5 says M10. The code never uses `UC01.M10`; it shows `COMMON.NETWORK` (identical wording).
- A4 (privacy notice, M9) and the matching step were removed from the use case and the code.
- Extra step: the screen waits 1.5 seconds and then opens Set Wallet PIN (use case says "sent to Set Wallet PIN", no pause).
- Step 7 order: email is checked before phone (placeholder and plan), so if both exist only M7 is shown.
- Extra step (plan A4, not in the use case): `deleteUser` clean-up if the account row cannot be saved.

---

## UC-02 Log In (FR-02, FR-04)

### Basic flow

1. User: Open the app and click Log In on the welcome screen. `[REAL WelcomeScreen.tsx:20]` (navigation only)
2. User: Enter email and password.
3. User: Click Log In.
4. AccountUI -> AccountUIController: submitLogin(email, password, view) `[REAL LoginScreen.tsx:36, AccountUIController.ts:70]`
5. AccountUIController -> AccountUI: showFieldErrors({}) `[REAL AccountUIController.ts:71]` (clears old errors)
6. AccountUIController -> AccountUI: setLoading(true) `[REAL :74]`
7. AccountUIController -> AccountApi: login(email, password) `[REAL AccountService.ts:58; placeholder placeholderAccountService.ts:102]`
8. AccountApi -> AccountController: login(dto) `[PLANNED-NAMED]`
9. AccountController -> AuthenticationService: loginWithPassword(dto) `[PLANNED]`
10. AuthenticationService -> SupabaseAuthGateway: signInWithPassword(email, password) `[REAL supabase-auth.gateway.ts:106]`
11. AuthenticationService -> UserModel: findById(userId) `[PLANNED-NAMED]` (checks the account is active)
12. AccountUIController -> AccountUI: setLoading(false) `[REAL :76]`
13. AccountUIController -> AccountUI: onSignedIn(user) `[REAL :79]` (the screen opens the home tabs, `LoginScreen.tsx:31`)

*Result of step 8:* `ok` with the user (the real API also returns session tokens; the app keeps them in `sessionStore`, plan A8).

### Alternate flows

**A1 Continue with Google (step 3).**
- 1. User: Click Continue with Google. `[REAL LoginScreen.tsx:67]`
- 2. AccountUI -> AccountUIController: signInWithGoogle(view, onNeedsAccount) `[REAL LoginScreen.tsx:40, AccountUIController.ts:83]`
- 3. AccountUIController -> AccountUI: setLoading(true) `[REAL :84]`
- 4. AccountUIController -> AccountApi: loginWithGoogle() `[REAL AccountService.ts:59; placeholder placeholderAccountService.ts:112]` (simulated; the real client will send the Google ID token)
- 5. AccountApi -> AccountController: loginWithGoogle(dto) `[PLANNED-NAMED]`
- 6. AccountController -> AuthenticationService: loginWithGoogle(idToken) `[PLANNED]`
- 7. AuthenticationService -> SupabaseAuthGateway: signInWithGoogleIdToken(idToken) `[REAL supabase-auth.gateway.ts:112]`
- 8. AuthenticationService -> UserModel: findById(userId) `[PLANNED-NAMED]` (a row exists: already linked)
- 9. AccountUIController -> AccountUI: setLoading(false) `[REAL :86]`
- 10. AccountUIController -> AccountUI: onSignedIn(user) `[REAL :89]`. Continue at basic step 5 (account active) and 6.

**A2 First-time Google sign-in (after A1 step 7).**
- 1. AuthenticationService -> UserModel: findById(userId) `[PLANNED-NAMED]` finds no row. No account is created. The service answers `needsAccount`.
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :86]`
- 3. AccountUIController -> AccountUI: onNeedsAccount(details) `[REAL AccountUIController.ts:88]` (a callback from the screen; it opens the Google setup screen with the Google name and email, `LoginScreen.tsx:40`)
- 4. User: Enter a Malaysian mobile number, click Create Account.
- 5. AccountUI -> AccountUIController: completeGoogleAccount(phone, view) `[REAL GoogleSetupScreen.tsx:29, AccountUIController.ts:93]`
- 6. AccountUIController -> AccountUIController: toMalaysianMobile(phone) `[REAL accountValidation.ts:35]`
- 7. AccountUIController -> AccountUI: setLoading(true) `[REAL :100]`
- 8. AccountUIController -> AccountApi: completeGoogleAccount(phone) `[REAL AccountService.ts:60; placeholder placeholderAccountService.ts:119]`
- 9. AccountApi -> AccountController: registerGoogle(dto) `[PLANNED-NAMED]`
- 10. AccountController -> AuthenticationService: registerGoogleAccount(phone) `[PLANNED]`
- 11. AuthenticationService -> UserModel: findByPhone(phoneE164) `[PLANNED-NAMED]`
- 12. AuthenticationService -> UserModel: create(newUser) `[PLANNED-NAMED]` (display name from the Google profile)
- 13. AccountUIController -> AccountUI: setLoading(false) `[REAL :102]`
- 14. AccountUIController -> AccountUI: onSignedIn(user) `[REAL :104]`. Continues at basic step 6 (see Differences: the code opens Set Wallet PIN).
- Invalid phone (step 6): AccountUIController -> AccountUI: showFieldErrors(UC02.M5) `[REAL :95, :97]`. No service call in that case.
- Phone already linked (step 11): AccountUIController -> AccountUI: showFieldErrors(UC02.M6) `[REAL :103, :316]`.

**A3 Empty fields (step 3).**
- 1. AccountUI -> AccountUIController: submitLogin(email, password, view) `[REAL :70]`
- 2. AccountUIController -> AccountUI: showError(UC02.M8) `[REAL :72]`. No request is sent.

**A4 Incorrect credentials (step 10).**
- 1. Steps 4 to 10 as in the basic flow. Supabase reports invalid credentials (wrong email or wrong password, the same answer for both).
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :76]`
- 3. AccountUIController -> AccountUI: showError(UC02.M1) `[REAL :78]`. Repeated attempts are limited by `AuthThrottlerGuard` `[REAL auth-throttling.ts:39]`; a blocked attempt shows showError(COMMON.TOO_MANY_REQUESTS) (not a use case message).

**A5 Account suspended (step 11).**
- 1. Steps 4 to 11 as in the basic flow. `UserModel.findById` returns a suspended account, so AuthenticationService ends the attempt with `UC02_M2`.
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :76]`
- 3. AccountUIController -> AccountUI: showError(UC02.M2) `[REAL :78]`

**A6 Forgot password: part 1, send the link (step 3).**
- 1. User: Click "Forgot password?" `[REAL LoginScreen.tsx:56]` (navigation only)
- 2. User: Enter email, click Send Reset Link.
- 3. AccountUI -> AccountUIController: requestPasswordReset(email, view) `[REAL ForgotPasswordScreen.tsx:17, AccountUIController.ts:108]`
- 4. AccountUIController -> AccountUIController: isValidEmail(email) `[REAL accountValidation.ts:7]`
- 5. AccountUIController -> AccountUI: setLoading(true) `[REAL :111]`
- 6. AccountUIController -> AccountApi: requestPasswordReset(email) `[REAL AccountService.ts:61; placeholder placeholderAccountService.ts:127]`
- 7. AccountApi -> AccountController: forgotPassword(dto) `[PLANNED-NAMED]`
- 8. AccountController -> AuthenticationService: requestPasswordReset(email) `[PLANNED]`
- 9. AuthenticationService -> SupabaseAuthGateway: sendPasswordResetEmail(email) `[REAL supabase-auth.gateway.ts:136]` (any failure here is ignored; the answer is always the same, NFR-03)
- 10. AccountUIController -> AccountUI: setLoading(false) `[REAL :113]`
- 11. AccountUIController -> AccountUI: showMessage(UC02.M3) `[REAL :115]`
- 12. AccountUIController -> AccountUI: onDone() `[REAL :116]` (the screen switches the button to "Send Again")
- Invalid email format (step 4): AccountUIController -> AccountUI: showFieldErrors(UC01.M2) `[REAL :110]`. Uses the UC-01 sentence (see Differences).

**A6 Forgot password: part 2, set the new password.**
- 1. User: Open the reset link in the email. `[PLANNED A9]` The deep link `finwisemy://reset-password` is not in the code. Today two demo buttons open the screen with a stand-in token `[REAL ForgotPasswordScreen.tsx:32-33, AccountUIController.ts:120]`.
- 2. User: Enter the new password twice, click Save New Password.
- 3. AccountUI -> AccountUIController: resetPassword(input, view) `[REAL ResetPasswordScreen.tsx:22, AccountUIController.ts:123]`
- 4. AccountUIController -> AccountUIController: meetsPasswordRules(password) `[REAL accountValidation.ts:12]`
- 5. AccountUIController -> AccountUI: setLoading(true) `[REAL :130]`
- 6. AccountUIController -> AccountApi: resetPassword(recoveryToken, password) `[REAL AccountService.ts:62; placeholder placeholderAccountService.ts:133]`
- 7. AccountApi -> AccountController: resetPassword(dto) `[PLANNED-NAMED]`
- 8. AccountController -> AuthenticationService: resetPasswordWithLink(recoveryToken, newPassword) `[PLANNED]`
- 9. AuthenticationService -> SupabaseAuthGateway: checkRecoveryToken(accessToken) `[REAL supabase-auth.gateway.ts:148]` (the service rejects a link opened more than 15 minutes ago, plan)
- 10. AuthenticationService -> SupabaseAuthGateway: updatePassword(userId, newPassword) `[REAL supabase-auth.gateway.ts:156]`
- 11. AuthenticationService -> SupabaseAuthGateway: signOut(accessToken) `[REAL supabase-auth.gateway.ts:170]` (ends the recovery session so the link cannot be used twice, plan)
- 12. AccountUIController -> AccountUI: setLoading(false) `[REAL :132]`
- 13. AccountUIController -> AccountUI: showMessage(UC02.M4) `[REAL :134]`
- 14. AccountUIController -> AccountUI: onDone() `[REAL :135]` (the screen goes back to the log in screen with M4 shown, `ResetPasswordScreen.tsx:19`; this is "back to step 2")
- Rules not met (step 4): AccountUIController -> AccountUI: showFieldErrors(UC02.M9) `[REAL :125, :127]`. Passwords differ: showFieldErrors(UC02.M10) `[REAL :126, :127]`. No service call.
- Link used, expired or invalid (step 9): AccountUIController -> AccountUI: showError(UC02.M7) `[REAL :133]`. The screen then offers "Request a new link" `[REAL ResetPasswordScreen.tsx:25]`.

### Messages (UC-02)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC02.M1 | Incorrect email or password. | wrong email or wrong password (same answer) | **backend service** |
| UC02.M2 | Your account has been suspended. Please contact support. | account suspended | **backend service** (`SessionGuard` also uses it on later requests) |
| UC02.M3 | If this email is registered, a password reset link has been sent. | Send Reset Link, always | shown by UI controller after any answer from the service |
| UC02.M4 | Your password has been reset. Please log in with your new password. | password saved | shown by UI controller after success |
| UC02.M5 | Please enter a valid Malaysian mobile number. | first-time Google, phone invalid | UI controller (service repeats it) |
| UC02.M6 | This phone number is already linked to another account. | first-time Google, phone exists | **backend service** |
| UC02.M7 | This reset link is invalid or has expired. Please request a new one. | link used, expired, invalid | **backend service** |
| UC02.M8 | Please enter your email address and password. | an empty field | **UI controller** |
| UC02.M9 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. | new password breaks rules | UI controller; also backend (Supabase "weak password") |
| UC02.M10 | Passwords do not match. | confirm differs | **UI controller only** |

**Checked in the UI controller:** M8, M5, M9, M10 (and UC01.M2, which UC-02 borrows).
**Checked in the backend service:** M1, M2, M6, M7; also M5 and M9 again. M3 is always returned by the service path (never depends on the email).

### Differences from `UC-01-07_account_management.md`
- A6 step 1: a badly formatted email shows `UC01.M2` under the field. UC-02 has no message for it.
- A2: after the account is created the code opens Set Wallet PIN (`GoogleSetupScreen.tsx:25`); the use case says "continues at step 6" (home screen).
- A6: the email link (deep link, link-error handling) is not coded. Only demo buttons exist. Planned in A9.
- A1 is simulated (no Google picker, no ID token yet).
- A4: "repeated attempts limited" is `AuthThrottlerGuard` (real) and `COMMON.TOO_MANY_REQUESTS`; the use case has no message for it.
- A5: the plan does not say that the session created by `signInWithPassword` is ended when the account is suspended. `SessionGuard` does end it on later requests (`session.guard.ts:79`). Decide before A4.
- Step 6 "creates a session": session storage on the device (`sessionStore`) is planned (A8); there is no code.

---

## UC-03 Log Out (FR-03)

### Basic flow

1. User: Open the Profile menu and click Log Out. `[REAL ProfileScreen.tsx:63, formHooks.tsx:51]`
2. AccountUI -> AccountUIController: confirmLogoutMessage() `[REAL formHooks.tsx:48, AccountUIController.ts:139]`. Returns the text of UC03.M1 ("Are you sure you want to log out?"), which the screen shows in the confirmation dialog. It is not a `showMessage` call.
3. User: Click Log Out in the dialog to confirm.
4. AccountUI -> AccountUIController: logout(view) `[REAL formHooks.tsx:41, AccountUIController.ts:141]`
5. AccountUIController -> AccountUI: setLoading(true) `[REAL :142]`
6. AccountUIController -> AccountApi: logout() `[REAL AccountService.ts:63; placeholder placeholderAccountService.ts:140]`
7. AccountApi -> AccountController: logout(session) `[PLANNED-NAMED]` (a signed-in route: `SessionGuard` runs first, C1)
8. AccountController -> AuthenticationService: logout() `[PLANNED]`
9. AuthenticationService -> SupabaseAuthGateway: signOut(accessToken) `[REAL supabase-auth.gateway.ts:170]`
10. AccountApi: removes the stored token from the device. `[PLANNED A8 sessionStore; the plan names no method]` (the placeholder only sets `signedIn` to false, `placeholderAccountService.ts:142`)
11. AccountUIController -> AccountUI: setLoading(false) `[REAL :144]`
12. AccountUIController -> AccountUI: onDone() `[REAL :146]` (the dialog closes and the screen opens the log in screen, `formHooks.tsx:44`)

### Alternate flows

**A1 Cancel (step 3).**
- 1. User: Click Cancel. `[REAL formHooks.tsx:49]` The dialog closes. There is no controller or service call and the session stays active.

**A2 Session already expired (30 minutes idle).**
- 1. User: Do anything after 30 minutes without activity (any signed-in request).
- 2. AccountUI -> AccountUIController: (any signed-in call, for example saveProfile)
- 3. AccountUIController -> AccountApi: (the same call)
- 4. AccountApi -> AccountController: (the same route; `SessionGuard` runs first)
- 5. SessionGuard: isIdleExpired(lastActiveAt, now, idleMinutes) `[REAL idle-policy.ts:12, used at session.guard.ts:84]`
- 6. SessionGuard -> SupabaseAuthGateway: signOut(accessToken) `[REAL session.guard.ts:85, supabase-auth.gateway.ts:170]`
- 7. The backend answers `UC03_M2` (`SessionCode.Expired`, `[REAL session.guard.ts:12]`).
- 8. AccountApi: clears the local session. `[PLANNED A8 httpClient / idleTimer]` The app also has its own 30-minute timer (plan).
- 9. AccountUI: opens the log in screen and shows UC03.M2 `[REAL LoginScreen.tsx:24, :47]`. The screen reads the constant itself when it is opened with the `expired` flag. **Nothing sets that flag today** (see Differences), so there is no `AccountUIController -> AccountUI: showError(UC03.M2)` in the code.

### Messages (UC-03)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC03.M1 | Are you sure you want to log out? | user clicks Log Out | text returned by UI controller (`confirmLogoutMessage`) |
| UC03.M2 | Your session has expired. Please log in again. | 30 minutes idle, or an invalid token | **backend** (`SessionGuard`) and the screen when opened with `expired` |

**Checked in the UI controller:** none (M1 is only supplied as text).
**Checked in the backend:** M2, in `SessionGuard`, not in a service.

### Differences from `UC-01-07_account_management.md`
- A2: no code in the app turns an expired session into the log in screen with M2. `expired` is only a screen parameter (`routeTypes.ts:2`). The idle timer and the HTTP client rule are planned (A8).
- Step 2: M1 comes as returned text, not through `showMessage`.
- Step 4 "clears the stored token on the device": no code. The placeholder only sets `signedIn = false`.
- If logout fails, the controller calls `showError(...)` (`AccountUIController.ts:145`) but `useLogout` only closes the dialog (`formHooks.tsx:43`), so no message is shown. The use case has no failure flow.

---

## UC-04 Manage Profile (FR-05)

### Basic flow

1. User: Open Profile (More, then My Profile). `[REAL TabScreens.tsx:95]` (navigation only)
2. AccountUI -> AccountUIController: getSnapshot() / subscribe(listener) `[REAL AccountUIController.ts:46-47, :328]`. The screen shows display name, email, phone and income from the snapshot. **Today there is no profile request.** Planned: AccountUIController -> AccountApi: getProfile() `[PLANNED-NAMED]`, then AccountApi -> AccountController: getProfile(session) `[PLANNED-NAMED]`, AccountController -> ProfileService: getProfile() `[PLANNED]`, ProfileService -> UserModel: findById(userId) `[PLANNED-NAMED]` (the plan's mobile controller calls it `loadProfile()`).
3. User: Edit the display name and/or income, click Save Changes.
4. AccountUI -> AccountUIController: saveProfile(input, view) `[REAL ProfileScreen.tsx:23, AccountUIController.ts:150]`
5. AccountUIController -> AccountUIController: parseIncome(income) `[REAL accountValidation.ts:25]`
6. AccountUIController -> AccountUI: setLoading(true) `[REAL :158]`
7. AccountUIController -> AccountApi: saveProfile({displayName, estimatedIncome}) `[REAL AccountService.ts:65; placeholder placeholderAccountService.ts:146]`
8. AccountApi -> AccountController: updateProfile(session, dto) `[PLANNED-NAMED]`
9. AccountController -> ProfileService: updateProfile(displayName, estimatedIncome) `[PLANNED]`
10. ProfileService -> UserModel: updateProfile(userId, changes) `[PLANNED-NAMED]`
11. AccountUIController -> AccountUI: setLoading(false) `[REAL :160]`
12. AccountUIController -> AccountUI: showMessage(UC04.M1) `[REAL :162]`
13. AccountUIController -> AccountUI: onDone() `[REAL :163]` (the screen shows the message as a toast)

### Alternate flows

**A1 Invalid value (step 5).** Nothing is saved or sent.
- 1. AccountUIController -> AccountUI: showFieldErrors(UC04.M11 / UC04.M12) `[REAL AccountUIController.ts:153-155]`. Empty display name gives M11. A negative income or more than 2 decimals gives M12 (an empty income is allowed).

**A2 Change phone (step 3).** Drawn with the **single backend call** (decided 28 Nov 2026). `reauth` is either the account password or a Google ID token.
- 1. User: Click the Mobile number row. `[REAL ProfileScreen.tsx:50]` (navigation only)
- 2. User: Enter the account password (or click Continue with Google) and click Continue. `[REAL IdentityStep.tsx:18]`
- 3. User: Enter the new mobile number and click Update Phone Number. `[REAL ChangePhoneScreen.tsx:23]`
- 4. AccountUI -> AccountUIController: changePhone(newPhone, reauth, view) `[REAL name AccountUIController.ts:179; REQUIRED CHANGE: third argument is `proof` today]`
- 5. AccountUIController -> AccountUIController: toMalaysianMobile(newPhone) `[REAL accountValidation.ts:35]`
- 6. AccountUIController -> AccountUI: setLoading(true) `[REAL :182]`
- 7. AccountUIController -> AccountApi: changePhone(newPhone, reauth) `[REAL name AccountService.ts:67; REQUIRED CHANGE: `proof` becomes `reauth`; placeholder placeholderAccountService.ts:161]`
- 8. AccountApi -> AccountController: changePhone(session, dto) `[PLANNED-NAMED]`
- 9. AccountController -> ProfileService: changePhoneNumber(newPhone, reauth) `[PLANNED]`
- 10. ProfileService -> SupabaseAuthGateway: signInWithPassword(email, password) `[REAL supabase-auth.gateway.ts:106]` for a password account, or signInWithGoogleIdToken(idToken) `[REAL supabase-auth.gateway.ts:112]` for a Google account. The service checks it is the same user (plan).
- 11. ProfileService -> SupabaseAuthGateway: signOut(accessToken) `[REAL supabase-auth.gateway.ts:170]` (closes the extra check session, plan)
- 12. ProfileService -> UserModel: findByPhone(phoneE164) `[PLANNED-NAMED]`
- 13. ProfileService -> UserModel: updatePhone(userId, phoneE164) `[PLANNED-NAMED]`
- 14. AccountUIController -> AccountUI: setLoading(false) `[REAL :184]`
- 15. AccountUIController -> AccountUI: showMessage(UC04.M2) `[REAL :186]`
- 16. AccountUIController -> AccountUI: onDone() `[REAL :187]` (the screen goes back)

*As coded today (two calls, to be merged when the real API is connected):* `AccountUIController.verifyIdentity(reauth, 'phone', view)` `[REAL AccountUIController.ts:167]` calls `AccountApi.reauthenticate(reauth)` `[REAL AccountService.ts:66; placeholder placeholderAccountService.ts:152]` and returns a proof string, then `changePhone(newPhone, proof, view)` sends the proof. The separate `AccountService.reauthenticate` step will be merged into the single `changePhoneNumber(newPhone, reauth)` call. The backend plan has no route for `reauthenticate`.

**A3 Invalid or already used phone (steps 5 and 12).** The current number is kept.
- Invalid format: AccountUIController -> AccountUI: showFieldErrors(UC04.M3) `[REAL :180]`. No service call.
- Already linked: AccountUIController -> AccountUI: showFieldErrors(UC04.M4) `[REAL :185, :316]` (from `UserModel.findByPhone`, step 12).

**A4 Re-authentication fails (step 10).** The phone is not changed.
- 1. ProfileService returns `UC04_M5` (wrong password, a different Google user, or Google cancelled).
- 2. AccountUIController -> AccountUI: showError(UC04.M5) `[REAL :185, :316]`
- *Today (verifyIdentity):* any failure except no connection shows M5, under the password field if the password was empty (`AccountUIController.ts:169`) or as a banner (`:175`); a lost connection shows `COMMON.NETWORK` (`:174`).

**A5 Change password (step 3).**
- 1. User: Click Change password. `[REAL ProfileScreen.tsx:52]` (navigation only)
- 2. User: Enter current password, new password and confirm, click Save. `[REAL ChangePasswordScreen.tsx:19]`
- 3. AccountUI -> AccountUIController: changePassword(input, view) `[REAL ChangePasswordScreen.tsx:19, AccountUIController.ts:191]`
- 4. AccountUIController -> AccountUIController: meetsPasswordRules(newPassword) `[REAL accountValidation.ts:12]`
- 5. AccountUIController -> AccountUI: setLoading(true) `[REAL :200]`
- 6. AccountUIController -> AccountApi: changePassword(currentPassword, newPassword) `[REAL AccountService.ts:68; placeholder placeholderAccountService.ts:171]`
- 7. AccountApi -> AccountController: changePassword(session, dto) `[PLANNED-NAMED]`
- 8. AccountController -> ProfileService: changePassword(current, new) `[PLANNED]`
- 9. ProfileService -> SupabaseAuthGateway: signInWithPassword(email, currentPassword) `[REAL supabase-auth.gateway.ts:106]` (**open point:** the plan does not say how the current password is checked; this is the only gateway method that can do it)
- 10. ProfileService -> SupabaseAuthGateway: updatePassword(userId, newPassword) `[REAL supabase-auth.gateway.ts:156]`
- 11. AccountUIController -> AccountUI: setLoading(false) `[REAL :202]`
- 12. AccountUIController -> AccountUI: showMessage(UC04.M6) `[REAL :204]`
- 13. AccountUIController -> AccountUI: onDone() `[REAL :205]`
- Input errors (step 4), nothing is sent: AccountUIController -> AccountUI: showFieldErrors(UC04.M7 / UC04.M8 / UC04.M9 / UC04.M10) `[REAL :193-197]`.
- Current password wrong (step 9): AccountUIController -> AccountUI: showFieldErrors(UC04.M7) (under the current password field) `[REAL :203, :316]`.

**A6 Google-only account (step 2).**
- 1. AccountUI: hides Change password and shows "Your password is managed by Google." `[REAL ProfileScreen.tsx:52-58]`, using `provider` from the snapshot. No controller call. Planned: `hasPassword` comes with `getProfile` (plan). The backend answer if a Google-only account still calls `changePassword` is not defined in the plan.

### Messages (UC-04)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC04.M1 | Profile updated. | profile saved | shown by UI controller after success |
| UC04.M2 | Phone number updated. | phone changed | shown by UI controller after success |
| UC04.M3 | Please enter a valid Malaysian mobile number. | new phone format invalid | UI controller (service repeats it) |
| UC04.M4 | This phone number is already linked to another account. | new phone exists | **backend service** |
| UC04.M5 | We could not verify your identity. Your phone number was not changed. | re-authentication fails | **backend service** (and `verifyIdentity` today) |
| UC04.M6 | Your password has been changed. | password changed | shown by UI controller after success |
| UC04.M7 | The current password is incorrect. | current password wrong | **backend service**; UI controller also uses it for an empty current password |
| UC04.M8 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. | new password breaks rules | UI controller; also backend (Supabase "weak password") |
| UC04.M9 | New passwords do not match. | confirm differs | **UI controller only** |
| UC04.M10 | The new password must be different from the current password. | new equals current | UI controller; backend repeats it (plan) |
| UC04.M11 | Please enter a display name. | display name empty | UI controller (service repeats it) |
| UC04.M12 | Please enter a valid income amount, such as 3500.00. | income negative or over 2 decimals | UI controller (service repeats it) |

**Checked in the UI controller:** M3, M7 (empty field only), M8, M9, M10, M11, M12.
**Checked in the backend service:** M4, M5, M7 (wrong password), and again M3, M8, M10, M11, M12.

### Differences from `UC-01-07_account_management.md`
- Step 2: the screen reads the snapshot. There is no profile request; `getProfile` is planned.
- A2: the use case shows re-authentication first, then the new number, then validation. The code does it in two calls (`reauthenticate`, then `changePhone` with a proof). The decided design is one call, `changePhoneNumber(newPhone, reauth)`. After the merge a wrong password is only reported after the new number is entered, so the identity screen can no longer show M5 by itself. `[REQUIRED CHANGE]` in the controller, `AccountService` and the screens.
- A5: an empty current password shows M7 in the controller; the use case says M7 means "incorrect".
- A5: M10 is checked in the controller by comparing the two strings, and the plan also lists it for the backend.
- A6: the Google-only refusal on the backend has no message and no planned method.
- A4: the controller shows M5 for every failed identity check except no connection, whatever the real cause.

---

## UC-05 Manage Wallet PIN (FR-06)

### Basic flow (set PIN)

1. User: Open Security, then Wallet PIN (More, then Wallet PIN). `[REAL TabScreens.tsx:96]` (navigation only)
2. AccountUI: shows the Set Wallet PIN button when no PIN exists. It reads `hasPin` and `pinLockedUntil` from the snapshot `[REAL SecurityScreen.tsx:16, :22-23]`. Planned: AccountUIController -> AccountApi: getPinStatus() `[PLANNED-NAMED]`, AccountApi -> AccountController: getPinStatus(session) `[PLANNED-NAMED]`, AccountController -> WalletPinService: getPinStatus() `[PLANNED]`, WalletPinService -> WalletPinModel: findByUserId(userId) `[PLANNED-NAMED]`.
3. User: Enter a 6-digit PIN, re-enter it, click Set PIN.
4. AccountUI -> AccountUIController: setPin(input, view) `[REAL PinScreens.tsx:27, AccountUIController.ts:210]`
5. AccountUIController -> AccountUIController: checkNewPin(pin, confirmPin), which calls isValidPin(pin) `[REAL AccountUIController.ts:304, accountValidation.ts:17]`
6. AccountUIController -> AccountUI: setLoading(true) `[REAL :214]`
7. AccountUIController -> AccountApi: setPin(pin) `[REAL AccountService.ts:70; placeholder placeholderAccountService.ts:178]`
8. AccountApi -> AccountController: setPin(session, dto) `[PLANNED-NAMED]`
9. AccountController -> WalletPinService: setPin(pin) `[PLANNED]`
10. WalletPinService -> WalletPinModel: save(userId, pinHash) `[PLANNED-NAMED]` (the service makes a bcrypt hash first; the PIN itself is never stored)
11. AccountUIController -> AccountUI: setLoading(false) `[REAL :216]`
12. AccountUIController -> AccountUI: showMessage(UC05.M1) `[REAL :218]`
13. AccountUIController -> AccountUI: onDone() `[REAL :219]` (the screen goes on, to the home tabs after registration)

### Alternate flows

**A1 Change PIN.**
- 1. User: Click Change PIN. `[REAL SecurityScreen.tsx:32]` (navigation only)
- 2. User: Enter the current PIN and the new PIN twice, click Change PIN. `[REAL PinScreens.tsx:53]`
- 3. AccountUI -> AccountUIController: changePin(input, view) `[REAL PinScreens.tsx:53, AccountUIController.ts:226]`
- 4. AccountUIController -> AccountUIController: isValidPin(currentPin), checkNewPin(newPin, confirmPin) `[REAL accountValidation.ts:17, AccountUIController.ts:304]`
- 5. AccountUIController -> AccountUI: setLoading(true) `[REAL :236]`
- 6. AccountUIController -> AccountApi: changePin(currentPin, newPin) `[REAL AccountService.ts:71; placeholder placeholderAccountService.ts:184]`
- 7. AccountApi -> AccountController: changePin(session, dto) `[PLANNED-NAMED]`
- 8. AccountController -> WalletPinService: changePin(current, new) `[PLANNED]`
- 9. WalletPinService -> WalletPinModel: findByUserId(userId) `[PLANNED-NAMED]` (the service checks the lock and compares the bcrypt hash)
- 10. WalletPinService -> WalletPinModel: save(userId, newPinHash) `[PLANNED-NAMED]` (also sets failed attempts to 0 and clears the lock)
- 11. AccountUIController -> AccountUI: setLoading(false) `[REAL :238]`
- 12. AccountUIController -> AccountUI: showMessage(UC05.M2) `[REAL :240]`
- 13. AccountUIController -> AccountUI: onDone() `[REAL :241]`

**A2 Forgot PIN.** Drawn with the **single backend call** (decided 28 Nov 2026). `reauth` is the account password or a Google ID token.
- 1. User: Click Forgot PIN. `[REAL PinScreens.tsx:65, SecurityScreen.tsx:34]` (allowed while the PIN is locked)
- 2. User: Enter the account password (or click Continue with Google) and click Continue. `[REAL IdentityStep.tsx:18]`
- 3. User: Enter the new PIN twice, click Reset PIN. `[REAL PinScreens.tsx:81]`
- 4. AccountUI -> AccountUIController: resetPin(input, reauth, view) `[REAL name AccountUIController.ts:245; REQUIRED CHANGE: second argument is `proof` today]`
- 5. AccountUIController -> AccountUIController: checkNewPin(pin, confirmPin) `[REAL AccountUIController.ts:304]`
- 6. AccountUIController -> AccountUI: setLoading(true) `[REAL :249]`
- 7. AccountUIController -> AccountApi: resetPin(newPin, reauth) `[REAL name AccountService.ts:72; REQUIRED CHANGE: `proof` becomes `reauth`; placeholder placeholderAccountService.ts:200]`
- 8. AccountApi -> AccountController: resetPin(session, dto) `[PLANNED-NAMED]`
- 9. AccountController -> WalletPinService: resetForgottenPin(reauth, newPin) `[PLANNED]`
- 10. WalletPinService -> SupabaseAuthGateway: signInWithPassword(email, password) `[REAL supabase-auth.gateway.ts:106]` or signInWithGoogleIdToken(idToken) `[REAL supabase-auth.gateway.ts:112]`
- 11. WalletPinService -> SupabaseAuthGateway: signOut(accessToken) `[REAL supabase-auth.gateway.ts:170]` (closes the extra check session)
- 12. WalletPinService -> WalletPinModel: save(userId, newPinHash) `[PLANNED-NAMED]` (also clears the PIN lock)
- 13. AccountUIController -> AccountUI: setLoading(false) `[REAL :251]`
- 14. AccountUIController -> AccountUI: showMessage(UC05.M9) `[REAL :253]`
- 15. AccountUIController -> AccountUI: onDone() `[REAL :254]`
- Re-authentication fails (step 10): AccountUIController -> AccountUI: showError(UC05.M10) `[REAL :252]`. The PIN is unchanged.
- *As coded today (two calls, to be merged):* `verifyIdentity(reauth, 'pin', view)` `[REAL AccountUIController.ts:167]` -> `AccountApi.reauthenticate(reauth)` `[REAL AccountService.ts:66]` returns a proof, then `resetPin(input, proof, view)`. The separate step will be merged into `resetForgottenPin(reauth, newPin)`.

**A3 Invalid or not matching (step 5, A1 or A2).** Nothing is saved or sent.
- AccountUIController -> AccountUI: showFieldErrors(UC05.M3 / UC05.M4) `[REAL AccountUIController.ts:212, :233, :247]`. M4 is shown only when the new PIN is valid.

**A4 Wrong current PIN (A1, step 9).**
- Wrong PIN: WalletPinService -> WalletPinModel: updateAttempts(userId, failedAttempts, lockedUntil) `[PLANNED-NAMED]`, then AccountUIController -> AccountUI: showFieldErrors(UC05.M5) (under the current PIN field) `[REAL :239, :316]`.
- 5th wrong PIN in a row, or any attempt while locked: the service sets `lockedUntil` 30 minutes ahead through the same `updateAttempts` call, then AccountUIController -> AccountUI: showError(UC05.M6) `[REAL :239, :316]`.
- Forgot PIN (A2) still works while locked.

**A5 New PIN same as the current PIN (A1).**
- AccountUIController -> AccountUI: showFieldErrors(UC05.M7) `[REAL :232-233]`. Nothing is sent. The plan also lists M7 for `WalletPinService.changePin`.

**A6 Set PIN later (after registration).**
- 1. User: Click Later. `[REAL PinScreens.tsx:39]`
- 2. AccountUI -> AccountUIController: laterMessage() `[REAL PinScreens.tsx:28, AccountUIController.ts:223]`. Returns the text of UC05.M8, which the screen shows as a toast. It is not a `showMessage` call.
- 3. AccountUI: opens the home tabs (`PinScreens.tsx:24`). No service call.

### Messages (UC-05)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC05.M1 | Wallet PIN set successfully. | PIN set | shown by UI controller after success |
| UC05.M2 | Wallet PIN updated. | PIN changed | shown by UI controller after success |
| UC05.M3 | PIN must be exactly 6 digits. | PIN not 6 digits | UI controller (service repeats it) |
| UC05.M4 | PINs do not match. | confirm differs | **UI controller only** |
| UC05.M5 | Incorrect PIN. | current PIN wrong | **backend service** |
| UC05.M6 | Too many incorrect attempts. Please try again in 30 minutes or reset your PIN. | 5th wrong PIN, or locked | **backend service** |
| UC05.M7 | The new PIN must be different from the current PIN. | new equals current | UI controller; backend repeats it (plan) |
| UC05.M8 | Please set your wallet PIN before making payments or transfers. | user clicked Later; no PIN | text returned by UI controller; `SecurityScreen` shows it directly when no PIN |
| UC05.M9 | Your wallet PIN has been reset. | forgot PIN done | shown by UI controller after success |
| UC05.M10 | We could not verify your identity. Your PIN was not changed. | re-authentication fails | **backend service** |

**Checked in the UI controller:** M3, M4, M7.
**Checked in the backend service:** M5, M6, M10, and again M3 and M7.

### Differences from `UC-01-07_account_management.md`
- A2: two calls today (`reauthenticate`, then `resetPin` with a proof). The decided design is one call, `resetForgottenPin(reauth, newPin)`. `[REQUIRED CHANGE]`.
- Steps 1 to 2: the screen reads the snapshot. `getPinStatus` is planned and not coded.
- Step 4: if the PIN is not 6 digits, M4 is not also shown, even if the two entries differ.
- M8 and M6 are also shown straight from the constant by `SecurityScreen.tsx:22-23`, not through the controller.
- The placeholder keeps the PIN as plain text in memory (`placeholderAccountService.ts:45`). The rule is a bcrypt hash only; the planned `WalletPinService` does this.
- `WalletPinService.verifyPin(userId, pin)` and `hasPin(userId)` (UC-05 C4, plan) are for the teammate's module and have no flow here.
- Setting a PIN when one already exists is not defined in the plan.

---

## UC-06 Manage Merchant Application (FR-07)

### Basic flow

1. User: Click Become a Merchant (More menu). `[REAL TabScreens.tsx:97]`
2. AccountUI -> AccountUIController: merchantEntry(snapshot) `[REAL TabScreens.tsx:86, AccountUIController.ts:259]`. It returns the merchant application form for a user who has not applied (no service call).
3. User: Enter business name, business type and business category.
4. AccountUIController -> AccountUIController: checks the three fields are not empty `[REAL AccountUIController.ts:268]` (runs in step 6)
5. User: Click Submit Application.
6. AccountUI -> AccountUIController: submitMerchantApplication(details, view) `[REAL MerchantScreens.tsx:28, AccountUIController.ts:266]`
7. AccountUIController -> AccountUI: setLoading(true) `[REAL :272]`
8. AccountUIController -> AccountApi: submitMerchantApplication(details) `[REAL AccountService.ts:74; placeholder placeholderAccountService.ts:207]`
9. AccountApi -> AccountController: submitMerchantApplication(session, dto) `[PLANNED-NAMED]`
10. AccountController -> MerchantService: submitApplication(details) `[PLANNED]`
11. MerchantService -> MerchantModel: findLatestApplication(userId) `[PLANNED-NAMED]` (a pending one means M4)
12. MerchantService -> MerchantModel: createApplication(userId, details) `[PLANNED-NAMED]` (status Pending, submission time recorded)
13. AccountUIController -> AccountUI: setLoading(false) `[REAL :276]`
14. AccountUIController -> AccountUI: showMessage(UC06.M1) `[REAL :278]`
15. AccountUIController -> AccountUI: onDone() `[REAL :279]` (the screen shows the message as a toast and opens the status screen, `MerchantScreens.tsx:25`)
16. User: Open Merchant Application (More menu). `[REAL TabScreens.tsx:97]`
17. AccountUI -> AccountUIController: merchantEntry(snapshot) `[REAL AccountUIController.ts:259]` (returns the status screen)
18. AccountUI: shows the latest application: status, submission date, details. **Today it reads the snapshot** `[REAL MerchantScreens.tsx:54, AccountUIController.ts:46]`. Planned: AccountUIController -> AccountApi: getMerchantApplication() `[PLANNED-NAMED]`, AccountApi -> AccountController: getMerchantApplication(session) `[PLANNED-NAMED]`, AccountController -> MerchantService: getLatestApplication() `[PLANNED]`, MerchantService -> MerchantModel: findLatestApplication(userId) `[PLANNED-NAMED]` (the plan's mobile controller calls it `loadMerchantApplication()`).

*Placeholder:* the application is stored in memory with the date `placeholderAccountService.ts:210-211`. An administrator stand-in exists for the demo only: `demoDecideApplication` `[REAL AccountUIController.ts:283]`.

### Alternate flows

**A1 Missing details (step 4).** Nothing is sent.
- 1. AccountUIController -> AccountUI: showFieldErrors(UC06.M2) `[REAL AccountUIController.ts:268-270]`. Each empty field is highlighted. There is no contact field and no M3 (REPORT FIX).

**A2 Already pending (step 1, or step 11).**
- At the entry: AccountUI -> AccountUIController: merchantEntry(snapshot) `[REAL :259]` returns the status screen and the text of UC06.M4 (`:260`). The screen shows it as a banner above the status `[REAL MerchantScreens.tsx:64, :69]`. This is not a `showMessage` call.
- From the service (if a pending application exists when the form is submitted): AccountUIController -> AccountUI: showError(UC06.M4) `[REAL :277]`.

**A3 Rejected (step 18).**
- 1. AccountUI: shows the administrator's reason and Correct and Resubmit. `[REAL MerchantScreens.tsx:78-85]`
- 2. User: Click Correct and Resubmit. The form opens pre-filled with the previous details. `[REAL MerchantScreens.tsx:19-22]`
- 3. User: Correct the details and click Submit Application. Continue at basic step 5. The backend stores a new application row (plan).

**A4 Approved (step 18).**
- At the entry: AccountUI -> AccountUIController: merchantEntry(snapshot) `[REAL :259]` returns the status screen and the text of UC06.M5 (`:261`). The screen shows it as a banner `[REAL MerchantScreens.tsx:64]` and a Switch Workspace button (UC-07) `[REAL MerchantScreens.tsx:87]`.

### Messages (UC-06)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC06.M1 | Your merchant application has been submitted for review. | application stored | shown by UI controller after success |
| UC06.M2 | Please complete all required business details. | a required field empty | UI controller (service repeats it) |
| UC06.M4 | You already have a pending merchant application. | pending application exists | UI controller (`merchantEntry`, from the snapshot) and **backend service** |
| UC06.M5 | Your merchant application has been approved. You can now switch to the merchant workspace. | approved application | UI controller (`merchantEntry`, from the snapshot) |

UC06.M3 was removed (REPORT FIX) and is not in `messages.ts`.

**Checked in the UI controller:** M2; M4 and M5 at the entry (from the snapshot).
**Checked in the backend service:** M4 (plan); M2 again. The plan also lists M5 for `getLatestApplication`; how the backend returns it is not defined.

### Differences from `UC-01-07_account_management.md`
- Steps 7 to 8: the status is read from the snapshot. There is no request; `getLatestApplication` is planned.
- A2 and A4: M4 and M5 are returned as text and passed to the status screen as a route parameter, not through `showMessage` or `showError`.
- A2: M4 is also returned by the service as a safety check (`placeholderAccountService.ts:209`), which the use case does not show.
- A3: the plan says a resubmission creates a new row and is allowed only after a rejection. The plan does not say what happens if the user is already approved.
- Demo only: Approve and Reject buttons on the status screen stand in for UC-21 (`MerchantScreens.tsx:88-93`).

---

## UC-07 Access Merchant Workspace (FR-08)

### Basic flow

1. User: Click Switch Workspace in the menu. `[REAL TabScreens.tsx:98]` (navigation only)
2. AccountUI: shows the two workspaces and highlights the current one. It reads `workspace` from the snapshot `[REAL WorkspaceScreens.tsx:20, :40; AccountUIController.ts:328]`.
3. User: Click Merchant workspace.
4. AccountUI -> AccountUIController: switchWorkspace('merchant', view) `[REAL WorkspaceScreens.tsx:27, AccountUIController.ts:287]`
5. AccountUIController -> AccountUI: setLoading(true) `[REAL :288]`
6. AccountUIController -> AccountApi: switchWorkspace('merchant') `[REAL AccountService.ts:75; placeholder placeholderAccountService.ts:215]`
7. AccountApi -> AccountController: switchWorkspace(session, dto) `[PLANNED-NAMED]`
8. AccountController -> MerchantService: switchWorkspace(target) `[method name PLANNED, placed in MerchantService: PLANNED-NAMED]`
9. MerchantService -> MerchantModel: findMerchantByUserId(userId) `[PLANNED-NAMED]` (the approved merchant role, step 4)
10. MerchantService -> UserModel: updateWorkspace(userId, target) `[PLANNED-NAMED]` (remembers it as current, step 5)
11. AccountUIController -> AccountUI: setLoading(false) `[REAL :290]`
12. AccountUIController -> AccountUI: onDone() `[REAL :292]` (the screen opens the merchant workspace, `WorkspaceScreens.tsx:30`)
13. User: Click Merchant profile. `[REAL WorkspaceScreens.tsx:74]`
14. AccountUI -> AccountUIController: loadMerchantProfile(view) `[REAL WorkspaceScreens.tsx:96, AccountUIController.ts:295]`
15. AccountUIController -> AccountUI: setLoading(true) `[REAL :296]`
16. AccountUIController -> AccountApi: getMerchantProfile() `[REAL AccountService.ts:76; placeholder placeholderAccountService.ts:222]`
17. AccountApi -> AccountController: getMerchantProfile(session) `[PLANNED-NAMED]`
18. AccountController -> MerchantService: getMerchantProfile() `[PLANNED]`
19. MerchantService -> MerchantModel: findMerchantByUserId(userId) `[PLANNED-NAMED]`
20. MerchantService -> UserModel: findById(userId) `[PLANNED-NAMED]` (contact email and phone come from the user's profile, UC-07 C4)
21. AccountUIController -> AccountUI: setLoading(false) `[REAL :298]`
22. AccountUIController -> AccountUI: onDone(profile) `[REAL :300]` (the screen shows business name, type, category, contact, merchant identifier and role status)

### Alternate flows

**A1 Switch back (step 3).**
- 1. User: Click Personal workspace.
- 2. Steps 4 to 12 as in the basic flow with `switchWorkspace('personal')`. The role check (step 9) is not needed for the personal workspace (plan: only a switch to merchant checks the role). The screen opens the home tabs.
- Choosing the workspace that is already current does not call the service: the screen just opens it `[REAL WorkspaceScreens.tsx:26]`.

**A2 No approved role (step 9).** The user stays in the personal workspace.
- 1. Steps 4 to 9 as in the basic flow. MerchantService returns `UC07_M1`; no workspace is saved.
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :290]`
- 3. AccountUIController -> AccountUI: showError(UC07.M1) `[REAL :291]` (the screen shows it above the choices and does not move, `WorkspaceScreens.tsx:29`)

**A3 Workspace cannot load (step 10 or 12).** The current workspace is kept.
- 1. Steps 4 to 10 as in the basic flow. The switch fails for any reason other than `UC07_M1`, including a lost connection.
- 2. AccountUIController -> AccountUI: setLoading(false) `[REAL :290]`
- 3. AccountUIController -> AccountUI: showError(UC07.M2) `[REQUIRED CHANGE in AccountUIController.ts:291]`. Decision 28 Nov 2026: any failed `switchWorkspace` except `UC07_M1` shows UC07.M2, including a failed connection. Other calls keep `COMMON.NETWORK` for a failed connection (for example `loadMerchantProfile`).

### Messages (UC-07)

| Constant | Wording | Trigger | Checked in |
|---|---|---|---|
| UC07.M1 | The merchant workspace is available only after your merchant application is approved. | switch to merchant without an approved role | **backend service** (`MerchantService`) |
| UC07.M2 | Unable to load the workspace. Please try again. | the switch fails (any reason except M1) | UI controller maps the failure to M2 `[REQUIRED CHANGE]`; the backend may also send `UC07_M2` for `getMerchantProfile` (plan) |

**Checked in the UI controller:** M2 (after the required change), mapping any failed switch except M1.
**Checked in the backend service:** M1; M2 for a failed profile load (plan).

### Differences from `UC-01-07_account_management.md`
- A3: `UC07.M2` is never shown today. The controller shows `messageFor(result.code)` (`AccountUIController.ts:291`) and the placeholder only returns `UC07_M1`. **Decided:** the controller shows UC07.M2 for any switch-workspace failure except M1. `[REQUIRED CHANGE]`
- A2: M1 is also shown straight from the constant by `MerchantWorkspaceScreen` when it is opened without an approved role (`WorkspaceScreens.tsx:65`).
- Step 7: the screens read the placeholder's snapshot `merchantStatus`; the real merchant record is `findMerchantByUserId`.
- Steps 6 to 8: if `loadMerchantProfile` fails the screen shows the error with a Try Again button `[REAL WorkspaceScreens.tsx:103-107]`. The use case has no retry step.
- The plan names no class or Model methods for `PUT /me/workspace`. They are now named (below).
- The merchant workspace's own functions belong to the teammate's module (UC-07 C2) and are not drawn.

---

## Cross-cutting

**C1 Every signed-in route (UC-03 to UC-07 and the signed-in part of UC-01/02).** `SessionGuard` runs before the controller method:
- SessionGuard -> SupabaseAuthGateway: getUser(accessToken) `[REAL supabase-auth.gateway.ts:126, session.guard.ts:66]`
- SessionGuard -> UserModel: findSessionState(userId) `[interface REAL session.guard.ts:20; UserModel PLANNED-NAMED]`
- Suspended: SessionGuard -> SupabaseAuthGateway: signOut(accessToken) `[REAL supabase-auth.gateway.ts:170]`, answer `UC02_M2` `[REAL session.guard.ts:13, :78-80]`.
- Idle for more than 30 minutes: signOut, answer `UC03_M2` `[REAL session.guard.ts:84-86]`.
- SessionGuard -> UserModel: recordActivity(userId, at) `[interface REAL session.guard.ts:21]`, written at most once a minute `[REAL idle-policy.ts:17]`.
- A Google user with no FinWiseMY account yet may pass on routes marked `@AllowWithoutAccount` `[REAL session.guard.ts:31]` (UC-02 A2).

**C2 Errors.** The backend sends only a code (`AppError` `[REAL app-error.ts:20]`). The mobile controller turns it into text with `messageFor(code)` `[REAL messages.ts:121]`; an unknown code shows `COMMON.INVALID_REQUEST`.

**C3 Re-authentication.** The decided design is one backend call that carries `reauth` (account password or Google ID token): `ProfileService.changePhoneNumber(newPhone, reauth)` and `WalletPinService.resetForgottenPin(reauth, newPin)`. The app's separate `AccountService.reauthenticate(reauth)` `[REAL AccountService.ts:66]` and `AccountUIController.verifyIdentity` `[REAL AccountUIController.ts:167]` will be merged into those single calls when the real API is connected.

## Open points (no code or plan answer yet)
1. Suspended account at login: should the new Supabase session be ended (UC-02 A5)? `SessionGuard` does it for later requests only.
2. How the current password is verified in UC-04 A5 (the diagram uses `signInWithPassword`, the only gateway method that can).
3. Backend answer when a Google-only account calls change password (UC-04 A6), and when a PIN is set while one exists (UC-05).
4. How `UC06_M5` comes from `getLatestApplication` (plan lists M5 on that route).
5. Resubmitting after approval (UC-06).

---

## Index of every class and method named in this document

Check against `docs/class-list.md`. Paths are from the repository root.

### Mobile (all REAL)

| Class / object | Method | File |
|---|---|---|
| AccountUI (screens) | RegisterScreen, SignInScreen, ForgotPasswordScreen, ResetPasswordScreen, GoogleSetupScreen, WelcomeScreen, ProfileScreen, ChangePhoneScreen, ChangePasswordScreen, IdentityStep, SecurityScreen, SetPinScreen, ChangePinScreen, ForgotPinScreen, MerchantApplicationScreen, MerchantStatusScreen, SwitchWorkspaceScreen, MerchantWorkspaceScreen, MerchantProfileScreen, MoreScreen | `apps/mobile/src/screens/auth/RegisterScreen.tsx`, `LoginScreen.tsx`, `ForgotPasswordScreen.tsx`, `ResetPasswordScreen.tsx`, `GoogleSetupScreen.tsx`, `WelcomeScreen.tsx`; `apps/mobile/src/screens/account/ProfileScreen.tsx`, `ChangePhoneScreen.tsx`, `ChangePasswordScreen.tsx`, `IdentityStep.tsx`, `SecurityScreen.tsx`, `PinScreens.tsx`, `MerchantScreens.tsx`, `WorkspaceScreens.tsx`; `apps/mobile/src/screens/tabs/TabScreens.tsx` |
| AccountUI view contract | `AccountView` (`setLoading`, `showFieldErrors`, `showError`, `showMessage`, `onSignedIn`), `FormView` (same without `onSignedIn`, plus `onDone`) | `apps/mobile/src/controllers/AccountUIController.ts:14, :24` |
| AccountUI helpers | `useFormView`, `useLogout` | `apps/mobile/src/screens/account/formHooks.tsx:15, :35` |
| AccountUIController | `submitRegistration`, `submitLogin`, `signInWithGoogle`, `completeGoogleAccount`, `requestPasswordReset`, `demoRecoveryToken`, `resetPassword`, `confirmLogoutMessage`, `logout`, `saveProfile`, `verifyIdentity`, `changePhone`, `changePassword`, `setPin`, `laterMessage`, `changePin`, `resetPin`, `merchantEntry`, `submitMerchantApplication`, `demoDecideApplication`, `switchWorkspace`, `loadMerchantProfile`, `getSnapshot`, `subscribe`; helpers `checkNewPin`, `showFailure`, `useAccountSnapshot` | `apps/mobile/src/controllers/AccountUIController.ts` |
| AccountService (interface) | `register`, `login`, `loginWithGoogle`, `completeGoogleAccount`, `requestPasswordReset`, `resetPassword`, `logout`, `saveProfile`, `reauthenticate`, `changePhone`, `changePassword`, `setPin`, `changePin`, `resetPin`, `submitMerchantApplication`, `switchWorkspace`, `getMerchantProfile` | `apps/mobile/src/controllers/account/AccountService.ts` |
| placeholderAccountService (stands in for AccountApi today) | same methods as `AccountService`, plus `createPlaceholderAccountService` | `apps/mobile/src/controllers/account/placeholderAccountService.ts` |
| accountValidation | `isValidEmail`, `meetsPasswordRules`, `isValidPin`, `parseIncome`, `toMalaysianMobile` | `apps/mobile/src/controllers/account/accountValidation.ts` |
| messages | `UC01` to `UC07`, `COMMON`, `messageFor` | `apps/mobile/src/constants/messages.ts` |

### Mobile (PLANNED)

| Class | Method | Tag | File |
|---|---|---|---|
| accountApi | the same method names as `AccountService` (it implements that interface) | PLANNED (A8) | `apps/mobile/src/api/accountApi.ts` |
| AccountService / accountApi | `getProfile`, `getPinStatus`, `getMerchantApplication` | PLANNED-NAMED | `apps/mobile/src/controllers/account/AccountService.ts` |
| AccountUIController | `loadProfile` (plan), `loadMerchantApplication` (plan), `loadPinStatus` | PLANNED / PLANNED-NAMED | `apps/mobile/src/controllers/AccountUIController.ts` |
| sessionStore, idleTimer, httpClient | no method named in this document | PLANNED (A8) | `apps/mobile/src/session/sessionStore.ts`, `session/idleTimer.ts`, `api/httpClient.ts` |

### Backend

| Class | Method | Tag | File |
|---|---|---|---|
| AccountController | `register`, `login`, `loginWithGoogle`, `registerGoogle`, `forgotPassword`, `resetPassword`, `refreshSession`, `logout`, `getProfile`, `updateProfile`, `changePhone`, `changePassword`, `getPinStatus`, `setPin`, `changePin`, `resetPin`, `submitMerchantApplication`, `getMerchantApplication`, `switchWorkspace`, `getMerchantProfile` | PLANNED-NAMED | `services/api/src/account/account.controller.ts` |
| AuthenticationService | `registerAccount`, `loginWithPassword`, `loginWithGoogle`, `registerGoogleAccount`, `requestPasswordReset`, `resetPasswordWithLink`, `refreshSession`, `logout` | PLANNED | `services/api/src/account/authentication.service.ts` |
| ProfileService | `getProfile`, `updateProfile`, `changePhoneNumber`, `changePassword` | PLANNED | `services/api/src/account/profile.service.ts` |
| WalletPinService | `getPinStatus`, `setPin`, `changePin`, `resetForgottenPin` (plan); `verifyPin`, `hasPin` (plan, teammate's module, not drawn) | PLANNED | `services/api/src/account/wallet-pin.service.ts` |
| MerchantService | `submitApplication`, `getLatestApplication`, `getMerchantProfile` (plan); `switchWorkspace` (name in plan, placed here now); `getMerchantStatus` (plan, teammate's module, not drawn) | PLANNED / PLANNED-NAMED | `services/api/src/account/merchant.service.ts` |
| UserModel | `findById`, `findByEmail`, `findByPhone`, `create`, `updateProfile`, `updatePhone`, `updateWorkspace`, `findSessionState`, `recordActivity` | PLANNED-NAMED (the last two implement `SessionUserStore`, REAL interface) | `services/api/src/account/user.model.ts` |
| WalletPinModel | `findByUserId`, `save`, `updateAttempts` | PLANNED-NAMED | `services/api/src/account/wallet-pin.model.ts` |
| MerchantModel | `findLatestApplication`, `createApplication`, `findMerchantByUserId` | PLANNED-NAMED | `services/api/src/account/merchant.model.ts` |
| SupabaseAuthGateway | `signUp`, `signInWithPassword`, `signInWithGoogleIdToken`, `refreshSession`, `getUser`, `sendPasswordResetEmail`, `checkRecoveryToken`, `updatePassword`, `deleteUser`, `signOut` | REAL | `services/api/src/common/supabase/supabase-auth.gateway.ts:99-170` |
| SessionGuard | `canActivate`; interface `SessionUserStore` (`findSessionState`, `recordActivity`); `SessionCode`; `AllowWithoutAccount` | REAL | `services/api/src/common/guards/session.guard.ts:61, :19-21, :10, :31` |
| idle policy | `isIdleExpired`, `shouldRecordActivity` | REAL | `services/api/src/common/session/idle-policy.ts:12, :17` |
| AuthThrottlerGuard | (guard class) | REAL | `services/api/src/common/throttling/auth-throttling.ts:39` |
| AppError | (error class) | REAL | `services/api/src/common/errors/app-error.ts:20` |

Replaced name: `UserModel.existsByEmailOrPhone` (brief and plan) is now two methods, `findByEmail` and `findByPhone`, because UC-01 needs a separate answer for M7 and M8.
