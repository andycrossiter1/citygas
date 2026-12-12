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

export interface PortfolioAccountLinkingModalProps {
  open: boolean;
  onSendOtp?: (gasAccountId: string) => void;
  onLinkAccount?: (payload: { gasAccountId: string; otp: string }) => void;
  onNavigate?: (targetScreen: string) => void;
  onClose?: (targetScreen: string) => void;
}

interface LinkingFieldErrors {
  gasAccountId?: string;
  otp?: string;
}

function validateLinkingInputs(gasAccountId: string, otp: string): LinkingFieldErrors {
  const errors: LinkingFieldErrors = {};
  if (!/^[A-Za-z0-9-]{6,20}$/.test(gasAccountId.trim())) {
    errors.gasAccountId = 'Enter a valid Gas Account ID (6–20 characters).';
  }
  if (!/^\d{6}$/.test(otp.trim())) {
    errors.otp = 'Enter the 6-digit Mobile OTP.';
  }
  return errors;
}

function useAccountLinkingState(props: {
  onSendOtp?: (gasAccountId: string) => void;
  onLinkAccount?: (payload: { gasAccountId: string; otp: string }) => void;
  onNavigate: (targetScreen: string) => void;
}) {
  const [gasAccountId, setGasAccountId] = useState('');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState<LinkingFieldErrors>({});
  const [otpDispatchedFor, setOtpDispatchedFor] = useState<string | null>(null);
  const [linkedAccountId, setLinkedAccountId] = useState<string | null>(null);

  function handleSendOtp() {
    const trimmed = gasAccountId.trim();
    if (!/^[A-Za-z0-9-]{6,20}$/.test(trimmed)) {
      setErrors((prev) => ({ ...prev, gasAccountId: 'Enter a valid Gas Account ID before requesting OTP.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, gasAccountId: undefined }));
    setOtpDispatchedFor(trimmed);
    props.onSendOtp?.(trimmed);
    props.onNavigate('PORTFOLIO_ACCOUNT_LINKING_MODAL');
  }

  function handleLink() {
    const nextErrors = validateLinkingInputs(gasAccountId, otp);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const payload = { gasAccountId: gasAccountId.trim(), otp: otp.trim() };
    props.onLinkAccount?.(payload);
    setLinkedAccountId(payload.gasAccountId);
    props.onNavigate('PORTFOLIO_ACCOUNT_LINKING_MODAL');
  }

  return { gasAccountId, setGasAccountId, otp, setOtp, errors, otpDispatchedFor, linkedAccountId, handleSendOtp, handleLink };
}

export function PortfolioAccountLinkingModal({
  open,
  onSendOtp,
  onLinkAccount,
  onNavigate = () => undefined,
  onClose = () => undefined,
}: PortfolioAccountLinkingModalProps) {
  const state = useAccountLinkingState({ onSendOtp, onLinkAccount, onNavigate });

  return (
    <Dialog open={open} onClose={() => onClose('CUSTOMER_DASHBOARD_SCREEN')} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>Link Gas Account</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }} data-testid="main_form_1">
          <Typography variant="body2" color="text.secondary">
            Verify ownership via Mobile OTP to link an existing Gas Account ID to your portfolio.
          </Typography>
          {state.otpDispatchedFor && (
            <Alert severity="info" data-testid="linking-otp-dispatched">
              6-digit Mobile OTP sent for Gas Account {state.otpDispatchedFor}.
            </Alert>
          )}
          {state.linkedAccountId && (
            <Alert severity="success" data-testid="link-success-banner">
              Gas Account {state.linkedAccountId} linked successfully.
            </Alert>
          )}
          <TextField size="small" required label="Gas Account ID" value={state.gasAccountId} error={Boolean(state.errors.gasAccountId)} helperText={state.errors.gasAccountId} onChange={(e) => state.setGasAccountId(e.target.value)} inputProps={{ 'data-testid': 'gas_account_id_input' }} />
          <TextField size="small" required label="Mobile OTP" value={state.otp} error={Boolean(state.errors.otp)} helperText={state.errors.otp} onChange={(e) => state.setOtp(e.target.value)} inputProps={{ 'data-testid': 'linking_otp_input' }} />
        </Stack>
      </DialogContent>
      <DialogActions data-testid="footer_action_bar_1">
        <Button data-testid="cancel_button" onClick={() => onClose('CUSTOMER_DASHBOARD_SCREEN')}>Cancel</Button>
        <Button variant="outlined" data-testid="send_linking_otp_button" onClick={state.handleSendOtp}>Send OTP</Button>
        <Button variant="contained" data-testid="verify_and_link_button" onClick={state.handleLink}>Link Account</Button>
      </DialogActions>
    </Dialog>
  );
}
