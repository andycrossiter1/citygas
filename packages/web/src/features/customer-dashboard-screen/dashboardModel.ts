export interface DashboardCustomer {
  id: string;
  full_name: string;
  emirates_id_number: string;
  email: string;
  landline_number: string | null;
  mobile_number: string;
}

export interface DashboardPremiseAccount {
  id: string;
  gas_account_id: string;
  premise_id: string;
  premise_address: string;
  meter_serial_number: string;
  connection_date: string;
  is_energized: boolean;
  is_tawtheeq_verified: boolean;
  is_disconnected?: boolean;
  final_balance: number;
  opening_reading_m3: number;
  closing_reading_m3: number;
  tariff_rate_aed: number;
  billing_period_label: string;
}

export type DashboardModalKind =
  | 'STATEMENT_PDF_PREVIEW_MODAL'
  | 'PAYMENT_DETAILS_MODAL'
  | 'FIELD_ENGINEER_APPOINTMENT_SCHEDULING_MODAL'
  | 'PORTFOLIO_ACCOUNT_LINKING_MODAL';

export interface TaxInvoicePreview {
  trn: string;
  billingPeriod: string;
  openingM3: number;
  closingM3: number;
  netConsumptionM3: number;
  tariffRateAed: number;
  subtotalAed: number;
  vatRatePct: number;
  vatAmountAed: number;
  totalDueAed: number;
}

export const DEFAULT_DASHBOARD_CUSTOMER: DashboardCustomer = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  full_name: 'Ahmed Sultan Al-Mansoori',
  emirates_id_number: '784-1985-1234567-1',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  landline_number: '+97126123456',
  mobile_number: '+971501234567',
};

export const DEFAULT_DASHBOARD_ACCOUNTS: readonly DashboardPremiseAccount[] = [
  {
    id: 'a444d4e5-4001-4401-be01-dd4000000001',
    gas_account_id: '1000789012',
    premise_id: '7b0a8812-a1f4-42b5-829d-48a581309f01',
    premise_address: 'Sky Tower, Floor 12, Apt 1204, Al Reem Island, Sector E48, Abu Dhabi',
    meter_serial_number: 'CG-MTR-8823101',
    connection_date: '2024-01-01',
    is_energized: true,
    is_tawtheeq_verified: true,
    final_balance: 147,
    opening_reading_m3: 1050.5,
    closing_reading_m3: 1120.5,
    tariff_rate_aed: 2,
    billing_period_label: '2024-01-01 - 2024-01-31',
  },
  {
    id: 'a444d4e5-4001-4401-be01-dd4000000002',
    gas_account_id: '1000789013',
    premise_id: '9d2c0034-c3b6-44d7-a4bf-60c703521b03',
    premise_address: 'Waters Edge Block 6, Floor 5, Apt 508, Yas Island, Abu Dhabi',
    meter_serial_number: 'CG-MTR-8823103',
    connection_date: '2024-02-01',
    is_energized: false,
    is_tawtheeq_verified: false,
    final_balance: 0,
    opening_reading_m3: 0,
    closing_reading_m3: 0,
    tariff_rate_aed: 2,
    billing_period_label: '2024-02-01 - 2024-02-29',
  },
];

export function formatAedBalance(amount: number): string {
  return `${Number(amount || 0).toFixed(2)} AED`;
}

export function resolvePremiseStatus(
  account: DashboardPremiseAccount,
): 'Active' | 'Pending Verification' | 'Disconnected' {
  if (account.is_disconnected) return 'Disconnected';
  if (account.is_energized && account.is_tawtheeq_verified) return 'Active';
  return 'Pending Verification';
}

export function buildTaxInvoicePreview(account: DashboardPremiseAccount): TaxInvoicePreview {
  const netConsumptionM3 = Math.max(0, account.closing_reading_m3 - account.opening_reading_m3);
  const subtotalAed = Math.round(netConsumptionM3 * account.tariff_rate_aed * 100) / 100;
  const vatAmountAed = Math.round(subtotalAed * 0.05 * 100) / 100;
  const totalDueAed = Math.round((subtotalAed + vatAmountAed) * 100) / 100;
  return {
    trn: '100049281700003',
    billingPeriod: account.billing_period_label,
    openingM3: account.opening_reading_m3,
    closingM3: account.closing_reading_m3,
    netConsumptionM3,
    tariffRateAed: account.tariff_rate_aed,
    subtotalAed,
    vatRatePct: 5,
    vatAmountAed,
    totalDueAed,
  };
}

export function createMerchantOrderId(gasAccountId: string): string {
  return `ORD-${gasAccountId}-${Date.now().toString(36).toUpperCase()}`;
}
