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
  LinkedAccountSummaryCard,
  PaymentDeclinedBanner,
  PaymentReceiptSection,
} from './PaymentDetailsSections';
import {
  DEFAULT_PAYMENT_ACCOUNT,
  buildAuditFailure,
  buildMagnatiSession,
  buildSettlementRecord,
  defaultInitiateMagnatiPayment,
  validatePaymentAmount,
  type LinkedAccountPaymentContext,
  type MagnatiSessionPayload,
  type PaymentAuditFailure,
  type PaymentGatewayResult,
  type PaymentSettlementRecord,
} from './paymentDetailsModel';

export interface PaymentDetailsModalProps {
  open: boolean;
  account?: LinkedAccountPaymentContext;
  onInitiatePayment?: (session: MagnatiSessionPayload) => Promise<PaymentGatewayResult>;
  onAuditFailure?: (failure: PaymentAuditFailure) => void;
  onClose?: (targetScreen: string) => void;
}

function usePaymentDetailsFlow(
  initialAccount: LinkedAccountPaymentContext,
  onInitiatePayment: (session: MagnatiSessionPayload) => Promise<PaymentGatewayResult>,
  onAuditFailure?: (failure: PaymentAuditFailure) => void,
) {
  const [balance, setBalance] = useState(initialAccount.finalBalance);
  const [amountText, setAmountText] = useState(initialAccount.finalBalance.toFixed(2));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [webhookError, setWebhookError] = useState<string | null>(null);
  const [failure, setFailure] = useState<PaymentAuditFailure | null>(null);
  const [history, setHistory] = useState<PaymentSettlementRecord[]>([]);
  const [latest, setLatest] = useState<PaymentSettlementRecord | null>(null);

  async function submitPayment() {
    setWebhookError(null);
    setFailure(null);
    const check = validatePaymentAmount(amountText);
    if (!check.valid) return setFieldError(check.error ?? 'Invalid amount.');
    setFieldError(null);
    const session = buildMagnatiSession({ ...initialAccount, finalBalance: balance }, check.amount, history.length + 1);
    const result = await onInitiatePayment(session);
    if (result.status === 'declined') {
      const audit = buildAuditFailure(session, result);
      setFailure(audit);
      return onAuditFailure?.(audit);
    }
    if (!result.webhookVerified) {
      return setWebhookError('Inbound gateway webhook failed IP whitelist or cryptographic signature verification.');
    }
    const record = buildSettlementRecord(session, result, balance);
    setBalance(record.remainingBalance);
    setAmountText(record.remainingBalance.toFixed(2));
    setHistory((prev) => [...prev, record]);
    setLatest(record);
  }

  return { balance, amountText, setAmountText, fieldError, webhookError, failure, history, latest, submitPayment };
}

export function PaymentDetailsModal({
  open,
  account = DEFAULT_PAYMENT_ACCOUNT,
  onInitiatePayment = defaultInitiateMagnatiPayment,
  onAuditFailure,
  onClose = () => undefined,
}: PaymentDetailsModalProps) {
  const flow = usePaymentDetailsFlow(account, onInitiatePayment, onAuditFailure);

  return (
    <Dialog open={open} onClose={() => onClose('QUICK_PAY_MODAL')} fullWidth maxWidth="sm" transitionDuration={0}>
      <DialogTitle>Payment details</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <LinkedAccountSummaryCard account={{ ...account, finalBalance: flow.balance }} />
          {flow.webhookError && <Alert severity="error">{flow.webhookError}</Alert>}
          {flow.failure && <PaymentDeclinedBanner failure={flow.failure} onRetry={() => void flow.submitPayment()} />}
          <Stack spacing={1.5} data-testid="main_form_1">
            <Typography variant="subtitle2" fontWeight={600}>Payment Details</Typography>
            <TextField size="small" required label="Payment amount" value={flow.amountText} error={Boolean(flow.fieldError)} helperText={flow.fieldError} onChange={(e) => flow.setAmountText(e.target.value)} inputProps={{ 'data-testid': 'payment_amount_input' }} />
          </Stack>
          <Typography variant="caption" color="text.secondary" data-testid="pci-dss-boundary-notice">
            PCI-DSS Hosted Checkout: Sensitive card credentials are submitted directly to FAB Magnati; no card numbers are stored or processed on ADNOC servers.
          </Typography>
          {flow.latest && <PaymentReceiptSection latest={flow.latest} history={flow.history} />}
        </Stack>
      </DialogContent>
      <DialogActions data-testid="footer_action_bar_1">
        <Button data-testid="close_modal_button" onClick={() => onClose('QUICK_PAY_MODAL')}>✕</Button>
        <Button variant="contained" data-testid="pay_add_balance_button" onClick={() => void flow.submitPayment()}>Pay/Add Balance</Button>
      </DialogActions>
    </Dialog>
  );
}
