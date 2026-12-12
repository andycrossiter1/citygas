import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { RegistrationCustomerRecord } from './registrationReportModel';

export function RegistrationRecordsTable({
  records,
  onViewDetails,
  onOpenDocument,
}: {
  records: readonly RegistrationCustomerRecord[];
  onViewDetails: (record: RegistrationCustomerRecord) => void;
  onOpenDocument: (record: RegistrationCustomerRecord) => void;
}) {
  return (
    <Paper variant="outlined" data-testid="main_table_1" sx={{ overflowX: 'auto' }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ p: 2 }}>
        Portal Customers Registration Report
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Customer Name</TableCell>
            <TableCell>User Name</TableCell>
            <TableCell>Account ID</TableCell>
            <TableCell>Account Status</TableCell>
            <TableCell>User Created On</TableCell>
            <TableCell>Account Changed On</TableCell>
            <TableCell>Emirates ID/ Trade License</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.fullName}</TableCell>
              <TableCell>{row.username}</TableCell>
              <TableCell>{row.gasAccountId}</TableCell>
              <TableCell><Chip size="small" label={row.accountStatus} /></TableCell>
              <TableCell>{row.createdOn}</TableCell>
              <TableCell>{row.changedOn}</TableCell>
              <TableCell>
                <Button size="small" data-testid={`doc-link-${row.id}`} onClick={() => onOpenDocument(row)}>
                  {row.emiratesIdOrLicense}
                </Button>
              </TableCell>
              <TableCell>
                <Button size="small" variant="outlined" data-testid="view_details_button" onClick={() => onViewDetails(row)}>
                  View Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

export function StaffReportModals({
  selectedRecord,
  documentRecord,
  onCloseDrawer,
  onCloseDocument,
}: {
  selectedRecord: RegistrationCustomerRecord | null;
  documentRecord: RegistrationCustomerRecord | null;
  onCloseDrawer: () => void;
  onCloseDocument: () => void;
}) {
  return (
    <>
      <Dialog open={Boolean(selectedRecord)} onClose={onCloseDrawer} fullWidth maxWidth="sm" transitionDuration={0}>
        <DialogTitle>Customer Lifecycle Details</DialogTitle>
        <DialogContent data-testid="modal-STAFF_CUSTOMER_LIFECYCLE_DRAWER">
          {selectedRecord && (
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Typography variant="body2"><strong>Customer:</strong> {selectedRecord.fullName}</Typography>
              <Typography variant="body2"><strong>Account ID:</strong> {selectedRecord.gasAccountId}</Typography>
              <Typography variant="body2"><strong>Status:</strong> {selectedRecord.accountStatus}</Typography>
              <Typography variant="body2"><strong>Email:</strong> {selectedRecord.email}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={onCloseDrawer}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(documentRecord)} onClose={onCloseDocument} fullWidth maxWidth="sm" transitionDuration={0}>
        <DialogTitle>Secure Document Viewer</DialogTitle>
        <DialogContent data-testid="modal-DOCUMENT_VIEWER">
          {documentRecord && (
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Typography variant="body2"><strong>Emirates ID / License:</strong> {documentRecord.emiratesIdOrLicense}</Typography>
              <Typography variant="body2"><strong>Repository URI:</strong> {documentRecord.documentUri}</Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={onCloseDocument}>Close</Button></DialogActions>
      </Dialog>
    </>
  );
}
