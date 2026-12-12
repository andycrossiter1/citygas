import type { LinkedAccountPaymentContext } from '../payment-details-modal/paymentDetailsModel';

export interface QuickPayAccountLookup extends LinkedAccountPaymentContext {
  accountNumber: string;
  premiseId: string;
}

export type QuickPayAccountQueryFn = (query: string) => Promise<QuickPayAccountLookup | null>;

export const DEFAULT_QUICK_PAY_ACCOUNT: QuickPayAccountLookup = {
  gasAccountId: '1000789012',
  accountNumber: 'ACC-78901234-01',
  premiseId: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  premiseAddress: 'Sky Tower, Floor 12, Apt 1204, Al Reem Island, Sector E48, Abu Dhabi',
  finalBalance: 425.5,
};

export function maskGuestPremiseAddress(address: string): string {
  const parts = address.split(',').map((segment) => segment.trim());
  if (parts.length <= 2) return '***';
  return `*** ****, ${parts.slice(-2).join(', ')}`;
}

export function formatQuickPayAed(amount: number): string {
  return `AED ${Math.max(0, amount).toFixed(2)}`;
}

export async function defaultLookupQuickPayAccount(
  query: string,
): Promise<QuickPayAccountLookup | null> {
  const trimmed = query.trim();
  const validKeys = [
    DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId,
    DEFAULT_QUICK_PAY_ACCOUNT.accountNumber,
    DEFAULT_QUICK_PAY_ACCOUNT.premiseId,
  ];
  return validKeys.includes(trimmed) ? { ...DEFAULT_QUICK_PAY_ACCOUNT } : null;
}
