export interface PasswordRecoveryDraft {
  identifier: string;
  otp: string;
  newPassword: string;
  confirmNewPassword: string;
}

export type PasswordRecoveryErrors = Partial<Record<keyof PasswordRecoveryDraft, string>>;

export interface PasswordResetSubmission {
  identifier: string;
  otp: string;
  newPassword: string;
}

export const INITIAL_RECOVERY_DRAFT: PasswordRecoveryDraft = {
  identifier: '',
  otp: '',
  newPassword: '',
  confirmNewPassword: '',
};

export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function validateRecoveryIdentifier(identifier: string): string | undefined {
  const trimmed = identifier.trim();
  if (!trimmed) return 'Enter your registered Email Address or Gas Account ID.';
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const isGasAccountId = /^[A-Za-z0-9_-]{4,50}$/.test(trimmed);
  if (!isEmail && !isGasAccountId) {
    return 'Enter a valid Email Address, Username, or Gas Account ID.';
  }
  return undefined;
}

export function validatePasswordResetDraft(draft: PasswordRecoveryDraft): PasswordRecoveryErrors {
  const errors: PasswordRecoveryErrors = {};
  const idError = validateRecoveryIdentifier(draft.identifier);
  if (idError) errors.identifier = idError;

  if (!/^\d{6}$/.test(draft.otp.trim())) {
    errors.otp = 'Enter the 6-digit One-Time Password (OTP).';
  }
  if (!draft.newPassword) {
    errors.newPassword = 'New Password is required.';
  } else if (!isStrongPassword(draft.newPassword)) {
    errors.newPassword =
      'Password must be at least 8 characters with uppercase, numeric digit, and special character.';
  }
  if (!draft.confirmNewPassword) {
    errors.confirmNewPassword = 'Confirm New Password is required.';
  } else if (draft.confirmNewPassword !== draft.newPassword) {
    errors.confirmNewPassword = 'Confirm New Password must match New Password.';
  }
  return errors;
}
