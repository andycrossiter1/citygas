export interface PortalConfigParameter {
  configId: string;
  configType: string;
  configValue: string;
  modifiedBy: string;
  modifiedOn: string;
  merchantId: string;
  sharedSecretMasked: string;
  soapUrl: string;
}

export interface PortalOperatorProfile {
  accountStatus: string;
  createdAt: string;
  email: string;
  emiratesIdNumber: string;
  failedLoginAttempts: number;
  fullName: string;
}

export type PortalSetupAccessLevel = 'admin' | 'readonly' | 'denied';

export const DEFAULT_OPERATOR_PROFILE: PortalOperatorProfile = {
  accountStatus: 'live',
  createdAt: '2024-01-01T00:00:00.000Z',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  emiratesIdNumber: '784-1985-1234567-1',
  failedLoginAttempts: 0,
  fullName: 'Ahmed Sultan Al-Mansoori',
};

export const DEFAULT_PORTAL_CONFIGS: PortalConfigParameter[] = [
  {
    configId: 'CFG-PAY-MIN',
    configType: 'PaymentLimitations:MinPayment',
    configValue: '0.01 AED',
    modifiedBy: 'sysadmin@adnoc.ae',
    modifiedOn: '2026-01-10T08:00:00Z',
    merchantId: 'ADNOC_MAGNATI_001',
    sharedSecretMasked: '••••••••••••',
    soapUrl: 'https://ccb.adnoc.ae/services/PaymentService',
  },
  {
    configId: 'CFG-PAY-MAX',
    configType: 'PaymentLimitations:MaxPayment',
    configValue: '25000 AED',
    modifiedBy: 'sysadmin@adnoc.ae',
    modifiedOn: '2026-01-10T08:00:00Z',
    merchantId: 'ADNOC_MAGNATI_001',
    sharedSecretMasked: '••••••••••••',
    soapUrl: 'https://ccb.adnoc.ae/services/PaymentService',
  },
  {
    configId: 'CFG-TARIFF-STD',
    configType: 'Tariff:StandardGasConsumption',
    configValue: '1.62 AED / m³',
    modifiedBy: 'sysadmin@adnoc.ae',
    modifiedOn: '2026-01-10T08:00:00Z',
    merchantId: 'ADNOC_MAGNATI_001',
    sharedSecretMasked: '••••••••••••',
    soapUrl: 'https://ccb.adnoc.ae/services/TariffService',
  },
  {
    configId: 'CFG-FEE-MAINT',
    configType: 'Fee:FixedMonthlyMaintenance',
    configValue: '15.00 AED',
    modifiedBy: 'sysadmin@adnoc.ae',
    modifiedOn: '2026-01-10T08:00:00Z',
    merchantId: 'ADNOC_MAGNATI_001',
    sharedSecretMasked: '••••••••••••',
    soapUrl: 'https://ccb.adnoc.ae/services/BillingService',
  },
];

export function resolvePortalSetupAccess(role: string): PortalSetupAccessLevel {
  if (role === 'SystemAdministrator' || role === 'admin') return 'admin';
  if (
    role === 'BackOfficeSupportAgent' ||
    role === 'BackOfficeBillingSupervisor' ||
    role === 'internal_operations'
  ) {
    return 'readonly';
  }
  return 'denied';
}
