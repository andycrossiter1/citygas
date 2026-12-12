import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { ConfirmationModalKind, MoveInConfirmationSummary } from './moveInConfirmationModel';

export interface MoveInConfirmationModalsProps {
  activeModal: ConfirmationModalKind | null;
  summary: MoveInConfirmationSummary;
  onVerifyOtp: (code: string) => void;
  onConfirmExit: () => void;
  onClose: () => void;
}

function OtpAuthDialog({
  open,
  summary,
  onVerifyOtp,
  onClose,
}: {
  open: boolean;
  summary: MoveInConfirmationSummary;
  onVerifyOtp: (code: string) => void;
  onClose: () => void;
}) {
  const [otp, setOtp] = useState('');
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>OTP Authentication</DialogTitle>
      <DialogContent data-testid="modal-OTP_AUTHENTICATION_MODAL">
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <Typography variant="body2">
            A 6-digit numeric OTP has been dispatched to {summary.email} and {summary.mobileNumber}.
          </Typography>
          <TextField
            size="small"
            label="6-Digit OTP Code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" onClick={() => onVerifyOtp(otp)}>Verify OTP</Button>
      </DialogActions>
    </Dialog>
  );
}

function TenancyPreviewDialog({
  open,
  summary,
  onClose,
}: {
  open: boolean;
  summary: MoveInConfirmationSummary;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" transitionDuration={0}>
      <DialogTitle>Tenancy Document Preview</DialogTitle>
      <DialogContent data-testid="modal-TENANCY_DOCUMENT_PREVIEW_MODAL">
        <Stack spacing={1} sx={{ mt: 1 }}>
          <Typography variant="body2"><strong>Emirates ID Copy:</strong> {summary.emiratesIdDocumentUri}</Typography>
          <Typography variant="body2"><strong>Lease Contract / Tawtheeq:</strong> {summary.leaseContractDocumentUri}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}

function ExitConfirmDialog({
  open,
  onConfirmExit,
  onClose,
}: {
  open: boolean;
  onConfirmExit: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>Exit Move-In Application</DialogTitle>
      <DialogContent data-testid="modal-MOVE_IN_EXIT_CONFIRMATION_MODAL">
        <Typography variant="body2" sx={{ mt: 1 }}>
          Are you sure you want to cancel and exit the Move-In confirmation step?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Keep Editing</Button>
        <Button color="error" variant="contained" onClick={onConfirmExit}>Confirm Exit</Button>
      </DialogActions>
    </Dialog>
  );
}

export function MoveInConfirmationModals({
  activeModal,
  summary,
  onVerifyOtp,
  onConfirmExit,
  onClose,
}: MoveInConfirmationModalsProps) {
  return (
    <>
      <OtpAuthDialog open={activeModal === 'OTP_AUTHENTICATION_MODAL'} summary={summary} onVerifyOtp={onVerifyOtp} onClose={onClose} />
      <TenancyPreviewDialog open={activeModal === 'TENANCY_DOCUMENT_PREVIEW_MODAL'} summary={summary} onClose={onClose} />
      <ExitConfirmDialog open={activeModal === 'MOVE_IN_EXIT_CONFIRMATION_MODAL'} onConfirmExit={onConfirmExit} onClose={onClose} />
    </>
  );
}
