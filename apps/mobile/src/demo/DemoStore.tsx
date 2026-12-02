import React, {createContext, PropsWithChildren, useContext, useState} from 'react';
import {Budget, Contribution, SavingsGoal, WalletTransaction} from '../models';

type BudgetInput = Omit<Budget, 'id' | 'originalLimit' | 'spent'> & {id?: string};
type GoalInput = Omit<SavingsGoal, 'id' | 'contributions'> & {id?: string};
type DemoStoreValue = {
  budgets: Budget[]; saveBudget: (input: BudgetInput) => {ok: boolean; id?: string; message?: string}; deleteBudget: (id: string) => void;
  goals: SavingsGoal[]; saveGoal: (input: GoalInput) => string;
  saveContribution: (goalId: string, contribution: Contribution) => void; deleteContribution: (goalId: string, contributionId: string) => void;
  unreadNotifications: number; markNotificationsRead: () => void;
  walletBalance: number; openingWalletBalance: number; transactions: WalletTransaction[];
};
const DemoStore = createContext<DemoStoreValue | undefined>(undefined);
const initialBudgets: Budget[] = [
  {id: 'food', category: 'Food', month: 'November 2026', limit: 500, originalLimit: 500, spent: 420, threshold: 80},
  {id: 'transport', category: 'Transport', month: 'November 2026', limit: 200, originalLimit: 200, spent: 170, threshold: 80},
  {id: 'shopping', category: 'Shopping', month: 'November 2026', limit: 180, originalLimit: 180, spent: 90, threshold: 80},
];
const initialGoals: SavingsGoal[] = [
  {id: 'emergency', name: 'Emergency Fund', target: 1200, targetDate: '31/03/2027', notes: 'Build a starter emergency buffer.', contributions: [
    {id: 'c1', amount: 150, date: '05/11/2026', note: 'Monthly contribution'}, {id: 'c2', amount: 150, date: '15/11/2026', note: 'Extra savings'},
  ]},
  {id: 'travel', name: 'Japan trip', target: 2400, targetDate: '30/09/2027', notes: 'Save for a week in Japan.', contributions: [{id: 'c3', amount: 600, date: '01/11/2026', note: 'Travel fund'}]},
];
const initialTransactions: WalletTransaction[] = [
  {id: 'tx-food-1', merchant: 'Fresh Mart', type: 'QR payment', date: '17/11/2026', amount: 45, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Food', receiptAttached: true},
  {id: 'tx-transfer-in', merchant: 'Aiman Rahman', type: 'Transfer received', date: '15/11/2026', amount: 200, direction: 'inflow', status: 'Confirmed', expenseEligible: false},
  {id: 'tx-transport', merchant: 'Rapid Transit', type: 'QR payment', date: '14/11/2026', amount: 170, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Transport'},
  {id: 'tx-food-2', merchant: 'Campus Cafe & Groceries', type: 'QR payment', date: '12/11/2026', amount: 375, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Food'},
  {id: 'tx-shopping', merchant: 'City Essentials', type: 'QR payment', date: '09/11/2026', amount: 90, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Shopping'},
  {id: 'tx-transfer-out', merchant: 'Nur Izzah', type: 'Transfer sent', date: '06/11/2026', amount: 120, direction: 'outflow', status: 'Confirmed', expenseEligible: false},
  {id: 'tx-topup', merchant: 'Wallet top up', type: 'Top up', date: '01/11/2026', amount: 1000, direction: 'inflow', status: 'Confirmed', expenseEligible: false},
];

export function DemoStoreProvider({children}: PropsWithChildren) {
  const [budgets, setBudgets] = useState(initialBudgets);
  const [goals, setGoals] = useState(initialGoals);
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const saveBudget: DemoStoreValue['saveBudget'] = input => {
    const duplicate = budgets.find(item => item.category === input.category && item.month === input.month && item.id !== input.id);
    if (duplicate) return {ok: false, id: duplicate.id, message: 'A budget already exists for this category and month.'};
    const existing = budgets.find(item => item.id === input.id);
    const id = input.id ?? `${input.category.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    const next: Budget = {id, category: input.category, month: input.month, limit: input.limit, threshold: input.threshold, spent: existing?.spent ?? 0, originalLimit: existing?.originalLimit ?? input.limit};
    setBudgets(current => existing ? current.map(item => item.id === id ? next : item) : [...current, next]);
    return {ok: true, id};
  };
  const saveGoal: DemoStoreValue['saveGoal'] = input => {
    const existing = goals.find(item => item.id === input.id); const id = input.id ?? `goal-${Date.now()}`;
    const next: SavingsGoal = {...input, id, contributions: existing?.contributions ?? []};
    setGoals(current => existing ? current.map(item => item.id === id ? next : item) : [...current, next]); return id;
  };
  const value: DemoStoreValue = {budgets, saveBudget,
    deleteBudget: (id: string) => setBudgets(current => current.filter(item => item.id !== id)), goals, saveGoal,
    saveContribution: (goalId: string, contribution: Contribution) => setGoals(current => current.map(goal => goal.id === goalId ? {...goal, contributions: goal.contributions.some(item => item.id === contribution.id) ? goal.contributions.map(item => item.id === contribution.id ? contribution : item) : [...goal.contributions, contribution]} : goal)),
    deleteContribution: (goalId: string, contributionId: string) => setGoals(current => current.map(goal => goal.id === goalId ? {...goal, contributions: goal.contributions.filter(item => item.id !== contributionId)} : goal)),
    unreadNotifications, markNotificationsRead: () => setUnreadNotifications(0),
    walletBalance: 850, openingWalletBalance: 450, transactions: initialTransactions,
  };
  return <DemoStore.Provider value={value}>{children}</DemoStore.Provider>;
}
export function useDemoStore() { const value = useContext(DemoStore); if (!value) throw new Error('useDemoStore must be used inside DemoStoreProvider'); return value; }
