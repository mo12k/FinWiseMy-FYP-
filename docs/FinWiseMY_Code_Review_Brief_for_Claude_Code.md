# FinWiseMY: Code Structure Review Brief (for Claude Code)

**Owner:** Flame (Mok Chun Bing), TARUMT BMCS3403 Project I
**Date:** 27 Nov 2026
**Purpose:** Check and clean up the existing FinWiseMY code so it follows **Layered Architecture + MVC**, keeps only what is in the current scope, and gives a clear class/method list that the sequence diagrams will be drawn from.

> **Important working rules for Claude Code**
> 1. **Report first, change second.** For every task below, first list what you found and what you plan to change, then wait for Flame to approve before deleting or moving anything.
> 2. Work on a **new git branch** (e.g. `cleanup/layered-mvc`). Do not force-push or rewrite history.
> 3. Do **not** delete database tables, migrations or real data. Only remove code and files.
> 4. Do **not** add features that are not in the 38 FRs below, even if they look useful.

---

## 1. Project context

FinWiseMY is a **simulated Android e-wallet with personal finance management** (academic prototype; no real money, no real banking). Two students, two modules, **one shared codebase and one shared database**:

| Module | Owner | Main functions |
|---|---|---|
| Digital Wallet, QR Payment and Smart Transaction Management | Yang Jia Ding (teammate) | Wallet top-up, transfer, QR payment, transaction history, receipt OCR, categorisation, merchant workspace |
| Personal Finance Advisory, Budget and User Management | Flame | Accounts, profile, wallet PIN, merchant application, budgets, reviews, dashboard, savings goals, guidance, notifications, administrator portal |

**Fixed technology decisions (do not change):**

| Part | Technology |
|---|---|
| Mobile app (users and merchants) | React Native + TypeScript, Android only |
| Administrator portal | Next.js + TypeScript (browser) |
| Backend API | NestJS + TypeScript |
| Database | PostgreSQL hosted on Supabase (free plan) |
| Sign-in | Supabase Auth (email + password, Google Sign-In). No phone/SMS OTP |
| Notifications | Stored in the database, shown in-app. **No Firebase, no background push** |
| AI guidance | Google Gemini, **optional**, called only by the backend; rule-based guidance must still work without it |

---

## 2. Target architecture: Layered + MVC

The structure the code should follow:

```
Presentation layer (View)          React Native screens / Next.js pages
        |
Controller                         UI controllers (app/portal) -> NestJS API controllers
        |
Business logic layer               NestJS services (rules, calculations)
        |
Data access layer (Model)          Model classes that read/write the database
        |
Database                           Supabase PostgreSQL
```

**What each part means (plain explanation):**

| Part | What it does | What it must NOT do |
|---|---|---|
| **View** (screen/page) | Shows data, captures taps and input | No business rules, no direct database or Supabase calls |
| **UI controller** (in app/portal) | Handles screen events, basic form validation, calls the backend API, tells the View what to show | No financial calculations |
| **API controller** (NestJS) | Receives the HTTP request, checks the input, calls the right service, returns the result | No business rules, no SQL |
| **Service** (NestJS) | Business rules and calculations (budget utilisation, savings progress, guidance rules, PIN hashing, uniqueness checks) | No direct HTTP handling |
| **Model** (NestJS) | Reads and writes one kind of database record (e.g. `UserModel.findById()`, `BudgetModel.create()`) | No business rules |

Note: older drafts of the report call the Model "Repository". **We now use "Model"** for the data-access classes, to match MVC and the sequence diagrams. (A repository is simply a class whose only job is reading/writing the database, which is the same job.) If the code already uses `XxxRepository`, report it and propose renaming to `XxxModel`, but wait for approval.

### Expected folder shape (adjust names to what already exists)

```
mobile/                      React Native app
  src/screens/               Views (AccountUI, PersonalFinanceUI, NotificationUI, ...)
  src/controllers/           UI controllers (AccountUIController, ...)
  src/api/                   HTTP client used by UI controllers
admin-portal/                Next.js administrator portal
  app/ or pages/             Views (AdminPortalUI pages)
  src/controllers/           UI controllers (AdminPortalUIController)
backend/                     NestJS API
  src/<feature>/<feature>.controller.ts   API controllers
  src/<feature>/<feature>.service.ts      Services
  src/<feature>/<feature>.model.ts        Models (data access)
  src/common/guards/                      Session-token, role and ownership guards
```

