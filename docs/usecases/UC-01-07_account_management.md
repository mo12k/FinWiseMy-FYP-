# Account Management Use Cases (UC-01 to UC-07)

Source: Mok Chun Bing report v14, Section 4.6.1 (FR-01 to FR-08), NFR-01, NFR-03, NFR-04, NFR-09.
Message text (M-codes) is copied word for word from the report. Use these exact strings in the UI.

> Two report fixes are still pending in UC-06. Code follows the **intended** version, marked `[REPORT FIX]`.

---

## Shared rules (from NFRs)

| Rule | Value | Source |
|---|---|---|
| Password | At least 8 chars, uppercase + lowercase + digit + symbol. Handled only by Supabase Auth. | NFR-01, UC-01 C1 |
| Wallet PIN | Exactly 6 digits, stored only as a bcrypt hash, never shown or logged | NFR-01, UC-05 C1 |
| PIN lock | 5 consecutive wrong attempts → locked 30 minutes | NFR-03, UC-05 C2 |
| Failed sign-in | Must not reveal whether the email is registered | NFR-03 |
| Reset link | Single-use, expires after 15 minutes | NFR-03, UC-02 C2 |
| Idle timeout | Sign in again after 30 minutes without interaction (enforced by our backend, not Supabase) | NFR-04 |
| Phone | Valid Malaysian mobile format, stored in one international format (+60...), max one active account | NFR-09 |
| Email | Login identity, cannot be changed after registration | UC-01 C3, UC-04 C3 |
| No passwords/PINs | No table, API response, log or admin screen stores or shows them | NFR-01 |

---

## UC-01 Register Account (FR-01)

**Actor:** Account Holder (User or Merchant)
**Pre-condition:** App installed, user not logged in.

**Basic flow**
1. User selects Register on the welcome screen.
2. System shows the registration form and privacy notice link.
3. User enters email, password (and confirm password), display name, Malaysian mobile number.
4. User reads the privacy notice and ticks the acceptance checkbox.
5. User selects Create Account.
6. System validates email format, password rules, phone format.
7. System checks the email and phone are not linked to another account.
8. System creates the account, stores the phone in standard format, shows **M1**.

**Alternate flows**
- A1 Invalid input (step 6): do not create, highlight field(s), show M2 / M3 / M4 / M5 / M6. User corrects and resubmits.
- A2 Email already registered (step 7): show M7, do not create.
- A3 Phone already linked (step 7): show M8, do not create. User may enter another number.
- A4 Privacy notice not accepted: Create Account button stays disabled, show M9.
- A5 Connection error (step 8): show M10, keep entered details, do not create.

| Code | Message |
|---|---|
| M1 | Your account has been created successfully. |
| M2 | Please enter a valid email address. |
| M3 | Please enter a display name. |
| M4 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. |
| M5 | Passwords do not match. |
| M6 | Please enter a valid Malaysian mobile number. |
| M7 | This email address is already registered. |
| M8 | This phone number is already linked to another account. |
| M9 | Please accept the privacy notice to continue. |
| M10 | Unable to connect. Please check your internet connection and try again. |

**Constraints:** C1 password rules, handled only by auth service. C2 phone valid, international format, one account. C3 email cannot change. C4 privacy notice must be accepted first; it says only aggregated spending figures without personal details go to the AI service.

**Post-conditions:** Account created with privacy acceptance recorded. User is **logged in** and sent to Set Wallet PIN (UC-05).

---

## UC-02 Log In (FR-02, FR-04)

**Actor:** Account Holder
**Pre-conditions:** Registered account (or Google account for first-time Google sign-in); account not suspended; internet available.

**Basic flow**
1. User opens the app and selects Log In.
2. System shows email + password fields, Continue with Google, Forgot Password link.
3. User enters email and password, selects Log In.
4. System sends credentials to the authentication service.
5. System verifies the account is active.
6. System creates a session and shows the home screen.

**Alternate flows**
- A1 Continue with Google (step 3): redirect to Google, receive verified identity. If already linked → step 5.
- A2 First-time Google sign-in: no FinWiseMY account yet → show privacy notice + phone form. User accepts and enters number. System validates format and uniqueness (invalid → M5, linked → M6), creates the account, continues at step 6.
- A3 Empty fields (step 3): show M8, do not send request.
- A4 Incorrect credentials (step 4): show M1 without revealing whether the email exists. Repeated attempts limited by auth rate limit.
- A5 Account suspended (step 5): end login attempt, show M2.
- A6 Forgot password (step 3): show email field → user selects Send Reset Link → system shows M3 (whether or not the email exists). User opens link, enters new password twice, Save. Rule fail → M9, mismatch → M10. Success → M4, back to step 2. Used/expired link → M7.

