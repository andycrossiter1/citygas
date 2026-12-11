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
import {
  resolveMoveInTargetStep,
  type AuthenticatedSessionProfile,
  type LandingModalKind,
} from './landingModel';

export interface LandingAuthModalsProps {
  activeModal: LandingModalKind | null;
  session: AuthenticatedSessionProfile | null;
  onNavigate: (targetScreen: string) => void;
  onClose: () => void;
}

function SignUpChoiceDialog({
  open,
  session,
  onNavigate,
  onClose,
}: Omit<LandingAuthModalsProps, 'activeModal'> & { open: boolean }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>Sign up</DialogTitle>
      <DialogContent data-testid="modal-SIGN_UP_CHOICE_MODAL">
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <Typography variant="body2">
            Choose how you would like to request a Gas / LPG connection.
          </Typography>
          <Button
            variant="contained"
            onClick={() => {
              onNavigate(resolveMoveInTargetStep(session));
              onClose();
            }}
          >
            Move In Request
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              onNavigate('CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP');
              onClose();
            }}
          >
            Activate Existing Gas Account
          </Button>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

function SignInDialog({
  open,
  onNavigate,
  onClose,
}: {
  open: boolean;
  onNavigate: (targetScreen: string) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>Sign In</DialogTitle>
      <DialogContent data-testid="modal-SIGN_IN_MODAL">
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <Button variant="contained" onClick={() => onNavigate('CUSTOMER_DASHBOARD_SCREEN')}>
            Sign in with UAE PASS
          </Button>
          <TextField size="small" label="Username or Email" fullWidth />
          <TextField size="small" label="Password" type="password" fullWidth />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export function LandingAuthModals({
  activeModal,
  session,
  onNavigate,
  onClose,
}: LandingAuthModalsProps) {
  return (
    <>
      <SignUpChoiceDialog
        open={activeModal === 'SIGN_UP_CHOICE_MODAL'}
        session={session}
        onNavigate={onNavigate}
        onClose={onClose}
      />
      <SignInDialog
        open={activeModal === 'SIGN_IN_MODAL'}
        onNavigate={onNavigate}
        onClose={onClose}
      />
    </>
  );
}
