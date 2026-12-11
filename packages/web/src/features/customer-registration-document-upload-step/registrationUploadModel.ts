export type CustomerRoleChoice = 'owner' | 'landlord' | 'tenant';
export type IdentityDocumentKind = 'emirates_id' | 'residency_visa';

export interface RegistrationCustomerContext {
  id: string;
  fullName: string;
  emiratesIdNumber: string;
  email: string;
}

export interface StoredIdentityDocumentRef {
  documentId: string;
  customerProfileId: string;
  kind: IdentityDocumentKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storageRef: string;
  uploadedAt: string;
}

export interface RegistrationUploadSubmission {
  customerProfileId: string;
  roles: CustomerRoleChoice[];
  documents: StoredIdentityDocumentRef[];
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'] as const;

export const CUSTOMER_ROLE_OPTIONS: ReadonlyArray<{
  value: CustomerRoleChoice;
  label: string;
  helper: string;
}> = [
  { value: 'owner', label: 'Property Owner', helper: 'Owns the residential or commercial premise' },
  { value: 'landlord', label: 'Landlord', helper: 'Lets out one or more connected properties' },
  { value: 'tenant', label: 'Tenant', helper: 'Occupies a leased property under Tawtheeq' },
];

export const DEFAULT_REGISTRATION_CUSTOMER: RegistrationCustomerContext = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  fullName: 'Ahmed Sultan Al-Mansoori',
  emiratesIdNumber: '784-1985-1234567-1',
  email: 'ahmed.almansoori@adnocdistribution.ae',
};

export function validateIdentityFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
): { valid: boolean; error?: string } {
  const allowed = (ALLOWED_MIME_TYPES as readonly string[]).includes(file.type);
  if (!allowed) {
    return {
      valid: false,
      error: `Unsupported format for ${file.name}. Allowed formats: PDF, JPEG, or PNG.`,
    };
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `${file.name} exceeds the 10MB maximum upload size limit.`,
    };
  }
  return { valid: true };
}

export function createStoredDocumentRef(
  customerProfileId: string,
  kind: IdentityDocumentKind,
  file: Pick<File, 'name' | 'type' | 'size'>,
): StoredIdentityDocumentRef {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const documentId = `doc-${kind}-${safeName}`;
  return {
    documentId,
    customerProfileId,
    kind,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    storageRef: `gs://adnoc-citygas-identity-docs/${customerProfileId}/${kind}/${safeName}`,
    uploadedAt: new Date().toISOString(),
  };
}

export function validateRegistrationStep(
  roles: readonly CustomerRoleChoice[],
  documents: readonly StoredIdentityDocumentRef[],
): string[] {
  const errors: string[] = [];
  if (roles.length === 0) {
    errors.push('Select at least one Role Classification (Property Owner, Landlord, or Tenant).');
  }
  const hasMandatoryDoc = documents.some(
    (doc) => doc.kind === 'emirates_id' || doc.kind === 'residency_visa',
  );
  if (!hasMandatoryDoc) {
    errors.push('Upload at least one mandatory identity document: Emirates ID or UAE Residency Visa.');
  }
  return errors;
}
