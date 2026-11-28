# FinWiseMY screen map

How the current screens map to the View names in the brief (section 3) and to FR-01..FR-38.
"Gap" means the FR has no screen yet.

## Mobile app (`apps/mobile/src/screens`)

### AccountUI (FR-01 to FR-08)

| Screen (file) | FR / UC |
|---|---|
| `WelcomeScreen` (auth/WelcomeScreen.tsx) | UC-01 step 1 (Log In or Register) |
| `RegisterScreen` (auth/RegisterScreen.tsx) | FR-01, UC-01 |
| `PrivacyNoticeScreen` (auth/PrivacyNoticeScreen.tsx) | UC-01 C4 |
| `SignInScreen` (auth/LoginScreen.tsx) | FR-02, UC-02 |
| `GoogleSetupScreen` (auth/GoogleSetupScreen.tsx) | UC-02 A2 (first-time Google: mobile number + privacy notice) |
| `ForgotPasswordScreen`, `ResetPasswordScreen` (auth/) | FR-04, UC-02 A6 |
| Log Out dialog (`useLogout` in account/formHooks.tsx; used by Profile and More) | FR-03, UC-03 |
| `ProfileScreen` (account/ProfileScreen.tsx) | FR-05, UC-04 |
| `ChangePhoneScreen` (account/ChangePhoneScreen.tsx, with account/IdentityStep.tsx) | UC-04 A2 |
| `ChangePasswordScreen` (account/ChangePasswordScreen.tsx) | UC-04 A5 |
| `SecurityScreen` = Wallet PIN (account/SecurityScreen.tsx) | FR-06, UC-05 |
| `SetPinScreen`, `ChangePinScreen`, `ForgotPinScreen` (account/PinScreens.tsx) | FR-06, UC-05 |
| `MerchantApplicationScreen`, `MerchantStatusScreen` (account/MerchantScreens.tsx) | FR-07, UC-06 |
| `SwitchWorkspaceScreen`, `MerchantWorkspaceScreen`, `MerchantProfileScreen` (account/WorkspaceScreens.tsx) | FR-08, UC-07 |
| `MoreScreen` menu (tabs/TabScreens.tsx) | entry points for the screens above |

### PersonalFinanceUI (FR-09 to FR-28)

| Screen (file) | FR |
|---|---|
| `BudgetListScreen` (tabs/TabScreens.tsx) | FR-10 |
| `BudgetFormScreen` (budgets/BudgetScreens.tsx) | FR-09 |
| `BudgetDetailsScreen` (budgets/BudgetScreens.tsx) | FR-10, FR-11 |
| `MonthlyReviewScreen` (budgets/BudgetScreens.tsx) | FR-12 |
| `QuarterlyReviewScreen` (budgets/BudgetScreens.tsx) | FR-13 |
| `HomeScreen` (tabs/TabScreens.tsx) | FR-14 |
| `SpendingInsightsScreen`, `CategoryTransactionsScreen` (finance/FinanceScreens.tsx) | FR-15 (gap: no pie chart yet), FR-17 |
| `CashFlowScreen` (finance/FinanceScreens.tsx) | FR-16 |
| `SavingsListScreen` (tabs/TabScreens.tsx) | FR-21 |
| `SavingsFormScreen` (savings/SavingsScreens.tsx) | FR-18 (gap: no cancel goal yet) |
| `SavingsDetailsScreen` (savings/SavingsScreens.tsx) | FR-20, FR-21 |
| `ContributionFormScreen` (savings/SavingsScreens.tsx) | FR-19, FR-20 |
| `GuidanceHomeScreen`, `GuidanceDetailScreen` (guidance/GuidanceScreens.tsx) | FR-22, FR-23 |
| `GuidanceAllocationScreen` (guidance/GuidanceScreens.tsx) | FR-24, FR-25 |
| `IrregularExpenseReviewScreen` (guidance/GuidanceScreens.tsx) | FR-27 |
| `SpendingEstimateScreen` (guidance/GuidanceScreens.tsx) | FR-28 |
| — | **Gap: FR-26 AI guidance view** |

### NotificationUI (FR-29 to FR-32)

| Screen (file) | FR |
|---|---|
| `NotificationsScreen` (account/AccountScreens.tsx, misplaced) | FR-29, FR-30, FR-31 |
| `NotificationPreferencesScreen` (guidance/GuidanceScreens.tsx, misplaced) | FR-32 (gap: types do not yet match FR-29 list) |

### Teammate's module (wallet). Placeholders only, do not rename

`WalletScreen` (tabs/TabScreens.tsx), `WalletTransactionsScreen`, `WalletActionScreen` (finance/FinanceScreens.tsx).

## Admin portal (`apps/admin/src/app/admin`): AdminPortalUI (FR-33 to FR-38)

| Page | FR |
|---|---|
| `login/page.tsx` | FR-33 |
| Log Out button (`components/AdminShell.tsx`) | FR-34 |
| `(protected)/users/page.tsx`, `users/[id]/page.tsx` | FR-35 |
| `(protected)/merchant-applications/page.tsx`, `merchant-applications/[id]/page.tsx` | FR-36 |
| `(protected)/reports/page.tsx` | FR-38 (User / Transaction statistics, period selector, Export CSV; placeholder figures) |
| `(protected)/guidance-rules/page.tsx` | FR-37 (default allocation + minimum savings) |
| `(protected)/page.tsx` (Overview) | portal home page (counts and review queue) |
| `components/ThemeToggle.tsx` | Light / System / Dark for the whole portal (not a report FR) |