---

## 3. Class names to use (must match the sequence diagrams and architecture diagram)

**Flame's module (names fixed):**

| Feature area | View | UI controller | API controller | Services | Models |
|---|---|---|---|---|---|
| Account, profile, PIN, merchant | `AccountUI` | `AccountUIController` | `AccountController` | `AuthenticationService`, `ProfileService`, `WalletPinService`, `MerchantService` | `UserModel`, `WalletPinModel`, `MerchantModel` |
| Personal finance | `PersonalFinanceUI` | `PersonalFinanceUIController` | `PersonalFinanceController` | `BudgetService`, `CashFlowService`, `SavingsGoalService`, `GuidanceService` | `BudgetModel`, `TransactionModel` (read-only, owned by teammate), `SavingsGoalModel`, `GuidanceModel` |
| Notifications | `NotificationUI` | `NotificationUIController` | `NotificationController` | `NotificationService` | `NotificationModel` |
| Administration | `AdminPortalUI` | `AdminPortalUIController` | `AdminController` | `AdminAuthService`, `UserManagementService`, `MerchantService`, `SystemSettingsService`, `AdminReportService` | `UserModel`, `MerchantModel`, `SystemSettingModel`, `TransactionModel` |

**Teammate's module:** report the names that already exist; do not rename them without the teammate's agreement.

If a screen is split into several files (e.g. `BudgetScreen`, `SavingsGoalScreen`), that is fine; just report how they map to the names above.

---

## 4. Current scope: the 38 functional requirements (Flame's module)

Anything in Flame's module that is **not** needed by one of these is out of scope.

**Account Management**
- FR-01 Register with email, password, display name and Malaysian mobile number
- FR-02 Log in with email + password or Google account
- FR-03 Log out
- FR-04 Reset a forgotten password
- FR-05 Manage profile (display name, estimated monthly income, phone number, password)
- FR-06 Set, change and reset a forgotten wallet PIN
- FR-07 Apply for a merchant role and view application status
- FR-08 Merchant switches to merchant workspace and views merchant profile

**Personal Finance Management**
- FR-09 Manage monthly category budgets (create, edit, delete, alert threshold)
- FR-10 View spending, remaining amount, utilisation and status of each budget
- FR-11 View an alert when spending reaches the threshold or exceeds the limit
- FR-12 View a monthly budget review (original vs final limits)
- FR-13 View a quarterly budget review
- FR-14 View a financial dashboard (budget status + savings-goal progress)
- FR-15 View spending for a period as a pie chart by category
- FR-16 View total money in and money out for a period
- FR-17 Compare this month's spending with the previous month
- FR-18 Manage savings goals (create, edit, cancel)
- FR-19 Record contributions towards a savings goal
- FR-20 Delete a wrongly recorded contribution
- FR-21 View each savings goal's progress, remaining amount, suggested monthly contribution and status
- FR-22 View rule-based financial guidance
- FR-23 View the figures and rule behind each guidance message
- FR-24 View and adjust needs/wants/savings allocation
- FR-25 View suggested needs/wants/savings amounts from estimated income
- FR-26 View AI-generated guidance when enough history exists
- FR-27 Confirm or reject flagged irregular expenses, and undo a confirmation
- FR-28 View an estimate of next month's spending

**Notification Management**
- FR-29 Receive in-app notifications (budget alerts, reviews, savings milestones, irregular expenses, merchant application results)
- FR-30 View a list of notifications
- FR-31 Mark a notification as read
- FR-32 Enable or disable notification types

**Administration (web portal)**
- FR-33 Administrator logs in
- FR-34 Administrator logs out
- FR-35 Manage user accounts (view, search, suspend, reactivate)
- FR-36 Review merchant applications (approve or reject)
- FR-37 Adjust the default needs/wants/savings allocation
- FR-38 View the system report (user and transaction statistics) and export it as CSV

