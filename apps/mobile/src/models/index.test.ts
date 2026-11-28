import {ALERT_THRESHOLD_OPTIONS, Budget, DEFAULT_ALERT_THRESHOLD, WalletTransaction, budgetStatus, confirmedExpenseByCategory, confirmedWalletFlow, validateAllocation} from './index';

const transactions: WalletTransaction[] = [
  {id: 'top-up', merchant: 'Wallet top up', type: 'Top up', date: '01/11/2026', amount: 1000, direction: 'inflow', status: 'Confirmed', expenseEligible: false},
  {id: 'received', merchant: 'Transfer', type: 'Transfer received', date: '02/11/2026', amount: 200, direction: 'inflow', status: 'Confirmed', expenseEligible: false},
  {id: 'food', merchant: 'Fresh Mart', type: 'QR payment', date: '03/11/2026', amount: 420, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Food'},
  {id: 'transport', merchant: 'Rapid Transit', type: 'QR payment', date: '04/11/2026', amount: 170, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Transport'},
  {id: 'shopping', merchant: 'City Essentials', type: 'QR payment', date: '05/11/2026', amount: 90, direction: 'outflow', status: 'Confirmed', expenseEligible: true, category: 'Shopping'},
  {id: 'sent', merchant: 'Personal transfer', type: 'Transfer sent', date: '06/11/2026', amount: 120, direction: 'outflow', status: 'Confirmed', expenseEligible: false},
];

describe('financial demo calculations', () => {
  it('keeps wallet flow separate from expense-eligible totals', () => {
    expect(confirmedWalletFlow(transactions)).toEqual({inflow: 1200, outflow: 800, net: 400});
    expect(confirmedExpenseByCategory(transactions)).toEqual({Food: 420, Transport: 170, Shopping: 90});
  });

  it('treats exactly 100% as at limit and values above 100% as exceeded', () => {
    const budget: Budget = {id: 'food', category: 'Food', month: 'November 2026', limit: 500, originalLimit: 500, spent: 500, threshold: 80};
    expect(budgetStatus(budget)).toBe('At limit');
    expect(budgetStatus({...budget, spent: 501})).toBe('Exceeded');
  });
});

describe('business rule constants', () => {
  it('offers only 50/60/70/80/90% alert thresholds with 80% default', () => {
    expect(ALERT_THRESHOLD_OPTIONS).toEqual([50, 60, 70, 80, 90]);
    expect(DEFAULT_ALERT_THRESHOLD).toBe(80);
  });

  it('validates needs/wants/savings allocation', () => {
    expect(validateAllocation(50, 30, 20)).toBeNull();
    expect(validateAllocation(90, 0, 10)).toBeNull();
    expect(validateAllocation(50, 30, 10)).toMatch(/total 100%/);
    expect(validateAllocation(0, 80, 20)).toMatch(/Needs/);
    expect(validateAllocation(60, 35, 5)).toMatch(/at least 10%/);
    expect(validateAllocation(50.5, 29.5, 20)).toMatch(/whole-number/);
    expect(validateAllocation(60, 25, 15, 15)).toBeNull();
  });
});
