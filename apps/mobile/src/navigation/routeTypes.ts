export type RootStackParamList = {
  Welcome: undefined; SignIn: {notice?: string; expired?: boolean} | undefined; Register: undefined; ForgotPassword: undefined; PrivacyNotice: undefined;
  ResetPassword: {recoveryToken: string}; GoogleSetup: {displayName: string; email: string};
  SetPin: {fromRegistration?: boolean} | undefined; ChangePin: undefined; ForgotPin: undefined; ChangePhone: undefined; ChangePassword: undefined;
  MainTabs: {screen?: keyof MainTabParamList} | undefined;
  CashFlow: undefined; SpendingInsights: undefined; CategoryTransactions: {category: string}; WalletTransactions: undefined; WalletAction: {action: string}; ReceiptScan: undefined;
  BudgetForm: {budgetId?: string} | undefined; BudgetDetails: {budgetId: string}; MonthlyReview: undefined; QuarterlyReview: undefined;
  SavingsForm: {goalId?: string} | undefined; SavingsDetails: {goalId: string}; ContributionForm: {goalId: string; contributionId?: string};
  GuidanceHome: undefined; GuidanceDetail: undefined; GuidanceAllocation: undefined; IrregularExpenseReview: undefined; SpendingEstimate: undefined; Notifications: undefined; NotificationPreferences: undefined;
  Profile: undefined; Security: undefined; MerchantApplication: undefined; MerchantStatus: {message?: string} | undefined;
  SwitchWorkspace: undefined; MerchantWorkspace: undefined; MerchantProfile: undefined;
};
export type MainTabParamList = {Home: undefined; Wallet: undefined; Budgets: undefined; Savings: undefined; More: undefined};
