import { useState } from 'react';
import {
  Alert,
  Box,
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
  defaultLookupGuestAccount,
  formatAed,
  maskPremiseAddress,
  validatePaymentAmount,
  type GuestAccountLookupResult,
  type PaymentSettlementRecord,
  type QuickPayLookupFn,
} from './landingModel';

export interface QuickPayModalProps {
  open: boolean;
  onLookupAccount?: QuickPayLookupFn;
  onSettled?: (record: PaymentSettlementRecord) => void;
  onClose: () => void;
}

function buildSettlement(
  account: GuestAccountLookupResult,
  amountPaid: number,
  sequence: number,
): PaymentSettlementRecord {
  const remaining = Math.max(0, Math.round((account.outstandingBalance - amountPaid) * 100) / 100);
  return {
    reference: `PAY-${account.gasAccountId.slice(-4)}-${sequence}`,
    gasAccountId: account.gasAccountId,
    amountPaid,
    remainingBalance: remaining,
    settledAt: new Date().toISOString(),
  };
}

function AccountSummaryView({
  account,
  amountText,
  onAmountChange,
  onPay,
}: {
  account: GuestAccountLookupResult;
  amountText: string;
  onAmountChange: (v: string) => void;
  onPay: () => void;
}) {
  return (
    <Stack spacing={2} data-testid="quick-pay-account-summary">
      <Typography variant="body2"><strong>Gas Account ID:</strong> {account.gasAccountId}</Typography>
      <Typography variant="body2"><strong>Premise Address:</strong> {maskPremiseAddress(account.premiseAddress)}</Typography>
      <Typography variant="body2"><strong>Outstanding Balance:</strong> {formatAed(account.outstandingBalance)}</Typography>
      <TextField size="small" label="Payment Amount (AED)" value={amountText} onChange={(e) => onAmountChange(e.target.value)} fullWidth />
      <Button variant="contained" onClick={onPay}>Confirm & Pay</Button>
    </Stack>
  );
}

function ConfirmationView({
  latest,
  history,
}: {
  latest: PaymentSettlementRecord;
  history: readonly PaymentSettlementRecord[];
}) {
  return (
    <Stack spacing={1.5} data-testid="payment-confirmation">
      <Alert severity="success">
        Payment confirmed. Reference: {latest.reference}. Updated Balance: {formatAed(latest.remainingBalance)}.
      </Alert>
      <Box>
        <Button size="small" variant="outlined">Download Receipt</Button>
      </Box>
      <Stack spacing={0.5} data-testid="payment-history-list">
        <Typography variant="caption" fontWeight={600}>PAYMENT_HISTORY</Typography>
        {history.map((item) => (
          <Typography key={item.reference} variant="caption">
            {item.reference} — Paid {formatAed(item.amountPaid)} (Balance {formatAed(item.remainingBalance)})
          </Typography>
        ))}
      </Stack>
    </Stack>
  );
}

function useQuickPayState(onLookupAccount: QuickPayLookupFn, onSettled?: (r: PaymentSettlementRecord) => void) {
  const [query, setQuery] = useState('');
  const [account, setAccount] = useState<GuestAccountLookupResult | null>(null);
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<PaymentSettlementRecord[]>([]);
  const [latest, setLatest] = useState<PaymentSettlementRecord | null>(null);

  async function lookup() {
    setError(null);
    const found = await onLookupAccount(query.trim());
    if (!found) {
      setAccount(null);
      setError('Account or Premise ID was not found in CC&B.');
      return;
    }
    setAccount(found);
    setAmountText(found.outstandingBalance.toFixed(2));
    setLatest(null);
  }

  function pay() {
    if (!account) return;
    const check = validatePaymentAmount(amountText);
    if (!check.valid) {
      setError(check.error ?? 'Invalid amount.');
      return;
    }
    setError(null);
    const record = buildSettlement(account, check.amount, history.length + 1);
    setAccount({ ...account, outstandingBalance: record.remainingBalance });
    setHistory((prev) => [...prev, record]);
    setLatest(record);
    onSettled?.(record);
  }

  return { query, setQuery, account, amountText, setAmountText, error, history, latest, lookup, pay };
}

export function QuickPayModal({
  open,
  onLookupAccount = defaultLookupGuestAccount,
  onSettled,
  onClose,
}: QuickPayModalProps) {
  const state = useQuickPayState(onLookupAccount, onSettled);
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" transitionDuration={0}>
      <DialogTitle>Quick pay</DialogTitle>
      <DialogContent data-testid="modal-QUICK_PAY_MODAL">
        <Stack spacing={2} sx={{ mt: 1 }}>
          {state.error && <Alert severity="error">{state.error}</Alert>}
          <Stack direction="row" spacing={1}>
            <TextField size="small" fullWidth label="Premise ID or Account Number" value={state.query} onChange={(e) => state.setQuery(e.target.value)} />
            <Button variant="contained" onClick={() => void state.lookup()}>Next</Button>
          </Stack>
          {state.account && !state.latest && (
            <AccountSummaryView account={state.account} amountText={state.amountText} onAmountChange={state.setAmountText} onPay={state.pay} />
          )}
          {state.latest && <ConfirmationView latest={state.latest} history={state.history} />}
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