| Code | Message |
|---|---|
| M1 | Incorrect email or password. |
| M2 | Your account has been suspended. Please contact support. |
| M3 | If this email is registered, a password reset link has been sent. |
| M4 | Your password has been reset. Please log in with your new password. |
| M5 | Please enter a valid Malaysian mobile number. |
| M6 | This phone number is already linked to another account. |
| M7 | This reset link is invalid or has expired. Please request a new one. |
| M8 | Please enter your email address and password. |
| M9 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. |
| M10 | Passwords do not match. |

**Constraints:** C1 rate-limited, no email enumeration. C2 reset link single-use, 15 min. C3 new password follows NFR-01. C4 re-login after 30 min idle. C5 phone linked to one account only.

**Post-conditions:** Logged in with active session, dashboard shown. First-time Google → account created with phone + privacy acceptance. After reset → new password replaces old.

---

## UC-03 Log Out (FR-03)

**Actor:** Account Holder. **Pre-condition:** Signed in.

**Basic flow**
1. User opens Profile menu, selects Log Out.
2. System shows M1 to confirm.
3. User confirms.
4. System ends the session with the auth service and clears the stored token on the device.
5. System shows the login screen.

**Alternate flows**
- A1 Cancel (step 3): close confirmation, session stays active.
- A2 Session already expired (30 min idle): clear local session, show login screen with M2.

| Code | Message |
|---|---|
| M1 | Are you sure you want to log out? |
| M2 | Your session has expired. Please log in again. |

**Constraints:** C1 sessions expire after 30 min idle (NFR-04). C2 no personal-finance screen opens until logged in again.

**Post-condition:** Session ended, login screen shown.

---

## UC-04 Manage Profile (FR-05)

**Actor:** Account Holder. **Pre-condition:** Logged in.

**Basic flow**
1. User opens Profile.
2. System shows display name, email, phone, optional estimated monthly income.
3. User selects Edit, updates display name and/or income, selects Save.
4. System validates.
5. System saves and shows M1.

**Alternate flows**
- A1 Invalid value (step 4): empty display name → M11; income negative or more than 2 decimals → M12. Do not save.
- A2 Change phone (step 3): re-authenticate with **password or Google** → enter new number → validate format + uniqueness → replace, store international format, show M2.
- A3 Invalid or used phone (during A2): M3 or M4, keep current number.
- A4 Re-authentication fails (during A2): wrong password or Google cancelled → M5, phone not changed.
- A5 Change password (step 3): fields current / new / confirm. Current wrong → M7. New breaks rules → M8, mismatch → M9, same as current → M10. Success → M6.
- A6 Google-only account (step 2): hide Change Password, show that the password is managed by Google.

| Code | Message |
|---|---|
| M1 | Profile updated. |
| M2 | Phone number updated. |
| M3 | Please enter a valid Malaysian mobile number. |
| M4 | This phone number is already linked to another account. |
| M5 | We could not verify your identity. Your phone number was not changed. |
| M6 | Your password has been changed. |
| M7 | The current password is incorrect. |
| M8 | Password must have at least 8 characters, including uppercase and lowercase letters, a digit and a symbol. |
| M9 | New passwords do not match. |
| M10 | The new password must be different from the current password. |
| M11 | Please enter a display name. |
| M12 | Please enter a valid income amount, such as 3500.00. |

**Constraints:** C1 income optional, planning reference only, never added to wallet inflows/balances/spending. C2 phone change needs re-auth + valid unlinked number. C3 email shown but not editable. C4 Change Password only for email/password accounts, follows NFR-01.

**Post-conditions:** Profile saved; new phone / password replace old if changed.

---

## UC-05 Manage Wallet PIN (FR-06)

**Actor:** Account Holder. **Pre-conditions:** Logged in; for change/reset, a PIN already exists.

**Basic flow (set PIN)**
1. User opens Security > Wallet PIN.
2. System shows Set Wallet PIN screen when no PIN exists.
3. User enters a 6-digit PIN and re-enters it.
4. System validates exactly 6 digits and both match.
5. System stores the PIN only as a bcrypt hash, shows M1.

