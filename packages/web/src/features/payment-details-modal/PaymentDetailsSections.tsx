import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import {
  formatAed,
  type LinkedAccountPaymentContext,
  type PaymentAuditFailure,
  type PaymentSettlementRecord,
} from './paymentDetailsModel';

export function LinkedAccountSummaryCard({
  account,
}: {
  account: LinkedAccountPaymentContext;
}) {
  return (
    <Card variant="outlined" data-testid="main_entity_card_1">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>LinkedAccount</Typography>
        <Typography variant="body2"><strong>Account ID:</strong> {account.gasAccountId}</Typography>
        <Typography variant="body2"><strong>Balance:</strong> {formatAed(account.finalBalance)}</Typography>
      </CardContent>
    </Card>
  );
}

export function PaymentReceiptSection({
  latest,
  history,
}: {
  latest: PaymentSettlementRecord;
  history: readonly PaymentSettlementRecord[];
}) {
  return (
    <Stack spacing={1.5} data-testid="payment-settlement-receipt">
      <Alert severity="success">
        Payment confirmed ({latest.reference}). Updated Balance: {formatAed(latest.remainingBalance)} · Queued to {latest.storageQueue}.
      </Alert>
      <Box>
        <Button size="small" variant="outlined">Download Receipt</Button>
      </Box>
      <Stack spacing={0.5} data-testid="payment-history-panel">
        <Typography variant="caption" fontWeight={600}>PAYMENT_HISTORY</Typography>
        {history.map((item) => (
          <Typography key={item.reference} variant="caption">
            {item.reference} — Paid {formatAed(item.amountPaid)} (Remaining {formatAed(item.remainingBalance)})
          </Typography>
        ))}
      </Stack>
    </Stack>
  );
}

export function PaymentDeclinedBanner({
  failure,
  onRetry,
}: {
  failure: PaymentAuditFailure;
  onRetry: () => void;
}) {
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" size="small" onClick={onRetry}>
          Retry Payment
        </Button>
      }
    >
      Transaction declined ({failure.errorCode}): {failure.message}
    </Alert>
  );
}
