import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { DashboardModals } from './DashboardModals';
import {
  DEFAULT_DASHBOARD_ACCOUNTS,
  DEFAULT_DASHBOARD_CUSTOMER,
  formatAedBalance,
  resolvePremiseStatus,
  type DashboardCustomer,
  type DashboardModalKind,
  type DashboardPremiseAccount,
} from './dashboardModel';

export interface CustomerDashboardScreenProps {
  customer?: DashboardCustomer;
  accounts?: readonly DashboardPremiseAccount[];
  authScheme?: 'EntraID-Bearer' | 'SessionJWT';
  onNavigate?: (targetScreen: string) => void;
}

function ProfileCard({ customer }: { customer: DashboardCustomer }) {
  const rows: ReadonlyArray<[string, string]> = [
    ['Customer Name', customer.full_name],
    ['Emirates ID', customer.emirates_id_number],
    ['Email', customer.email],
    ['Phone Number', customer.landline_number ?? '—'],
    ['Mobile Number', customer.mobile_number],
  ];

  return (
    <Card variant="outlined" data-testid="main_entity_card_1">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Customer Profile
        </Typography>
        <Stack spacing={0.5}>
          {rows.map(([label, value]) => (
            <Typography key={label} variant="body2">
              <strong>{label}:</strong> {value}
            </Typography>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function LinkedAccountCard({
  account,
  onOpenStatement,
}: {
  account: DashboardPremiseAccount;
  onOpenStatement: () => void;
}) {
  const status = resolvePremiseStatus(account);
  return (
    <Card variant="outlined" data-testid="main_entity_card_2">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle1" fontWeight={600}>
            LinkedAccount
          </Typography>
          <Chip size="small" color={status === 'Active' ? 'success' : 'warning'} label={status} />
        </Stack>
        <Stack spacing={0.5}>
          <Typography variant="body2"><strong>Account ID:</strong> {account.gas_account_id}</Typography>
          <Typography variant="body2"><strong>Premise Address:</strong> {account.premise_address}</Typography>
          <Typography variant="body2"><strong>Account Balance:</strong> {formatAedBalance(account.final_balance)}</Typography>
          <Typography variant="body2"><strong>Meter Serial:</strong> {account.meter_serial_number}</Typography>
          <Typography variant="body2"><strong>Connection Date:</strong> {account.connection_date}</Typography>
        </Stack>
        <Box mt={1.5}>
          <Button size="small" variant="text" data-testid="statement-nav-trigger" onClick={onOpenStatement}>
            View Statement of Account
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

function DashboardActionBar({
  onOpenModal,
  onNavigate,
}: {
  onOpenModal: (kind: DashboardModalKind) => void;
  onNavigate: (target: string) => void;
}) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap data-testid="header_action_bar_1">
      <Button variant="outlined" onClick={() => onOpenModal('STATEMENT_PDF_PREVIEW_MODAL')}>
        Download Bill
      </Button>
      <Button variant="contained" onClick={() => onOpenModal('PAYMENT_DETAILS_MODAL')}>
        Pay/Add Balance
      </Button>
      <Button variant="outlined" onClick={() => onNavigate('MOVE_IN_CLIENT_DETAILS_STEP')}>
        Request for move in
      </Button>
      <Button variant="outlined" onClick={() => onOpenModal('PORTFOLIO_ACCOUNT_LINKING_MODAL')}>
        + Add Another Property
      </Button>
      <Button variant="outlined" onClick={() => onNavigate('MOVE_OUT_PREMISE_SELECTION_STEP')}>
        Request Move-Out
      </Button>
      <Button
        variant="outlined"
        onClick={() => onOpenModal('FIELD_ENGINEER_APPOINTMENT_SCHEDULING_MODAL')}
      >
        Schedule Appointment
      </Button>
    </Stack>
  );
}

export function CustomerDashboardScreen({
  customer = DEFAULT_DASHBOARD_CUSTOMER,
  accounts = DEFAULT_DASHBOARD_ACCOUNTS,
  authScheme = 'EntraID-Bearer',
  onNavigate = () => undefined,
}: CustomerDashboardScreenProps) {
  const [selectedId, setSelectedId] = useState(accounts[0]?.id ?? '');
  const [activeModal, setActiveModal] = useState<DashboardModalKind | null>(null);
  const selectedAccount = accounts.find((a) => a.id === selectedId) ?? accounts[0];

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" component="h2">
          Customer Dashboard
        </Typography>
        <Chip size="small" variant="outlined" label={authScheme} />
      </Box>

      <DashboardActionBar onOpenModal={setActiveModal} onNavigate={onNavigate} />

      <Stack direction="row" spacing={1}>
        {accounts.map((acc) => (
          <Button
            key={acc.id}
            size="small"
            variant={acc.id === selectedAccount.id ? 'contained' : 'outlined'}
            onClick={() => setSelectedId(acc.id)}
          >
            {acc.gas_account_id}
          </Button>
        ))}
      </Stack>

      <ProfileCard customer={customer} />
      <LinkedAccountCard
        account={selectedAccount}
        onOpenStatement={() => onNavigate('STATEMENT_OF_ACCOUNT_SCREEN')}
      />
      <DashboardModals
        activeModal={activeModal}
        account={selectedAccount}
        onClose={() => setActiveModal(null)}
      />
    </Stack>
  );
}
