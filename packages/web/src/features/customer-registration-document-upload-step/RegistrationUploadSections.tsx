import type { ChangeEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography,
} from '@mui/material';
import {
  CUSTOMER_ROLE_OPTIONS,
  type CustomerRoleChoice,
  type IdentityDocumentKind,
  type RegistrationCustomerContext,
  type StoredIdentityDocumentRef,
} from './registrationUploadModel';

export function RoleSelectionForm({
  roles,
  onToggleRole,
}: {
  roles: readonly CustomerRoleChoice[];
  onToggleRole: (role: CustomerRoleChoice) => void;
}) {
  return (
    <Card variant="outlined" data-testid="stepper_form_1">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Customer Registration - Document Upload & Role Selection
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Role Classification (select any combination of Property Owner, Landlord, and/or Tenant)
        </Typography>
        <FormGroup row data-testid="role_classification_select">
          {CUSTOMER_ROLE_OPTIONS.map((option) => (
            <FormControlLabel
              key={option.value}
              control={
                <Checkbox
                  checked={roles.includes(option.value)}
                  onChange={() => onToggleRole(option.value)}
                />
              }
              label={option.label}
            />
          ))}
        </FormGroup>
      </CardContent>
    </Card>
  );
}

export function IdentityDropzone({
  customer,
  documents,
  onFileSelected,
}: {
  customer: RegistrationCustomerContext;
  documents: readonly StoredIdentityDocumentRef[];
  onFileSelected: (kind: IdentityDocumentKind, event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <Card variant="outlined" data-testid="main_file_dropzone_1">
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight={600}>
            Identity Verification Documents (Emirates ID: {customer.emiratesIdNumber})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Accepted formats: PDF, JPEG, PNG · Maximum file size: 10MB
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Box>
              <Typography variant="body2" fontWeight={500}>Emirates ID Document</Typography>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" data-testid="emirates_id_upload" onChange={(e) => onFileSelected('emirates_id', e)} />
            </Box>
            <Box>
              <Typography variant="body2" fontWeight={500}>UAE Residency Visa Document</Typography>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" data-testid="residency_visa_upload" onChange={(e) => onFileSelected('residency_visa', e)} />
            </Box>
          </Stack>
          {documents.length > 0 && (
            <Stack spacing={0.5} data-testid="stored-document-refs">
              {documents.map((doc) => (
                <Chip key={doc.documentId} size="small" label={`${doc.fileName} (${doc.storageRef})`} />
              ))}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function RegistrationSignInModal({
  open,
  customer,
  onNavigate,
  onClose,
}: {
  open: boolean;
  customer: RegistrationCustomerContext;
  onNavigate: (target: string) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" transitionDuration={0}>
      <DialogTitle>Sign In</DialogTitle>
      <DialogContent data-testid="modal-SIGN_IN_MODAL">
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <Typography variant="body2">
            Registration submitted for {customer.fullName} ({customer.emiratesIdNumber}). Sign in to continue.
          </Typography>
          <Button variant="contained" onClick={() => onNavigate('CUSTOMER_DASHBOARD_SCREEN')}>
            Continue to Portal Sign In
          </Button>
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
