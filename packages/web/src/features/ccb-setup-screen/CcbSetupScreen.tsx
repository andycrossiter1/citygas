import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  CANONICAL_CCB_ENDPOINTS,
  DEFAULT_CUSTOMER_SUMMARY,
  isSystemAdminRole,
  type CcbEndpointRow,
  type CcbHealthStatus,
  type CustomerProfileSummary,
} from './ccbSetupData';

export interface CcbSetupScreenProps {
  customerProfile?: CustomerProfileSummary;
  endpoints?: readonly CcbEndpointRow[];
  actorRole?: string;
  onHealthCheck?: () => Promise<CcbHealthStatus>;
}

function CustomerContextCard({ profile }: { profile: CustomerProfileSummary }) {
  const fields: ReadonlyArray<[string, string | number]> = [
    ['Account Status', profile.account_status],
    ['Created At', profile.created_at],
    ['Email', profile.email],
    ['Emirates Id Number', profile.emirates_id_number],
    ['Failed Login Attempts', profile.failed_login_attempts],
    ['Full Name', profile.full_name],
  ];

  return (
    <Card variant="outlined" data-testid="main_entity_card_1">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          CustomerProfile
        </Typography>
        <Stack spacing={0.75}>
          {fields.map(([label, value]) => (
            <Typography key={label} variant="body2">
              <strong>{label}:</strong> {String(value)}
            </Typography>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function EndpointsTable({ endpoints }: { endpoints: readonly CcbEndpointRow[] }) {
  return (
    <TableContainer component={Paper} variant="outlined" data-testid="main_table_1">
      <Table size="small" aria-label="CC&B Web Services">
        <TableHead>
          <TableRow>
            <TableCell>Host</TableCell>
            <TableCell>Soap URL</TableCell>
            <TableCell>WS Name</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {endpoints.map((ep) => (
            <TableRow key={ep.wsName}>
              <TableCell>{ep.host}</TableCell>
              <TableCell>{ep.soapUrl}</TableCell>
              <TableCell>
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>{ep.wsName}</span>
                  <Chip size="small" label={ep.authMode} variant="outlined" />
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function HealthHeaderSection({
  healthStatus,
  checking,
  onRunCheck,
}: {
  healthStatus: CcbHealthStatus;
  checking: boolean;
  onRunCheck: () => void;
}) {
  return (
    <>
      <Box
        data-testid="header_action_bar_1"
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}
      >
        <Typography variant="h5" component="h2">
          CC&amp;B Web Services
        </Typography>
        <Button variant="contained" disabled={checking} onClick={onRunCheck}>
          CC&amp;B Web Services Health Check
        </Button>
      </Box>
      <Card variant="outlined" data-testid="main_entity_card_2">
        <CardContent>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="body1" fontWeight={600}>
              CC&amp;B Web Services Health Check: {healthStatus}
            </Typography>
            <Chip
              size="small"
              color={healthStatus === 'Working - OPERATING' ? 'success' : 'warning'}
              label={healthStatus}
            />
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}

export function CcbSetupScreen({
  customerProfile = DEFAULT_CUSTOMER_SUMMARY,
  endpoints = CANONICAL_CCB_ENDPOINTS,
  actorRole = 'system_admin',
  onHealthCheck,
}: CcbSetupScreenProps) {
  const [healthStatus, setHealthStatus] = useState<CcbHealthStatus>('Working - OPERATING');
  const [checking, setChecking] = useState(false);

  if (!isSystemAdminRole(actorRole)) {
    return (
      <Alert severity="error" data-testid="ccb-admin-restricted">
        Restricted to administrators with System Admin RBAC permissions.
      </Alert>
    );
  }

  async function handleHealthCheck(): Promise<void> {
    setChecking(true);
    try {
      setHealthStatus(onHealthCheck ? await onHealthCheck() : 'Working - OPERATING');
    } catch {
      setHealthStatus('Degraded - TIMEOUT');
    } finally {
      setChecking(false);
    }
  }

  return (
    <Stack spacing={3}>
      <HealthHeaderSection
        healthStatus={healthStatus}
        checking={checking}
        onRunCheck={handleHealthCheck}
      />
      <Typography variant="body2" color="text.secondary" data-testid="main_prose_1">
        If changes to the CC&amp;B Web Services are needed, please submit a request{' '}
        <Link href="#ccb-change-request" underline="hover">
          here
        </Link>
        .
      </Typography>
      <EndpointsTable endpoints={endpoints} />
      <CustomerContextCard profile={customerProfile} />
    </Stack>
  );
}
