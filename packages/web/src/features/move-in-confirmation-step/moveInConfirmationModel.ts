export type ConfirmationModalKind =
  | 'OTP_AUTHENTICATION_MODAL'
  | 'TENANCY_DOCUMENT_PREVIEW_MODAL'
  | 'MOVE_IN_EXIT_CONFIRMATION_MODAL';

export const CCB_WORKFLOW_STAGES = [
  'Created',
  'Under Verification',
  'Customer Notified',
  'Waiting for Payment',
  'Waiting for Service Activation/Disconnection',
  'Waiting for Bill Creation',
  'Completed',
] as const;

export type CcbWorkflowStage = (typeof CCB_WORKFLOW_STAGES)[number];

export interface MoveInConfirmationSummary {
  premiseId: string;
  clientType: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  landlineNumber: string;
  nationality: string;
  emiratesIdNumber: string;
  emiratesIdDocumentUri: string;
  emirate: string;
  area: string;
  sector: string;
  streetNameAndNumber: string;
  buildingNameAndNumber: string;
  floorNumber: string;
  flatOrVillaNumber: string;
  leaseContractDocumentUri: string;
  username: string;
  isTermsAccepted: boolean;
  securityDepositAed: number;
}

export interface CcbMoveInCasePayload {
  caseType: 'Move In';
  statusStage: CcbWorkflowStage;
  premiseId: string;
  customerFullName: string;
  customerEmail: string;
  customerMobile: string;
  initialPaymentStatus: 'Pending';
  securityDepositAed: number;
  documentUris: string[];
}

export interface OtpDispatchPayload {
  email: string;
  mobileNumber: string;
  otpLength: 6;
  channels: ['email', 'sms'];
}

export const DEFAULT_MOVE_IN_SUMMARY: MoveInConfirmationSummary = {
  premiseId: '7b0a8812-a1f4-42b5-829d-48a581309f01',
  clientType: 'Individual',
  fullName: 'Ahmed Sultan Al-Mansoori',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  mobileNumber: '+971501234567',
  landlineNumber: '+97126123456',
  nationality: 'United Arab Emirates',
  emiratesIdNumber: '784-1985-1234567-1',
  emiratesIdDocumentUri: 'https://blob.adnoc.ae/identity/emirates-id/ahmed-eid.pdf',
  emirate: 'Abu Dhabi',
  area: 'Al Reem Island',
  sector: 'Sector E48',
  streetNameAndNumber: 'Al Reem Street 4',
  buildingNameAndNumber: 'Sky Tower, Building 14',
  floorNumber: '12',
  flatOrVillaNumber: 'Apartment 1204',
  leaseContractDocumentUri: 'https://blob.adnoc.ae/tawtheeq/contracts/sky-tower-apt1204-tawtheeq.pdf',
  username: 'ahmed_almansoori',
  isTermsAccepted: true,
  securityDepositAed: 1000,
};

export function validateConfirmationSummary(summary: MoveInConfirmationSummary): string[] {
  const errors: string[] = [];
  if (!summary.clientType.trim() || !summary.fullName.trim()) {
    errors.push('Client details are incomplete.');
  }
  if (!summary.email.trim() || !summary.mobileNumber.trim() || !summary.emiratesIdNumber.trim()) {
    errors.push('Customer contact and Emirates ID details are required.');
  }
  if (!summary.emirate.trim() || !summary.area.trim() || !summary.buildingNameAndNumber.trim()) {
    errors.push('Premise location details are required.');
  }
  if (!summary.leaseContractDocumentUri.startsWith('https://blob.adnoc.ae/')) {
    errors.push('Lease contract document must be stored in Azure Blob Storage.');
  }
  if (!summary.username.trim() || !summary.isTermsAccepted) {
    errors.push('Account credentials and Terms & Conditions acceptance are required.');
  }
  return errors;
}

export function buildCcbMoveInCasePayload(summary: MoveInConfirmationSummary): CcbMoveInCasePayload {
  return {
    caseType: 'Move In',
    statusStage: 'Created',
    premiseId: summary.premiseId,
    customerFullName: summary.fullName,
    customerEmail: summary.email,
    customerMobile: summary.mobileNumber,
    initialPaymentStatus: 'Pending',
    securityDepositAed: summary.securityDepositAed,
    documentUris: [summary.emiratesIdDocumentUri, summary.leaseContractDocumentUri],
  };
}

export function buildOtpDispatchPayload(summary: MoveInConfirmationSummary): OtpDispatchPayload {
  return {
    email: summary.email,
    mobileNumber: summary.mobileNumber,
    otpLength: 6,
    channels: ['email', 'sms'],
  };
}

export function buildSummarySections(summary: MoveInConfirmationSummary) {
  return [
    {
      title: 'Step 1 — Client Details',
      changeTestId: 'change-section-client',
      stepCode: 'MOVE_IN_CLIENT_DETAILS_STEP',
      rows: [
        ['Client type', summary.clientType],
        ['Full Name', summary.fullName],
        ['Email', summary.email],
        ['Mobile Number', summary.mobileNumber],
        ['Landline Phone Number (Optional)', summary.landlineNumber],
        ['Nationality', summary.nationality],
        ['Emirates ID', summary.emiratesIdNumber],
        ['Emirates ID Copy', summary.emiratesIdDocumentUri],
      ] as ReadonlyArray<[string, string]>,
    },
    {
      title: 'Step 2 — Location & Premise Details',
      changeTestId: 'change-section-location',
      stepCode: 'MOVE_IN_LOCATION_DETAILS_STEP',
      rows: [
        ['Emirate', summary.emirate],
        ['Area', summary.area],
        ['Sector', summary.sector],
        ['Street', summary.streetNameAndNumber],
        ['Building', summary.buildingNameAndNumber],
        ['Floor / Unit', `${summary.floorNumber} / ${summary.flatOrVillaNumber}`],
        ['Lease Contract', summary.leaseContractDocumentUri],
      ] as ReadonlyArray<[string, string]>,
    },
    {
      title: 'Step 3 — Portal Account',
      changeTestId: 'change-section-account',
      stepCode: 'MOVE_IN_CREATE_USER_STEP',
      rows: [
        ['Username', summary.username],
        ['Terms & Conditions', summary.isTermsAccepted ? 'Accepted' : 'Pending'],
      ] as ReadonlyArray<[string, string]>,
    },
  ];
}

