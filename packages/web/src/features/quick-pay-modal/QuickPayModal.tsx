import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { PaymentDetailsModal } from '../payment-details-modal/PaymentDetailsModal';
import {
  defaultLookupQuickPayAccount,
  formatQuickPayAed,
  maskGuestPremiseAddress,
  type QuickPayAccountLookup,
  type QuickPayAccountQueryFn,
} from './quickPayModel';

export interface QuickPayModalProps {
  open: boolean;
  onLookupAccount?: QuickPayAccountQueryFn;
  onClose?: (targetScreen: string) => void;
}

function GuestLookupSummary({ account }: { account: QuickPayAccountLookup }) {
  return (
    <Card variant="outlined" data-testid="guest-lookup-summary">
      <CardContent>
        <Typography variant="body2"><strong>Account ID:</strong> {account.gasAccountId}</Typography>
        <Typography variant="body2"><strong>Premise Address:</strong> {maskGuestPremiseAddress(account.premiseAddress)}</Typography>
        <Typography variant="body2"><strong>Outstanding Balance:</strong> {formatQuickPayAed(account.finalBalance)}</Typography>
      </CardContent>
    </Card>
  );
}

function useQuickPayLookupFlow(onLookupAccount: QuickPayAccountQueryFn) {
  const [accountQuery, setAccountQuery] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [account, setAccount] = useState<QuickPayAccountLookup | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);

  async function runLookup(): Promise<QuickPayAccountLookup | null> {
    setLookupError(null);
    const trimmed = accountQuery.trim();
    if (!trimmed) {
      setFieldError('Enter your Gas Account ID or Premise ID.');
      return null;
    }
    setFieldError(null);
    const found = await onLookupAccount(trimmed);
    if (!found) {
      setAccount(null);
      setLookupError('Account ID or Premise ID was not found in Oracle CC&B.');
      return null;
    }
    setAccount(found);
    return found;
  }

  async function goToPayment() {
    const target = account ?? (await runLookup());
    if (target) setPaymentOpen(true);
  }

  return { accountQuery, setAccountQuery, fieldError, lookupError, account, paymentOpen, setPaymentOpen, runLookup, goToPayment };
}

export function QuickPayModal({
  open,
  onLookupAccount = defaultLookupQuickPayAccount,
  onClose = () => undefined,
}: QuickPayModalProps) {
  const flow = useQuickPayLookupFlow(onLookupAccount);

  return (
    <>
      <Dialog open={open && !flow.paymentOpen} onClose={() => onClose('PUBLIC_LANDING_PAGE')} fullWidth maxWidth="sm" transitionDuration={0}>
        <DialogTitle>Quick pay</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary" data-testid="main_prose_1">
              If you want to use ADNOC City Gas Quick Pay we will need you to provide us with your Account ID
            </Typography>
            {flow.lookupError && <Alert severity="error">{flow.lookupError}</Alert>}
            <Stack spacing={1.5} data-testid="main_form_1">
              <Typography variant="subtitle2" fontWeight={600}>Payment Details</Typography>
              <Stack direction="row" spacing={1}>
                <TextField size="small" required fullWidth label="Account ID" value={flow.accountQuery} error={Boolean(flow.fieldError)} helperText={flow.fieldError} onChange={(e) => flow.setAccountQuery(e.target.value)} inputProps={{ 'data-testid': 'account_id_input' }} />
                <Button variant="outlined" onClick={() => void flow.runLookup()}>Next</Button>
              </Stack>
            </Stack>
            {flow.account && <GuestLookupSummary account={flow.account} />}
          </Stack>
        </DialogContent>
        <DialogActions data-testid="footer_action_bar_1">
          <Button data-testid="close_modal_button" onClick={() => onClose('PUBLIC_LANDING_PAGE')}>✕</Button>
          <Button variant="contained" data-testid="go_to_payment_button" onClick={() => void flow.goToPayment()}>Go to payment</Button>
        </DialogActions>
      </Dialog>
      {flow.paymentOpen && flow.account && (
        <Box data-testid="modal-PAYMENT_DETAILS_MODAL">
          <PaymentDetailsModal open account={flow.account} onClose={() => flow.setPaymentOpen(false)} />
        </Box>
      )}
    </>
  );
}
