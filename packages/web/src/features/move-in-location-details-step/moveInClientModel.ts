export type ClientTypeOption = '' | 'Individual' | 'Corporate';

export interface MoveInClientDraft {
  clientType: ClientTypeOption;
  fullName: string;
  email: string;
  mobileNumber: string;
  landlineNumber: string;
  nationality: string;
  emiratesId: string;
  emiratesIdFileName: string;
}

export type MoveInFieldErrors = Partial<Record<keyof MoveInClientDraft, string>>;

export type EmailAvailabilityFn = (email: string) => Promise<boolean>;

export const NATIONALITY_OPTIONS = [
  'United Arab Emirates',
  'India',
  'United Kingdom',
  'Egypt',
  'Philippines',
  'Other',
] as const;

export const DEFAULT_TAKEN_EMAILS = ['ahmed.almansoori@adnocdistribution.ae'] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INITIAL_MOVE_IN_CLIENT_DRAFT: MoveInClientDraft = {
  clientType: '',
  fullName: '',
  email: '',
  mobileNumber: '',
  landlineNumber: '',
  nationality: '',
  emiratesId: '',
  emiratesIdFileName: '',
};

export async function defaultCheckEmailExists(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  return (DEFAULT_TAKEN_EMAILS as readonly string[]).includes(normalized);
}

export function isValidEmailFormat(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validateMoveInClientDraft(
  draft: MoveInClientDraft,
  emailTaken: boolean,
): MoveInFieldErrors {
  const errors: MoveInFieldErrors = {};
  if (!draft.clientType) errors.clientType = 'Client type is required.';
  if (!draft.fullName.trim()) errors.fullName = 'Full Name is required.';
  if (!draft.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!isValidEmailFormat(draft.email)) {
    errors.email = 'Enter a valid email address.';
  } else if (emailTaken) {
    errors.email = 'Email is already taken';
  }
  if (!draft.mobileNumber.trim()) errors.mobileNumber = 'Mobile Number is required.';
  if (!draft.nationality.trim()) errors.nationality = 'Nationality is required.';
  if (!draft.emiratesId.trim()) errors.emiratesId = 'Emirates ID is required.';
  if (!draft.emiratesIdFileName.trim()) {
    errors.emiratesIdFileName = 'Emirates ID Copy upload is required.';
  }
  return errors;
}

export async function resolveMoveInValidation(
  draft: MoveInClientDraft,
  cachedTaken: boolean,
  onCheckEmailExists: EmailAvailabilityFn,
): Promise<{ taken: boolean; errors: MoveInFieldErrors }> {
  const taken = isValidEmailFormat(draft.email)
    ? await onCheckEmailExists(draft.email.trim())
    : cachedTaken;
  return { taken, errors: validateMoveInClientDraft(draft, taken) };
}