### Explicitly REMOVED from scope (delete related code if it exists, after approval)
- Device binding / one active device per account
- Account deletion flow
- Phone-number misuse reports and admin release of disputed numbers
- Announcements (admin broadcasts)
- User on/off switch for AI guidance
- SMS / phone OTP verification
- Firebase and background push notifications
- Merchant "update contact information" (merchant contact comes from the personal profile)
- Admin-side category management (this belongs to the teammate's module, not Flame's)

---

## 5. Tasks for Claude Code (in order)

### Task 1: Map the current structure (read-only)
- Print the folder tree (excluding `node_modules`, build output).
- For each app (mobile, admin portal, backend), list every View, UI controller, API controller, service and model/repository, and which FR(s) it serves.
- Flag anything that breaks the layer rules in Section 2, e.g.:
  - screens calling Supabase or the database directly
  - business logic inside API controllers or screens
  - SQL/queries inside services instead of models
  - services calling another module's database tables directly instead of through the agreed data

### Task 2: Find unnecessary code (read-only, then propose)
List, with a reason for each:
- **`demo` folders** and any sample/scaffold code not used by the real app
- **Code in other programming languages** (e.g. Python, Java, Go, Dart) left "for future enhancement". The project is TypeScript only, so propose removing it.
- Code for the out-of-scope features in Section 4
- Unused files, dead routes, unused dependencies in `package.json`, duplicate utilities
- Old experiments, commented-out blocks, `.env` files committed by mistake (report them; never print secret values)

Wait for Flame's approval, then delete in small commits with clear messages.

### Task 3: Organise to Layered + MVC
After approval:
- Move code into the folder shape in Section 2 where it is not already there.
- Rename classes to the names in Section 3 where safe (update imports; run the type check and tests after each rename).
- Make sure each API controller only calls services, and each service only reaches the database through models.

### Task 4: User messages (M-codes)
The report's use case descriptions give every success and error message a code (M1, M2, ...) per use case, e.g. for Register Account:
- M1 "Your account has been created successfully."
- M7 "This email address is already registered."
- M8 "This phone number is already linked to another account."

Suggestion: keep the message text in one place per app (e.g. `mobile/src/constants/messages.ts`) so the exact wording in the report and the app always match. Report how messages are handled today and propose the change.

### Task 5: Produce a sequence-diagram source list (read-only)
For each of the 23 use cases (UC-01 to UC-23), write down the real call chain in the code, in order:

```
UC-01 Register Account
  User action:   enters registration details, taps "Create Account"
  View:          AccountUI.onPressRegister()
  UI controller: AccountUIController.submitRegistration(form)
  API:           POST /accounts/register -> AccountController.register(dto)
  Service:       AuthenticationService.registerAccount(dto)
  Model:         UserModel.existsByEmailOrPhone(email, phone)
  External:      Supabase Auth signUp(email, password)
  Model:         UserModel.create(...)
  Back to View:  AccountUIController calls AccountUI.showMessage(M1) or showError(M7/M8)
```

Save it as `docs/sequence-call-chains.md`. Flame will draw the sequence diagrams from this, so the diagrams match the real code.

### Task 6: Summary report
At the end, give Flame a short summary covering:
- what was removed
- what was moved or renamed
- what still breaks the layer rules
- which use cases are not implemented yet

---

## 6. Sequence-diagram drawing rules (for reference when writing Task 5)

These come from Flame's supervisor:
- **Actor messages are plain actions, not functions:** `1. Enter registration details`, `2. Click Create Account`. No camelCase and no brackets for the actor.
- **Object-to-object messages are the real method calls** from the code.
- **No technical HTTP status codes** (such as `409 Conflict`) as message labels. Use a plain return label instead, e.g. `Email already registered`.
- **No duplicate error steps.** The controller tells the View what to show once, e.g. `AccountUIController -> AccountUI: showError("This email address is already registered")`. Don't add a separate "error message" return followed by a second "display message" self-call.
- Plain class names in lifeline headers, black and white, activation bars, manual numbering `1.`, no note boxes, and no return arrows to the actor.
- One sequence diagram per functional area: Account Management, Personal Finance Management, Notification Management, Administration.
- The database is not drawn as a lifeline. The Model does the database work.
