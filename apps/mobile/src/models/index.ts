export type BudgetStatus = 'Within limit' | 'Approaching limit' | 'At limit' | 'Exceeded';
export type Budget = {id: string; category: string; month: string; limit: number; originalLimit: number; spent: number; threshold: number};
export type Contribution = {id: string; amount: number; date: string; note: string};
export type SavingsGoal = {id: string; name: string; target: number; targetDate: string; notes: string; contributions: Contribution[]};
export type MerchantStatus = 'Not applied' | 'Pending' | 'Approved' | 'Rejected';
export type WalletTransaction = {
  id: string;
  merchant: string;
  type: 'Top up' | 'Transfer received' | 'Transfer sent' | 'QR payment';
  date: string;
  amount: number;
  direction: 'inflow' | 'outflow';
  status: 'Confirmed';
  expenseEligible: boolean;
  category?: string;
  receiptAttached?: boolean;
};

export const currency = (amount: number) => `RM ${amount.toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
export const percentageOf = (part: number, total: number) => total > 0 ? part / total * 100 : 0;
export const budgetUtilisation = (budget: Budget) => percentageOf(budget.spent, budget.limit);
export const budgetRemaining = (budget: Budget) => budget.limit - budget.spent;
export const budgetStatus = (budget: Budget): BudgetStatus => {
  const percent = budgetUtilisation(budget);
  if (percent > 100) return 'Exceeded';
  if (percent === 100) return 'At limit';
  if (percent >= budget.threshold) return 'Approaching limit';
  return 'Within limit';
};
export const goalSaved = (goal: SavingsGoal) => goal.contributions.reduce((sum, contribution) => sum + contribution.amount, 0);
export const goalProgress = (goal: SavingsGoal) => percentageOf(goalSaved(goal), goal.target);
export const goalRemaining = (goal: SavingsGoal) => Math.max(goal.target - goalSaved(goal), 0);
export const suggestedContribution = (goal: SavingsGoal, opportunities: number) => opportunities > 0 ? goalRemaining(goal) / opportunities : goalRemaining(goal);
// Business rules: docs/business-rules.md. The backend services will be the authority;
// these copies give quick form feedback only.
export const ALERT_THRESHOLD_OPTIONS = [50, 60, 70, 80, 90] as const;
export const DEFAULT_ALERT_THRESHOLD = 80;
export const DEFAULT_MIN_SAVINGS_PERCENT = 10;
export const validateAllocation = (needs: number, wants: number, savings: number, minSavings = DEFAULT_MIN_SAVINGS_PERCENT): string | null => {
  if (![needs, wants, savings].every(Number.isInteger)) return 'Use whole-number percentages.';
  if (needs + wants + savings !== 100) return `Allocation must total 100%. Current total: ${needs + wants + savings}%.`;
  if (needs <= 0) return 'Needs must be more than 0%.';
  if (wants < 0) return 'Wants cannot be negative.';
  if (savings < minSavings) return `Savings must be at least ${minSavings}%.`;
  return null;
};
export const allocationPreview =(income: number, groups: number[]) => ({total: groups.reduce((sum, value) => sum + value, 0), amounts: groups.map(value => income * value / 100)});
export const confirmedWalletFlow = (transactions: WalletTransaction[]) => {
  const confirmed = transactions.filter(transaction => transaction.status === 'Confirmed');
  const inflow = confirmed.filter(transaction => transaction.direction === 'inflow').reduce((sum, transaction) => sum + transaction.amount, 0);
  const outflow = confirmed.filter(transaction => transaction.direction === 'outflow').reduce((sum, transaction) => sum + transaction.amount, 0);
  return {inflow, outflow, net: inflow - outflow};
};
export const confirmedExpenseByCategory = (transactions: WalletTransaction[]) => transactions
  .filter(transaction => transaction.status === 'Confirmed' && transaction.expenseEligible && transaction.category)
  .reduce<Record<string, number>>((totals, transaction) => ({
    ...totals,
    [transaction.category!]: (totals[transaction.category!] ?? 0) + transaction.amount,
  }), {});