**Alternate flows**
- A1 Change PIN: enter current PIN + new PIN twice → verify current, validate new, store new hash, show M2.
- A2 Forgot PIN: re-enter **account password or sign in with Google again** → enter new PIN twice → validate, store new hash, **clear any PIN lock**, show M9. Re-auth fails → M10, PIN unchanged.
- A3 Invalid / mismatch (step 4, A1 or A2): M3 or M4, not saved.
- A4 Wrong current PIN (A1): M5. After 5 consecutive wrong → lock 30 min, M6. Forgot PIN (A2) still allowed while locked.
- A5 New PIN same as current (A1): M7, not saved.
- A6 Set PIN later (after registration): show M8, open dashboard. Payments and transfers unavailable until a PIN is set.

| Code | Message |
|---|---|
| M1 | Wallet PIN set successfully. |
| M2 | Wallet PIN updated. |
| M3 | PIN must be exactly 6 digits. |
| M4 | PINs do not match. |
| M5 | Incorrect PIN. |
| M6 | Too many incorrect attempts. Please try again in 30 minutes or reset your PIN. |
| M7 | The new PIN must be different from the current PIN. |
| M8 | Please set your wallet PIN before making payments or transfers. |
| M9 | Your wallet PIN has been reset. |
| M10 | We could not verify your identity. Your PIN was not changed. |

**Constraints:** C1 exactly 6 digits, bcrypt hash only, never displayed or logged. C2 lock 30 min after 5 wrong. C3 reset needs password or Google re-auth. C4 the **PIN verification result** is used by the teammate's module to confirm payments and transfers.

**Post-condition:** A valid PIN hash is stored.

---

## UC-06 Manage Merchant Application (FR-07)

**Actor:** User. **Pre-conditions:** Logged in and active; no approved merchant role yet.

**Basic flow**
1. User selects Become a Merchant.
2. System shows the merchant application form.
3. User enters business name, business type, business category. `[REPORT FIX]` contact information removed; contact comes from the profile (see UC-07 C4).
4. System validates all required fields.
5. User selects Submit Application.
6. System creates the application as **Pending**, records submission time, shows M1.
7. User opens Merchant Application.
8. System shows the latest application: status (Pending / Approved / Rejected), submission date, submitted details.

**Alternate flows**
- A1 Missing details (step 4): highlight field(s), show M2. `[REPORT FIX]` remove the "contact number not valid" case and M3.
- A2 Already pending (step 1): show M4 and the status as in step 8.
- A3 Rejected (step 8): show the admin's rejection reason + Correct and Resubmit. Form pre-filled with previous details → user corrects and submits → continue at step 4.
- A4 Approved (step 8): show M5 and that the merchant workspace is available (UC-07).

| Code | Message |
|---|---|
| M1 | Your merchant application has been submitted for review. |
| M2 | Please complete all required business details. |
| ~~M3~~ | ~~Please enter a valid contact number.~~ `[REPORT FIX]` remove |
| M4 | You already have a pending merchant application. |
| M5 | Your merchant application has been approved. You can now switch to the merchant workspace. |

**Constraints:** C1 only one pending application at a time. C2 internal prototype approval, not real verification or e-KYC. C3 user stays ordinary user until admin approves. C4 user sees only their own applications.

**Post-conditions:** Pending application stored and visible in the admin list (UC-21); user has seen status.

---

## UC-07 Access Merchant Workspace (FR-08)

**Actor:** Merchant. **Pre-condition:** Logged in with an approved merchant role.

**Basic flow**
1. Merchant selects Switch Workspace from the menu.
2. System shows the two workspaces and highlights the current one.
3. Merchant selects the merchant workspace.
4. System verifies the account holds an approved merchant role.
5. System loads the merchant workspace and remembers it as current.
6. Merchant opens Merchant Profile.
7. System retrieves the merchant profile of the logged-in account.
8. System shows business name, business type, business category, contact information (from the user's profile), merchant identifier, role status.

**Alternate flows**
- A1 Switch back (step 3): load personal-finance workspace, remember it as current.
- A2 No approved role (step 4), e.g. still pending: stay in personal workspace, show M1.
- A3 Workspace cannot load (step 5): show M2, keep current workspace.

| Code | Message |
|---|---|
| M1 | The merchant workspace is available only after your merchant application is approved. |
| M2 | Unable to load the workspace. Please try again. |

**Constraints:** C1 only an approved role grants access. C2 merchant workspace functions belong to the teammate's module. C3 merchant sees only their own profile. C4 contact details come from the account holder's profile and are updated through Manage Profile.

**Post-conditions:** Selected workspace shown; merchant profile viewed. No data changed.
