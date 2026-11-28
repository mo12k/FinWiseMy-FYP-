export type TransactionReadContract = {
  transactionId: string;
  userId: string;
  occurredAt: string;
  amount: string;
  transactionType: 'top_up' | 'transfer' | 'qr_payment';
  walletFlowDirection: 'inflow' | 'outflow';
  expenseEligible: boolean;
  categoryId?: string;
  status: 'pending' | 'confirmed' | 'reversed';
  correctionOrReversalReference?: string;
  updatedAt: string;
  version: number;
};

export type ApiStatus = {
  service: 'FinWiseMY API';
  status: 'ok';
  mode: 'integration-boundary';
  persistence: 'not-configured';
  financialSettlement: false;
};
