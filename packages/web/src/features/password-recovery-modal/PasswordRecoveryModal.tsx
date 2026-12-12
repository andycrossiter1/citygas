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
  INITIAL_RECOVERY_DRAFT,
  validatePasswordResetDraft,
  validateRecoveryIdentifier,
  type PasswordRecoveryDraft,
  type PasswordRecoveryErrors,
  type PasswordResetSubmission,
} from './passwordRecoveryModel';

export interface PasswordRecoveryModalProps {
  open: boolean;
  onRequestOtp?: (identifier: string) => void;
  onResetPassword?: (submission: PasswordResetSubmission) => void;
  onNavigate?: (targetScreen: string) => void;
  onClose?: (targetScreen: string) => void;
}

function RecoveryFormFields({
  draft,
  errors,
  onChange,
}: {
  draft: PasswordRecoveryDraft;
  errors: PasswordRecoveryErrors;
  onChange: <K extends keyof PasswordRecoveryDraft>(field: K, value: string) => void;
}) {
  return (
    <Stack spacing={2} sx={{ mt: 1 }} data-testid="main_form_1">
      <Typography variant="subtitle2" color="text.secondary">Reset Password</Typography>
      <TextField size="small" required label="Username or Email" value={draft.identifier} error={Boolean(errors.identifier)} helperText={errors.identifier} onChange={(e) => onChange('identifier', e.target.value)} inputProps={{ 'data-testid': 'username_recovery_input' }} />
      <TextField size="small" required label="One-Time Password (OTP)" value={draft.otp} error={Boolean(errors.otp)} helperText={errors.otp} onChange={(e) => onChange('otp', e.target.value)} inputProps={{ 'data-testid': 'otp_verification_input' }} />
      <TextField size="small" required type="password" label="New Password" value={draft.newPassword} error={Boolean(errors.newPassword)} helperText={errors.newPassword} onChange={(e) => onChange('newPassword', e.target.value)} inputProps={{ 'data-testid': 'new_password_input' }} />
      <TextField size="small" required type="password" label="Confirm New Password" value={draft.confirmNewPassword} error={Boolean(errors.confirmNewPassword)} helperText={errors.confirmNewPassword} onChange={(e) => onChange('confirmNewPassword', e.target.value)} inputProps={{ 'data-testid': 'confirm_new_password_input' }} />
    </Stack>
  );
}

function usePasswordRecoveryState(props: {
  onRequestOtp?: (identifier: string) => void;
  onResetPassword?: (submission: PasswordResetSubmission) => void;
  onNavigate: (targetScreen: string) => void;
}) {
  const [draft, setDraft] = useState<PasswordRecoveryDraft>(INITIAL_RECOVERY_DRAFT);
  const [errors, setErrors] = useState<PasswordRecoveryErrors>({});
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);

  function updateField<K extends keyof PasswordRecoveryDraft>(field: K, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSendOtp() {
    const idError = validateRecoveryIdentifier(draft.identifier);
    if (idError) {
      setErrors((prev) => ({ ...prev, identifier: idError }));
      return;
    }
    const target = draft.identifier.trim();
    setOtpSentTo(target);
    props.onRequestOtp?.(target);
    props.onNavigate('PASSWORD_RECOVERY_MODAL');
  }

  function handleReset() {
    const nextErrors = validatePasswordResetDraft(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    props.onResetPassword?.({
      identifier: draft.identifier.trim(),
      otp: draft.otp.trim(),
      newPassword: draft.newPassword,
    });
    props.onNavigate('SIGN_IN_MODAL');
  }

  return { draft, errors, otpSentTo, updateField, handleSendOtp, handleReset };
}

export function PasswordRecoveryModal({
  open,
  onRequestOtp,
  onResetPassword,
  onNavigate = () => undefined,
  onClose = () => undefined,
}: PasswordRecoveryModalProps) {
  const state = usePasswordRecoveryState({ onRequestOtp, onResetPassword, onNavigate });

  return (
    <Dialog open={open} onClose={() => onClose('SIGN_IN_MODAL')} fullWidth maxWidth="sm" transitionDuration={0}>
      <DialogTitle>Password Recovery</DialogTitle>
      <DialogContent>
        {state.otpSentTo && (
          <Alert severity="info" data-testid="otp-sent-banner" sx={{ mb: 1 }}>
            One-Time Password dispatched for {state.otpSentTo}.
          </Alert>
        )}
        <RecoveryFormFields draft={state.draft} errors={state.errors} onChange={state.updateField} />
      </DialogContent>
      <DialogActions data-testid="footer_action_bar_1">
        <Button data-testid="cancel_recovery_button" onClick={() => onClose('SIGN_IN_MODAL')}>Cancel</Button>
        <Button variant="outlined" data-testid="request_otp_button" onClick={state.handleSendOtp}>Send OTP</Button>
        <Button variant="contained" data-testid="reset_password_button" onClick={state.handleReset}>Reset Password</Button>
      </DialogActions>
    </Dialog>
  );
}
