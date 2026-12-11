import { useEffect, useState } from 'react';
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
  buildTaxInvoicePreview,
  createMerchantOrderId,
  formatAedBalance,
  type DashboardModalKind,
  type DashboardPremiseAccount,
} from './dashboardModel';

export interface DashboardModalsProps {
  activeModal: DashboardModalKind | null;
  account: DashboardPremiseAccount;
  onClose: () => void;
}

function InvoiceModalBody({ account }: { account: DashboardPremiseAccount }) {
  const inv = buildTaxInvoicePreview(account);
  return (
    <Stack spacing={1}>
      <Typography variant="body2"><strong>ADNOC TRN:</strong> {inv.trn}</Typography>
      <Typography variant="body2"><strong>Billing Period:</strong> {inv.billingPeriod}</Typography>
      <Typography variant="body2"><strong>Opening Meter Reading (m³):</strong> {inv.openingM3}</Typography>
      <Typography variant="body2"><strong>Closing Meter Reading (m³):</strong> {inv.closingM3}</Typography>
      <Typography variant="body2"><strong>Net Consumption (m³):</strong> {inv.netConsumptionM3}</Typography>
      <Typography variant="body2"><strong>Tariff Rate:</strong> {formatAedBalance(inv.tariffRateAed)} / m³</Typography>
      <Typography variant="body2"><strong>Subtotal:</strong> {formatAedBalance(inv.subtotalAed)}</Typography>
      <Typography variant="body2"><strong>5% UAE VAT:</strong> {formatAedBalance(inv.vatAmountAed)}</Typography>
      <Typography variant="body1" fontWeight={600}>
        Total Amount Due: {formatAedBalance(inv.totalDueAed)}
      </Typography>
    </Stack>
  );
}

function PaymentModalBody({ account }: { account: DashboardPremiseAccount }) {
  const [amount, setAmount] = useState(account.final_balance.toFixed(2));
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    setAmount(account.final_balance.toFixed(2));
    setOrderId(null);
  }, [account]);

  return (
    <Stack spacing={2}>
      <Typography variant="body2">
        Account ID: <strong>{account.gas_account_id}</strong> ({formatAedBalance(account.final_balance)})
      </Typography>
      <TextField
        label="Payment Amount (AED)"
        size="small"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <Button
        variant="contained"
        onClick={() => setOrderId(createMerchantOrderId(account.gas_account_id))}
      >
        Add/pay balance
      </Button>
      {orderId && <Alert severity="success">Payment session initiated: {orderId}</Alert>}
    </Stack>
  );
}

const MODAL_TITLES: Record<DashboardModalKind, string> = {
  STATEMENT_PDF_PREVIEW_MODAL: 'UAE VAT Tax Invoice Preview',
  PAYMENT_DETAILS_MODAL: 'Pay / Add Account Balance',
  FIELD_ENGINEER_APPOINTMENT_SCHEDULING_MODAL: 'Schedule Field Engineer Appointment',
  PORTFOLIO_ACCOUNT_LINKING_MODAL: 'Add Another Property / Gas Account',
};

export function DashboardModals({ activeModal, account, onClose }: DashboardModalsProps) {
  if (!activeModal) return null;

  return (
    <Dialog
      open
      onClose={onClose}
      transitionDuration={0}
      fullWidth
      maxWidth="sm"
      data-testid={`modal-${activeModal}`}
    >
      <DialogTitle>{MODAL_TITLES[activeModal]}</DialogTitle>
      <DialogContent dividers>
        {activeModal === 'STATEMENT_PDF_PREVIEW_MODAL' && <InvoiceModalBody account={account} />}
        {activeModal === 'PAYMENT_DETAILS_MODAL' && <PaymentModalBody account={account} />}
        {activeModal === 'FIELD_ENGINEER_APPOINTMENT_SCHEDULING_MODAL' && (
          <Typography variant="body2">
            Scheduling field engineering slot for premise {account.premise_address} (Account{' '}
            {account.gas_account_id}).
          </Typography>
        )}
        {activeModal === 'PORTFOLIO_ACCOUNT_LINKING_MODAL' && (
          <Typography variant="body2">
            Link an additional Gas Account ID to your portfolio alongside {account.gas_account_id}.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
