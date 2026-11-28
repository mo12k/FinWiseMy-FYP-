# Administration Use Cases (UC-18 to UC-23)

Source: Mok Chun Bing report v14, Section 4.6.4 (FR-33 to FR-38), NFR-03, NFR-05, NFR-14, NFR-17.
Message text (M-codes) is copied word for word from the report. Use these exact strings in the admin portal.

---

## UC-18 Log In to Admin Portal (FR-33)

**Actor:** Administrator
**Pre-conditions:** Administrator account created by the project team; supported browser.

**Basic flow**
1. Administrator opens the administrator portal URL.
2. System shows the administrator login page.
3. Administrator enters email and password, selects Log In.
4. System verifies the credentials with the authentication service.
5. System verifies the account has the administrator role.
6. System creates an administrator session and shows the portal home page.

**Alternate flows**
- A1 Empty fields (step 3): show M3, do not send the request.
- A2 Incorrect credentials (step 4): show M1 without revealing whether the email is registered.
- A3 Not an administrator (step 5): deny access, show M2.

| Code | Message |
|---|---|
| M1 | Incorrect email or password. |
| M2 | You do not have permission to access the administrator portal. |
| M3 | Please enter your email address and password. |

**Constraints:** C1 admin accounts created by the project team, no self-registration. C2 login requests are rate-limited (NFR-03). C3 works on latest Chrome, Edge and Firefox.

**Post-condition:** Administrator is logged in to the portal.

---

## UC-19 Log Out of Admin Portal (FR-34)

**Actor:** Administrator. **Pre-condition:** Signed in to the portal.

**Basic flow**
1. Administrator selects Log Out.
2. System ends the administrator session and clears the session token in the browser.
3. System shows the administrator login page.

**Alternate flows**
- A1 Session already expired: show the login page with M1.

| Code | Message |
|---|---|
| M1 | Your session has expired. Please log in again. |

**Constraints:** C1 after logging out, protected portal pages cannot be opened without signing in again.

**Post-condition:** Administrator session ended.

> Note: the report's basic flow has **no confirmation dialog** for admin Log Out (unlike UC-03 on mobile).

---

## UC-20 Manage User Account (FR-35)

**Actor:** Administrator. **Pre-condition:** Signed in to the portal.

**Basic flow**
1. Administrator opens User Accounts.
2. System shows the list of user accounts with name, email address, account status and registration date.
3. Administrator enters a name, email address or phone number in the search box.
4. System shows the matching accounts.
5. Administrator selects an account.
6. System shows account details: name, email, phone, account status, roles, registration date. **No passwords or personal financial records.**
7. Administrator selects Suspend Account and enters a reason.
8. System shows M1 to confirm.
9. Administrator confirms.
10. System changes the status to Suspended, stores the reason, ends the user's sessions, shows M2.

**Alternate flows**
- A1 Reactivate (step 7): account is Suspended, administrator selects Reactivate Account → system asks for confirmation → administrator confirms → status Active, show M3.
- A2 No matching accounts (step 4): show M4.
- A3 Reason missing (step 7): show M5, do not suspend.

| Code | Message |
|---|---|
| M1 | Suspend this account? The user will be logged out and unable to log in. |
| M2 | Account suspended. |
| M3 | Account reactivated. |
| M4 | No accounts match your search. |
| M5 | Please enter a reason for the suspension. |

**Constraints:** C1 administrators cannot view passwords, wallet PINs or individual financial records. C2 suspended user cannot log in until reactivated. C3 suspension must include a reason.

**Post-condition:** Account status changed when suspended or reactivated.

---

## UC-21 Review Merchant Applications (FR-36)

**Actor:** Administrator. **Pre-condition:** Signed in to the portal.

**Basic flow**
1. Administrator opens Merchant Applications.
2. System shows the list with applicant, business name, submission date and status.
3. Administrator filters by status (e.g. Pending).
4. System shows applications with the selected status.
5. Administrator selects an application.
6. System shows the submitted business name, type and category. `[REPORT FIX]` the report also says "contact information"; contact now comes from the applicant's profile (UC-07 C4), so show the applicant's email and phone from their profile, not a separate contact field.
7. Administrator selects Approve.
8. System shows M1 to confirm.
9. Administrator confirms.
10. System changes the application to Approved, grants the merchant role, creates the merchant profile with a merchant identifier, notifies the user (UC-16), shows M2.

**Alternate flows**
- A1 Reject (step 7): administrator selects Reject and enters a reason → system validates a reason is entered → status Rejected, notify user with the reason, show M3.
- A2 Reason missing (during A1): show M4, do not reject.
- A3 Already reviewed (step 10): application no longer Pending → show M5, refresh the list.

| Code | Message |
|---|---|
| M1 | Approve this merchant application? |
| M2 | Application approved. The user has been notified. |
| M3 | Application rejected. The user has been notified. |
| M4 | Please enter a reason for rejection. |
| M5 | This application has already been reviewed. |

**Constraints:** C1 only Pending applications can be approved or rejected. C2 rejection must include a reason, shown to the user. C3 approval is an internal prototype process, not real business verification.

**Post-condition:** Application Approved (merchant role granted) or Rejected, and the user is notified.

---

## UC-22 Configure Guidance Rules (FR-37)

**Actor:** Administrator. **Pre-condition:** Signed in to the portal.

**Basic flow**
1. Administrator opens Guidance Rules.
2. System shows the default allocation (initially 50/30/20) and the minimum savings percentage (initially 10%).
3. Administrator enters new default percentages and/or a new minimum savings percentage, selects Save.
4. System validates that the default percentages are whole numbers totalling 100% and the default savings percentage is not below the minimum.
5. System saves the rule and shows M1.

**Alternate flows**
- A1 Invalid values (step 4): not whole numbers → M2; do not total 100% → M3; default savings below the minimum → M4. Do not save.

| Code | Message |
|---|---|
| M1 | Guidance rule updated. |
| M2 | Percentages must be whole numbers. |
| M3 | Default needs, wants and savings must total exactly 100%. |
| M4 | The default savings percentage must not be below the minimum savings percentage. |

**Constraints:** C1 values changed through configuration without code changes. C2 users without a custom allocation use the new default; custom allocations are not changed automatically (UC-15).

**Business rules shared with UC-15 (Section 2.3.3):** needs must be greater than 0%; wants may be 0%; savings at least the minimum (initially 10%).

**Post-condition:** New default allocation and/or minimum savings percentage saved and applied to future guidance.

---

## UC-23 View System Report (FR-38)

**Actor:** Administrator. **Pre-condition:** Signed in to the portal.

**Basic flow**
1. Administrator opens Reports and selects User Statistics.
2. System shows the period selector.
3. Administrator selects a day, month or quarter.
4. System calculates the number of registered, newly registered, active (signed in at least once in the period) and suspended accounts.
5. System shows the user statistics report.

**Alternate flows**
- A1 Transaction statistics (step 1): administrator selects Transaction Statistics → after the period is selected, system shows the number and total value of confirmed transactions by transaction type.
- A2 No data (step 4): show M1.
- A3 Export (step 5): administrator selects Export CSV → system exports the displayed report as a CSV file and returns to the report page.
- A4 Export failed (A3.2): show M2, stay on the report page.

| Code | Message |
|---|---|
| M1 | No data for the selected period. |
| M2 | The report could not be exported. Please try again. |

**Constraints:** C1 only aggregated counts and totals, never individual users' financial records. C2 only confirmed transactions counted in the transaction statistics report.

**Post-condition:** Administrator has viewed the report. No data is changed.
