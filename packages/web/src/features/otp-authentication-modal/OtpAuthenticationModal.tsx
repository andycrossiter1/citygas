import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  DEFAULT_EXPECTED_EMAIL_OTP,
  DEFAULT_EXPECTED_MOBILE_OTP,
  DEFAULT_OTP_EMAIL,
  DEFAULT_OTP_MOBILE,
  SMS_GATEWAY_ENDPOINT,
  SMTP_RELAY_ENDPOINT,
  buildResendEvent,
  validateDualOtpSubmission,
  type OtpFieldErrors,
  type OtpResendEvent,
} from './otpAuthModel';

export interface OtpAuthenticationModalProps {
  open: boolean;
  email?: string;
  mobileNumber?: string;
  sourceScreen?: string;
  expectedEmailOtp?: string;
  expectedMobileOtp?: string;
  isExpired?: boolean;
  onResendOtp?: (event: OtpResendEvent) => void;
  onAuthenticate?: (codes: { emailOtp: string; mobileOtp: string }) => void;
  onNavigate?: (targetScreen: string) => void;
  onClose?: (targetScreen: string) => void;
}

function OtpChannelMetadata({ sourceScreen }: { sourceScreen: string }) {
  return (
    <Stack spacing={0.5} data-testid="otp-channel-meta">
      <Typography variant="caption" color="text.secondary">
        Triggered by {sourceScreen} · Active validity window enforced (6 numeric digits).
      </Typography>
      <Typography variant="caption" color="text.secondary">
        SMS Gateway: {SMS_GATEWAY_ENDPOINT} (Azure APIM) · SMTP Relay: {SMTP_RELAY_ENDPOINT}
      </Typography>
    </Stack>
  );
}

function OtpInputsForm({
  email,
  mobileNumber,
  emailOtp,
  mobileOtp,
  errors,
  sourceScreen,
  onEmailOtpChange,
  onMobileOtpChange,
  onResend,
}: {
  email: string;
  mobileNumber: string;
  emailOtp: string;
  mobileOtp: string;
  errors: OtpFieldErrors;
  sourceScreen: string;
  onEmailOtpChange: (value: string) => void;
  onMobileOtpChange: (value: string) => void;
  onResend: (channel: 'email' | 'sms') => void;
}) {
  return (
    <Stack spacing={2} sx={{ mt: 1 }} data-testid="main_form_1">
      <OtpChannelMetadata sourceScreen={sourceScreen} />
      {errors.general && <Alert severity="error">{errors.general}</Alert>}
      <TextField
        size="small"
        required
        label="Enter OTP sent to Email"
        value={emailOtp}
        error={Boolean(errors.emailOtp)}
        helperText={errors.emailOtp}
        onChange={(e) => onEmailOtpChange(e.target.value)}
        inputProps={{ 'data-testid': 'email_otp_input' }}
      />
      <Button size="small" data-testid="resend_email_otp_link" onClick={() => onResend('email')}>
        Send again to {email}
      </Button>
      <TextField
        size="small"
        required
        label="Enter OTP sent to Mobile"
        value={mobileOtp}
        error={Boolean(errors.mobileOtp)}
        helperText={errors.mobileOtp}
        onChange={(e) => onMobileOtpChange(e.target.value)}
        inputProps={{ 'data-testid': 'mobile_otp_input' }}
      />
      <Button size="small" data-testid="resend_mobile_otp_link" onClick={() => onResend('sms')}>
        Send again to: {mobileNumber}
      </Button>
    </Stack>
  );
}

function useOtpAuthState(props: {
  email: string;
  mobileNumber: string;
  expectedEmailOtp: string;
  expectedMobileOtp: string;
  isExpired: boolean;
  onResendOtp?: (event: OtpResendEvent) => void;
  onAuthenticate?: (codes: { emailOtp: string; mobileOtp: string }) => void;
  onNavigate: (targetScreen: string) => void;
}) {
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [errors, setErrors] = useState<OtpFieldErrors>({});
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  function handleResend(channel: 'email' | 'sms') {
    const event = buildResendEvent(channel, props.email, props.mobileNumber);
    setResendNotice(`Dispatched new 6-digit OTP via ${event.endpoint} to ${event.target}.`);
    props.onResendOtp?.(event);
  }

  function handleAuthenticate() {
    const nextErrors = validateDualOtpSubmission({
      emailOtp,
      mobileOtp,
      expectedEmailOtp: props.expectedEmailOtp,
      expectedMobileOtp: props.expectedMobileOtp,
      isExpired: props.isExpired,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    props.onAuthenticate?.({ emailOtp: emailOtp.trim(), mobileOtp: mobileOtp.trim() });
    props.onNavigate('MOVE_IN_CONFIRMATION_STEP');
  }

  return { emailOtp, setEmailOtp, mobileOtp, setMobileOtp, errors, resendNotice, handleResend, handleAuthenticate };
}

export function OtpAuthenticationModal({
  open,
  email = DEFAULT_OTP_EMAIL,
  mobileNumber = DEFAULT_OTP_MOBILE,
  sourceScreen = 'MOVE_IN_CONFIRMATION_STEP',
  expectedEmailOtp = DEFAULT_EXPECTED_EMAIL_OTP,
  expectedMobileOtp = DEFAULT_EXPECTED_MOBILE_OTP,
  isExpired = false,
  onResendOtp,
  onAuthenticate,
  onNavigate = () => undefined,
  onClose = () => undefined,
}: OtpAuthenticationModalProps) {
  const state = useOtpAuthState({
    email,
    mobileNumber,
    expectedEmailOtp,
    expectedMobileOtp,
    isExpired,
    onResendOtp,
    onAuthenticate,
    onNavigate,
  });

  return (
    <Dialog open={open} onClose={() => onClose('MOVE_IN_CONFIRMATION_STEP')} fullWidth maxWidth="sm" transitionDuration={0}>
      <DialogTitle>Authentication</DialogTitle>
      <DialogContent>
        {state.resendNotice && <Alert severity="info" sx={{ mb: 1 }}>{state.resendNotice}</Alert>}
        <OtpInputsForm
          email={email}
          mobileNumber={mobileNumber}
          emailOtp={state.emailOtp}
          mobileOtp={state.mobileOtp}
          errors={state.errors}
          sourceScreen={sourceScreen}
          onEmailOtpChange={state.setEmailOtp}
          onMobileOtpChange={state.setMobileOtp}
          onResend={state.handleResend}
        />
      </DialogContent>
      <DialogActions data-testid="footer_action_bar_1">
        <Button data-testid="close_modal_button" onClick={() => onClose('MOVE_IN_CONFIRMATION_STEP')}>Close Modal</Button>
        <Button variant="outlined" data-testid="go_back_button" onClick={() => onClose('MOVE_IN_CONFIRMATION_STEP')}>Go back</Button>
        <Button variant="contained" data-testid="authenticate_button" onClick={state.handleAuthenticate}>Authenticate</Button>
      </DialogActions>
    </Dialog>
  );
}
