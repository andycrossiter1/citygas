import {
  Button,
  Card,
  CardContent,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import type { PortalConfigParameter, PortalOperatorProfile } from './portalSetupModel';

export function OperatorProfileCard({ profile }: { profile: PortalOperatorProfile }) {
  const rows: ReadonlyArray<[string, string]> = [
    ['Account Status', profile.accountStatus],
    ['Created At', profile.createdAt],
    ['Email', profile.email],
    ['Emirates Id Number', profile.emiratesIdNumber],
    ['Failed Login Attempts', String(profile.failedLoginAttempts)],
    ['Full Name', profile.fullName],
  ];
  return (
    <Card variant="outlined" data-testid="main_entity_card_1">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>CustomerProfile</Typography>
        <Stack spacing={0.5}>
          {rows.map(([label, val]) => (
            <Typography key={label} variant="body2"><strong>{label}:</strong> {val}</Typography>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function PortalParametersTable({
  configs,
  canEdit,
  onEditRow,
}: {
  configs: readonly PortalConfigParameter[];
  canEdit: boolean;
  onEditRow: (row: PortalConfigParameter) => void;
}) {
  return (
    <Paper variant="outlined" data-testid="main_table_1" sx={{ overflowX: 'auto' }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ p: 2 }}>Portal Setup</Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Config ID</TableCell>
            <TableCell>Config Type</TableCell>
            <TableCell>Config Value</TableCell>
            <TableCell>Modified By</TableCell>
            <TableCell>Modified On</TableCell>
            <TableCell>Merchant ID</TableCell>
            <TableCell>Shared Secret</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {configs.map((row) => (
            <TableRow key={row.configId}>
              <TableCell>{row.configId}</TableCell>
              <TableCell>{row.configType}</TableCell>
              <TableCell>{row.configValue}</TableCell>
              <TableCell>{row.modifiedBy}</TableCell>
              <TableCell>{row.modifiedOn}</TableCell>
              <TableCell>{row.merchantId}</TableCell>
              <TableCell>{row.sharedSecretMasked}</TableCell>
              <TableCell>
                <Button size="small" disabled={!canEdit} onClick={() => onEditRow(row)}>Edit</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

export function InlineConfigEditor({
  editing,
  onChangeField,
  onSave,
  onCancel,
}: {
  editing: PortalConfigParameter;
  onChangeField: (field: 'configValue' | 'merchantId' | 'soapUrl', value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <Card variant="outlined" data-testid="inline-config-editor">
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="subtitle2" fontWeight={600}>
            Editing {editing.configType} ({editing.configId})
          </Typography>
          <TextField size="small" label="Config Value" value={editing.configValue} onChange={(e) => onChangeField('configValue', e.target.value)} />
          <TextField size="small" label="Merchant ID" value={editing.merchantId} onChange={(e) => onChangeField('merchantId', e.target.value)} />
          <TextField size="small" label="SOAP URL" value={editing.soapUrl} onChange={(e) => onChangeField('soapUrl', e.target.value)} />
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="contained" onClick={onSave}>Save Changes</Button>
            <Button size="small" variant="outlined" onClick={onCancel}>Cancel</Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function GovernanceNoticeProse({ onRequestChange }: { onRequestChange: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }} data-testid="main_prose_1">
      <Typography variant="body2" color="text.secondary">
        Parameter changes are governed by ADNOC Change Management. Read-only operators may{' '}
        <Link component="button" type="button" data-testid="pg_setup_request_link" onClick={onRequestChange}>
          submit a request here
        </Link>{' '}
        to propose updates.
      </Typography>
    </Paper>
  );
}
