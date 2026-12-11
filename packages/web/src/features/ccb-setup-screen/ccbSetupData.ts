export type CcbHealthStatus = 'Working - OPERATING' | 'Degraded - TIMEOUT' | 'Offline';

export interface CcbEndpointRow {
  wsName: string;
  serviceLabel: string;
  host: string;
  soapUrl: string;
  authMode: 'mTLS' | 'EntraID-Bearer';
}

export interface CustomerProfileSummary {
  id: string;
  account_status: string;
  created_at: string;
  email: string;
  emirates_id_number: string;
  failed_login_attempts: number;
  full_name: string;
}

export const DEFAULT_CUSTOMER_SUMMARY: CustomerProfileSummary = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  account_status: 'live',
  created_at: '2024-01-01T00:00:00.000Z',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  emirates_id_number: '784-1985-1234567-1',
  failed_login_attempts: 0,
  full_name: 'Ahmed Sultan Al-Mansoori',
};

export const CANONICAL_CCB_ENDPOINTS: readonly CcbEndpointRow[] = [
  {
    wsName: 'CmCreatePerson',
    serviceLabel: 'Create Person',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmCreatePerson',
    authMode: 'mTLS',
  },
  {
    wsName: 'CmCreateAccount',
    serviceLabel: 'Create Account',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmCreateAccount',
    authMode: 'mTLS',
  },
  {
    wsName: 'CmCreateCase',
    serviceLabel: 'Create Case',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmCreateCase',
    authMode: 'EntraID-Bearer',
  },
  {
    wsName: 'CmGetAccountInfo',
    serviceLabel: 'Fetch Account Balance',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmGetAccountInfo',
    authMode: 'EntraID-Bearer',
  },
  {
    wsName: 'CmGetCases',
    serviceLabel: 'Update Case Status',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmGetCases',
    authMode: 'EntraID-Bearer',
  },
  {
    wsName: 'CmGetConnectionAndDepositAmt',
    serviceLabel: 'Connection & Deposit Quote',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmGetConnectionAndDepositAmt',
    authMode: 'mTLS',
  },
  {
    wsName: 'CmAddPayEvent',
    serviceLabel: 'Post Payment Event',
    host: 'ccbiappprd.adnoc.ae',
    soapUrl: 'https://ccbiappprd.adnoc.ae/apim/ccb/CmAddPayEvent',
    authMode: 'mTLS',
  },
];

const SYSTEM_ADMIN_ROLES = new Set(['admin', 'system_admin', 'internal_operations']);

export function isSystemAdminRole(role?: string | null): boolean {
  return SYSTEM_ADMIN_ROLES.has(String(role ?? '').trim().toLowerCase());
}

export function isDirectIpProhibited(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  } catch {
    return true;
  }
}

export function hasApimSecurityHeader(authMode: string): boolean {
  return authMode === 'mTLS' || authMode === 'EntraID-Bearer';
}
