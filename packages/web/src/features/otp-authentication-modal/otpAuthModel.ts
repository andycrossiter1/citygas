export const SMS_GATEWAY_ENDPOINT = 'https://api.adnoc.ae/smsgateway/';
export const SMTP_RELAY_ENDPOINT = 'appsrelay.adnoc.ae:25';
export const DEFAULT_OTP_EMAIL = 'nawaff.shamsan@adnoc.ae';
export const DEFAULT_OTP_MOBILE = '971-56-879 4215';
export const DEFAULT_EXPECTED_EMAIL_OTP = '482910';
export const DEFAULT_EXPECTED_MOBILE_OTP = '619403';

export interface OtpResendEvent {
  channel: 'email' | 'sms';
  target: string;
  endpoint: string;
  otpLength: 6;
}

export interface OtpFieldErrors {
  emailOtp?: string;
  mobileOtp?: string;
  general?: string;
}

export interface OtpValidationInput {
  emailOtp: string;
  mobileOtp: string;
  expectedEmailOtp: string;
  expectedMobileOtp: string;
  isExpired: boolean;
}

const SIX_DIGIT_REGEX = /^\d{6}$/;

export function isSixDigitOtp(code: string): boolean {
  return SIX_DIGIT_REGEX.test(code.trim());
}

function validateChannelCode(
  code: string,
  expected: string,
  channelLabel: 'email' | 'mobile',
): string | undefined {
  const trimmed = code.trim();
  if (!trimmed) return `Enter the 6-digit ${channelLabel} OTP code.`;
  if (!isSixDigitOtp(trimmed)) return `OTP must consist of exactly 6 numeric digits.`;
  if (trimmed !== expected) return `Incorrect ${channelLabel} OTP code.`;
  return undefined;
}

export function validateDualOtpSubmission(input: OtpValidationInput): OtpFieldErrors {
  if (input.isExpired) {
    return { general: 'OTP validity window has expired. Request a new code to continue.' };
  }
  const errors: OtpFieldErrors = {};
  const emailErr = validateChannelCode(input.emailOtp, input.expectedEmailOtp, 'email');
  const mobileErr = validateChannelCode(input.mobileOtp, input.expectedMobileOtp, 'mobile');
  if (emailErr) errors.emailOtp = emailErr;
  if (mobileErr) errors.mobileOtp = mobileErr;
  return errors;
}

export function buildResendEvent(
  channel: 'email' | 'sms',
  email: string,
  mobileNumber: string,
): OtpResendEvent {
  return channel === 'email'
    ? { channel: 'email', target: email, endpoint: SMTP_RELAY_ENDPOINT, otpLength: 6 }
    : { channel: 'sms', target: mobileNumber, endpoint: SMS_GATEWAY_ENDPOINT, otpLength: 6 };
}
