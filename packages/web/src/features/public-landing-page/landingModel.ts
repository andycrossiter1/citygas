export type LandingModalKind = 'SIGN_UP_CHOICE_MODAL' | 'SIGN_IN_MODAL' | 'QUICK_PAY_MODAL';

export interface GuestAccountLookupResult {
  gasAccountId: string;
  accountNumber: string;
  premiseId: string;
  premiseAddress: string;
  outstandingBalance: number;
}

export interface PaymentSettlementRecord {
  reference: string;
  gasAccountId: string;
  amountPaid: number;
  remainingBalance: number;
  settledAt: string;
}

export interface AuthenticatedSessionProfile {
  userId: string;
  fullName: string;
  emiratesId: string;
  email: string;
  mobileNumber: string;
}

export type QuickPayLookupFn = (query: string) => Promise<GuestAccountLookupResult | null>;

export const DEFAULT_GUEST_ACCOUNT: GuestAccountLookupResult = {
  gasAccountId: '1000789012',
  accountNumber: 'ACC-78901234-01',
  premiseId: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  premiseAddress: 'Sky Tower, Floor 12, Apt 1204, Al Reem Island, Sector E48, Abu Dhabi',
  outstandingBalance: 425.5,
};

export const DEFAULT_AUTHENTICATED_SESSION: AuthenticatedSessionProfile = {
  userId: 'a4d3f521-4f93-4702-86ec-35071f008801',
  fullName: 'Ahmed Sultan Al-Mansoori',
  emiratesId: '784-1985-1234567-1',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  mobileNumber: '+971501234567',
};

export const LANDING_CHOICE_CARDS = [
  {
    controlKey: 'sign_up_card_button',
    label: 'Sign up',
    subtitle: 'New customer? Request Gas / LPG Connection',
    kind: 'modal' as const,
    target: 'SIGN_UP_CHOICE_MODAL' as const,
  },
  {
    controlKey: 'activate_account_card_button',
    label: 'Activate account',
    subtitle: 'Existing Customer? Gas Account ID required',
    kind: 'navigate' as const,
    target: 'CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP' as const,
  },
  {
    controlKey: 'log_in_card_button',
    label: 'Log in',
    subtitle: 'Registered User? Online Account Activities',
    kind: 'modal' as const,
    target: 'SIGN_IN_MODAL' as const,
  },
  {
    controlKey: 'quick_pay_card_button',
    label: 'Quick pay',
    subtitle: 'Quick payment / No registration required',
    kind: 'modal' as const,
    target: 'QUICK_PAY_MODAL' as const,
  },
] as const;

export function formatAed(amount: number): string {
  return `AED ${Math.max(0, amount).toFixed(2)}`;
}

export function maskPremiseAddress(address: string): string {
  const parts = address.split(',').map((part) => part.trim());
  if (parts.length <= 2) return '***';
  const tail = parts.slice(-2).join(', ');
  return `*** ****, ${tail}`;
}

export function validatePaymentAmount(
  rawAmount: string,
): { valid: boolean; amount: number; error?: string } {
  const parsed = Number(rawAmount);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { valid: false, amount: 0, error: 'Payment Amount must be strictly greater than AED 0.00.' };
  }
  return { valid: true, amount: Math.round(parsed * 100) / 100 };
}

export async function defaultLookupGuestAccount(
  query: string,
): Promise<GuestAccountLookupResult | null> {
  const trimmed = query.trim();
  const matches = [
    DEFAULT_GUEST_ACCOUNT.gasAccountId,
    DEFAULT_GUEST_ACCOUNT.accountNumber,
    DEFAULT_GUEST_ACCOUNT.premiseId,
  ];
  return matches.includes(trimmed) ? { ...DEFAULT_GUEST_ACCOUNT } : null;
}

export function resolveMoveInTargetStep(session: AuthenticatedSessionProfile | null): string {
  return session ? 'MOVE_IN_PREMISE_DETAILS_STEP' : 'MOVE_IN_CREATE_USER';
}
