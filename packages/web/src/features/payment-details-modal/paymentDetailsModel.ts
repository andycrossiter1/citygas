export interface LinkedAccountPaymentContext {
  gasAccountId: string;
  premiseAddress: string;
  finalBalance: number;
}

export interface MagnatiSessionPayload {
  merchantOrderId: string;
  gasAccountId: string;
  amount: number;
  currency: 'AED';
  returnUrl: string;
  cancelUrl: string;
  webhookIpWhitelisted: true;
}

export interface PaymentGatewayResult {
  status: 'settled' | 'declined';
  reference?: string;
  webhookVerified?: boolean;
  storageQueue?: string;
  errorCode?: string;
  message?: string;
}

export interface PaymentSettlementRecord {
  reference: string;
  merchantOrderId: string;
  amountPaid: number;
  remainingBalance: number;
  storageQueue: string;
  settledAt: string;
}

export interface PaymentAuditFailure {
  merchantOrderId: string;
  gasAccountId: string;
  errorCode: string;
  message: string;
}

export const DEFAULT_PAYMENT_ACCOUNT: LinkedAccountPaymentContext = {
  gasAccountId: '1000789012',
  premiseAddress: 'Sky Tower, Apt 1204, Al Reem Island, Abu Dhabi',
  finalBalance: 425.5,
};

export const PAYMENT_STORAGE_QUEUE = 'citygas-payment-settlements';

export function formatAed(amount: number): string {
  return `AED ${Math.max(0, amount).toFixed(2)}`;
}

export function validatePaymentAmount(
  raw: string,
): { valid: boolean; amount: number; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, amount: 0, error: 'Payment amount is required.' };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { valid: false, amount: 0, error: 'Payment Amount must be strictly greater than AED 0.00.' };
  }
  if (parsed < 1) {
    return { valid: false, amount: 0, error: 'Minimum payment threshold is AED 1.00.' };
  }
  return { valid: true, amount: Math.round(parsed * 100) / 100 };
}

export function buildMagnatiSession(
  account: LinkedAccountPaymentContext,
  amount: number,
  sequence: number,
): MagnatiSessionPayload {
  return {
    merchantOrderId: `ORD-MAG-${account.gasAccountId.slice(-4)}-${sequence}`,
    gasAccountId: account.gasAccountId,
    amount,
    currency: 'AED',
    returnUrl: 'https://citygas.adnoc.ae/payments/callback',
    cancelUrl: 'https://citygas.adnoc.ae/payments/cancel',
    webhookIpWhitelisted: true,
  };
}

export async function defaultInitiateMagnatiPayment(
  session: MagnatiSessionPayload,
): Promise<PaymentGatewayResult> {
  return {
    status: 'settled',
    reference: `MAG-${session.merchantOrderId}`,
    webhookVerified: true,
    storageQueue: PAYMENT_STORAGE_QUEUE,
  };
}

export function buildAuditFailure(
  session: MagnatiSessionPayload,
  result: PaymentGatewayResult,
): PaymentAuditFailure {
  return {
    merchantOrderId: session.merchantOrderId,
    gasAccountId: session.gasAccountId,
    errorCode: result.errorCode ?? 'MAG_DECLINED',
    message: result.message ?? 'Payment gateway declined transaction.',
  };
}

export function buildSettlementRecord(
  session: MagnatiSessionPayload,
  result: PaymentGatewayResult,
  currentBalance: number,
): PaymentSettlementRecord {
  const remaining = Math.max(0, Math.round((currentBalance - session.amount) * 100) / 100);
  return {
    reference: result.reference ?? `MAG-${session.merchantOrderId}`,
    merchantOrderId: session.merchantOrderId,
    amountPaid: session.amount,
    remainingBalance: remaining,
    storageQueue: result.storageQueue ?? PAYMENT_STORAGE_QUEUE,
    settledAt: new Date().toISOString(),
  };
}

