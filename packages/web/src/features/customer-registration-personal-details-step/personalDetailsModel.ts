export type PersonalDetailsRole = 'owner' | 'landlord' | 'tenant';

export interface PersonalDetailsDraft {
  fullName: string;
  mobileNumber: string;
  email: string;
  registrationPassword: string;
  roles: PersonalDetailsRole[];
}

export interface ExistingAccountIndex {
  emails: readonly string[];
  mobileNumbers: readonly string[];
}

export const PERSONAL_ROLE_OPTIONS: ReadonlyArray<{
  value: PersonalDetailsRole;
  label: string;
}> = [
  { value: 'owner', label: 'Property Owner' },
  { value: 'landlord', label: 'Landlord' },
  { value: 'tenant', label: 'Tenant' },
];

export const DEFAULT_EXISTING_ACCOUNTS: ExistingAccountIndex = {
  emails: ['ahmed.almansoori@adnocdistribution.ae'],
  mobileNumbers: ['+971501234567'],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_PATTERN = /^\+?[0-9]{9,15}$/;

export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, '');
}

function validateRequiredFields(draft: PersonalDetailsDraft): string[] {
  const errors: string[] = [];
  if (!draft.fullName.trim()) errors.push('Full Legal Name is required.');
  if (!draft.mobileNumber.trim()) errors.push('Mobile Phone Number is required.');
  if (!draft.email.trim()) errors.push('Email Address is required.');
  if (!draft.registrationPassword.trim()) errors.push('Account Password is required.');
  return errors;
}

function validateFormatsAndUniqueness(
  draft: PersonalDetailsDraft,
  existing: ExistingAccountIndex,
): string[] {
  const errors: string[] = [];
  const email = draft.email.trim().toLowerCase();
  const mobile = normalizePhone(draft.mobileNumber.trim());

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.push('Enter a valid email address.');
  } else if (email && existing.emails.some((e) => e.toLowerCase() === email)) {
    errors.push('This email address is already registered to an active account.');
  }

  if (mobile && !MOBILE_PATTERN.test(mobile)) {
    errors.push('Enter a valid UAE or international mobile phone number.');
  } else if (mobile && existing.mobileNumbers.some((m) => normalizePhone(m) === mobile)) {
    errors.push('This mobile phone number is already registered to an active account.');
  }

  if (draft.registrationPassword.trim() && draft.registrationPassword.length < 8) {
    errors.push('Account Password must be at least 8 characters.');
  }
  return errors;
}

export function validatePersonalDetails(
  draft: PersonalDetailsDraft,
  existing: ExistingAccountIndex = DEFAULT_EXISTING_ACCOUNTS,
): string[] {
  return [...validateRequiredFields(draft), ...validateFormatsAndUniqueness(draft, existing)];
}
