import { useState, type ChangeEvent } from 'react';
import { Alert, Button, Stack, Step, StepLabel, Stepper } from '@mui/material';
import {
  IdentityDropzone,
  RegistrationSignInModal,
  RoleSelectionForm,
} from './RegistrationUploadSections';
import {
  DEFAULT_REGISTRATION_CUSTOMER,
  createStoredDocumentRef,
  validateIdentityFile,
  validateRegistrationStep,
  type CustomerRoleChoice,
  type IdentityDocumentKind,
  type RegistrationCustomerContext,
  type RegistrationUploadSubmission,
  type StoredIdentityDocumentRef,
} from './registrationUploadModel';

export interface CustomerRegistrationDocumentUploadStepProps {
  customer?: RegistrationCustomerContext;
  onNavigate?: (targetScreen: string) => void;
  onSubmitRegistration?: (submission: RegistrationUploadSubmission) => void;
}

function useRegistrationUploadState(
  customer: RegistrationCustomerContext,
  onSubmitRegistration?: (submission: RegistrationUploadSubmission) => void,
) {
  const [roles, setRoles] = useState<CustomerRoleChoice[]>([]);
  const [documents, setDocuments] = useState<StoredIdentityDocumentRef[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [signInOpen, setSignInOpen] = useState(false);

  function toggleRole(role: CustomerRoleChoice) {
    setRoles((prev) => (prev.includes(role) ? prev.filter((item) => item !== role) : [...prev, role]));
  }

  function handleFileSelected(kind: IdentityDocumentKind, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const validation = validateIdentityFile(file);
    if (!validation.valid) {
      setErrors([validation.error ?? 'Invalid document file.']);
      return;
    }
    setErrors([]);
    const ref = createStoredDocumentRef(customer.id, kind, file);
    setDocuments((prev) => [...prev.filter((item) => item.kind !== kind), ref]);
  }

  function submit() {
    const nextErrors = validateRegistrationStep(roles, documents);
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors([]);
    onSubmitRegistration?.({ customerProfileId: customer.id, roles, documents });
    setSignInOpen(true);
  }

  return { roles, documents, errors, signInOpen, setSignInOpen, toggleRole, handleFileSelected, submit };
}

export function CustomerRegistrationDocumentUploadStep({
  customer = DEFAULT_REGISTRATION_CUSTOMER,
  onNavigate = () => undefined,
  onSubmitRegistration,
}: CustomerRegistrationDocumentUploadStepProps) {
  const state = useRegistrationUploadState(customer, onSubmitRegistration);
  return (
    <Stack spacing={3}>
      <Stepper activeStep={1}>
        <Step><StepLabel>Customer Registration - Personal Details</StepLabel></Step>
        <Step><StepLabel>Customer Registration - Identity Document Upload & Role Selection</StepLabel></Step>
      </Stepper>
      {state.errors.length > 0 && <Alert severity="error">{state.errors.join(' ')}</Alert>}
      <RoleSelectionForm roles={state.roles} onToggleRole={state.toggleRole} />
      <IdentityDropzone customer={customer} documents={state.documents} onFileSelected={state.handleFileSelected} />
      <Stack direction="row" justifyContent="space-between" data-testid="footer_action_bar_1">
        <Button variant="outlined" data-testid="previous_step_button" onClick={() => onNavigate('CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP')}>
          Previous
        </Button>
        <Button variant="contained" data-testid="submit_registration_button" onClick={state.submit}>
          Submit Registration
        </Button>
      </Stack>
      <RegistrationSignInModal open={state.signInOpen} customer={customer} onNavigate={onNavigate} onClose={() => state.setSignInOpen(false)} />
    </Stack>
  );
}
