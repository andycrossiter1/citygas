export interface RegistrationCustomerRecord {
  id: string;
  fullName: string;
  username: string;
  gasAccountId: string;
  accountStatus: 'Live' | 'Closed' | 'Pending' | 'Suspended';
  createdOn: string;
  changedOn: string;
  emiratesIdOrLicense: string;
  email: string;
  documentUri: string;
}

export interface RegistrationFilterState {
  customerName: string;
  username: string;
  accountId: string;
  accountStatus: 'All' | 'Live' | 'Closed' | 'Pending' | 'Suspended';
  startDate: string;
  endDate: string;
}

export interface StaffAuditLogEntry {
  operatorId: string;
  action: 'SEARCH' | 'VIEW_RECORD' | 'EXPORT_PDF' | 'EXPORT_XLSX';
  targetAccountId: string;
  timestamp: string;
}

export interface XlsxExportAuditPayload {
  table: 'back_office.operational_report_exports';
  report_type: 'customer_registration';
  export_format: 'xlsx';
  staffUserId: string;
  startDate: string;
  endDate: string;
  timestamp: string;
  records: RegistrationCustomerRecord[];
}

export const ALLOWED_BACKOFFICE_ROLES = [
  'ROLE_BACKOFFICE_OPERATOR',
  'ROLE_CUSTOMER_SUPPORT',
  'internal_operations',
  'admin',
] as const;

export const ACCOUNT_STATUS_OPTIONS = ['All', 'Live', 'Closed', 'Pending', 'Suspended'] as const;

export const BACK_OFFICE_NAV_LINKS = [
  { testId: 'nav-customer', label: 'Customer', href: '/admin/', targetScreen: 'PORTAL_CUSTOMERS_REGISTRATION_REPORT_SCREEN' },
  { testId: 'nav-payment', label: 'Payment', href: '/admin/payment-report', targetScreen: 'PORTAL_PAYMENT_REPORT_SCREEN' },
  { testId: 'nav-feedback', label: 'Feedback', href: '/admin/feedback-report', targetScreen: 'USER_FEEDBACK_REPORT' },
  { testId: 'nav-sms', label: 'SMS', href: '/admin/sms-report', targetScreen: 'CUSTOMER_SMS_REPORT_SCREEN' },
  { testId: 'nav-email', label: 'Email', href: '/admin/email-report', targetScreen: 'CUSTOMER_EMAIL_REPORT_SCREEN' },
  { testId: 'nav-portal-setup', label: 'Portal Setup', href: '/admin/portal-setup', targetScreen: 'PORTAL_SETUP_SCREEN' },
  { testId: 'nav-ccb-setup', label: 'CCB Setup', href: '/admin/ccb-setup', targetScreen: 'CCB_SETUP_SCREEN' },
] as const;

export const DEFAULT_KPI_METRICS = [
  { label: 'Total Number of Customers Registered All', value: '44,833' },
  { label: 'Today', value: '10' },
  { label: '3 Days', value: '58' },
  { label: 'Month', value: '794' },
] as const;

export const INITIAL_FILTERS: RegistrationFilterState = {
  customerName: '',
  username: '',
  accountId: '',
  accountStatus: 'All',
  startDate: '',
  endDate: '',
};

export const DEFAULT_CUSTOMER_RECORDS: RegistrationCustomerRecord[] = [
  {
    id: 'a4d3f521-4f93-4702-86ec-35071f008801',
    fullName: 'Ahmed Sultan Al-Mansoori',
    username: 'ahmed_almansoori',
    gasAccountId: '1000789012',
    accountStatus: 'Live',
    createdOn: '2024-01-01',
    changedOn: '2024-01-15',
    emiratesIdOrLicense: '784-1985-1234567-1',
    email: 'ahmed.almansoori@adnocdistribution.ae',
    documentUri: 'https://blob.adnoc.ae/tawtheeq/contracts/sky-tower-apt1204-tawtheeq.pdf',
  },
  {
    id: 'b5e4a632-5a04-4813-97fd-46182a119902',
    fullName: 'Maryam Rashid Al-Nuaimi',
    username: 'maryam_alnuaimi',
    gasAccountId: '1000789099',
    accountStatus: 'Pending',
    createdOn: '2024-02-10',
    changedOn: '2024-02-12',
    emiratesIdOrLicense: '784-1991-7654321-3',
    email: 'maryam.alnuaimi@adnocdistribution.ae',
    documentUri: 'https://blob.adnoc.ae/tawtheeq/contracts/corniche-villa12-tawtheeq.pdf',
  },
];

export function hasBackOfficeAccess(role: string): boolean {
  return (ALLOWED_BACKOFFICE_ROLES as readonly string[]).includes(role);
}

export function filterCustomerRecords(
  records: readonly RegistrationCustomerRecord[],
  filters: RegistrationFilterState,
): RegistrationCustomerRecord[] {
  return records.filter((rec) => {
    if (filters.customerName && !rec.fullName.toLowerCase().includes(filters.customerName.toLowerCase())) return false;
    if (filters.username && !rec.username.toLowerCase().includes(filters.username.toLowerCase())) return false;
    if (filters.accountId && !rec.gasAccountId.includes(filters.accountId.trim())) return false;
    if (filters.accountStatus !== 'All' && rec.accountStatus !== filters.accountStatus) return false;
    if (filters.startDate && rec.createdOn < filters.startDate) return false;
    if (filters.endDate && rec.createdOn > filters.endDate) return false;
    return true;
  });
}

export function buildXlsxExportAudit(
  staffUserId: string,
  filters: RegistrationFilterState,
  records: RegistrationCustomerRecord[],
): XlsxExportAuditPayload {
  return {
    table: 'back_office.operational_report_exports',
    report_type: 'customer_registration',
    export_format: 'xlsx',
    staffUserId,
    startDate: filters.startDate,
    endDate: filters.endDate,
    timestamp: new Date().toISOString(),
    records,
  };
}
