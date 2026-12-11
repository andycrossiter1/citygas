import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import {
  DEFAULT_EXISTING_ACCOUNTS,
  PERSONAL_ROLE_OPTIONS,
  validatePersonalDetails,
  type ExistingAccountIndex,
  type PersonalDetailsDraft,
  type PersonalDetailsRole,
} from './personalDetailsModel';

export interface CustomerRegistrationPersonalDetailsStepProps {
  existingAccounts?: ExistingAccountIndex;
  onNavigate?: (targetScreen: string) => void;
  onCompleteStep?: (draft: PersonalDetailsDraft) => void;
}

const INITIAL_DRAFT: PersonalDetailsDraft = {
  fullName: '',
  mobileNumber: '',
  email: '',
  registrationPassword: '',
  roles: [],
};

function RoleCheckboxesGroup({
  roles,
  onToggleRole,
}: {
  roles: readonly PersonalDetailsRole[];
  onToggleRole: (role: PersonalDetailsRole) => void;
}) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="body2" color="text.secondary">
        Role Selection (any combination of Property Owner, Landlord, and Tenant)
      </Typography>
      <FormGroup row>
        {PERSONAL_ROLE_OPTIONS.map((option) => (
          <FormControlLabel
            key={option.value}
            control={<Checkbox checked={roles.includes(option.value)} onChange={() => onToggleRole(option.value)} />}
            label={option.label}
          />
        ))}
      </FormGroup>
    </Stack>
  );
}

function PersonalDetailsFields({
  draft,
  onChangeField,
  onToggleRole,
}: {
  draft: PersonalDetailsDraft;
  onChangeField: (field: keyof Omit<PersonalDetailsDraft, 'roles'>, value: string) => void;
  onToggleRole: (role: PersonalDetailsRole) => void;
}) {
  return (
    <Card variant="outlined" data-testid="stepper_form_1">
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight={600}>
            Customer Registration - Personal Details
          </Typography>
          <TextField size="small" required label="Full Legal Name" value={draft.fullName} onChange={(e) => onChangeField('fullName', e.target.value)} inputProps={{ 'data-testid': 'full_name_input' }} />
          <TextField size="small" required label="Mobile Phone Number" value={draft.mobileNumber} onChange={(e) => onChangeField('mobileNumber', e.target.value)} inputProps={{ 'data-testid': 'mobile_phone_input' }} />
          <TextField size="small" required type="email" label="Email Address" value={draft.email} onChange={(e) => onChangeField('email', e.target.value)} inputProps={{ 'data-testid': 'email_address_input' }} />
          <TextField size="small" required type="password" label="Account Password" value={draft.registrationPassword} onChange={(e) => onChangeField('registrationPassword', e.target.value)} inputProps={{ 'data-testid': 'registration_password_input' }} />
          <RoleCheckboxesGroup roles={draft.roles} onToggleRole={onToggleRole} />
        </Stack>
      </CardContent>
    </Card>
  );
}

function usePersonalDetailsForm(
  existingAccounts: ExistingAccountIndex,
  onNavigate: (targetScreen: string) => void,
  onCompleteStep?: (draft: PersonalDetailsDraft) => void,
) {
  const [draft, setDraft] = useState<PersonalDetailsDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<string[]>([]);

  function updateField(field: keyof Omit<PersonalDetailsDraft, 'roles'>, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function toggleRole(role: PersonalDetailsRole) {
    setDraft((prev) => ({
      ...prev,
      roles: prev.roles.includes(role) ? prev.roles.filter((item) => item !== role) : [...prev.roles, role],
    }));
  }

  function handleNext() {
    const validationErrors = validatePersonalDetails(draft, existingAccounts);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors([]);
    onCompleteStep?.({ ...draft, fullName: draft.fullName.trim(), email: draft.email.trim(), mobileNumber: draft.mobileNumber.trim() });
    onNavigate('CUSTOMER_REGISTRATION_DOCUMENT_UPLOAD_STEP');
  }

  return { draft, errors, updateField, toggleRole, handleNext };
}

export function CustomerRegistrationPersonalDetailsStep({
  existingAccounts = DEFAULT_EXISTING_ACCOUNTS,
  onNavigate = () => undefined,
  onCompleteStep,
}: CustomerRegistrationPersonalDetailsStepProps) {
  const form = usePersonalDetailsForm(existingAccounts, onNavigate, onCompleteStep);
  return (
    <Stack spacing={3}>
      <Stepper activeStep={0}>
        <Step><StepLabel>Customer Registration - Personal Details</StepLabel></Step>
        <Step><StepLabel>Customer Registration - Identity Document Upload & Role Selection</StepLabel></Step>
      </Stepper>
      {form.errors.length > 0 && <Alert severity="error">{form.errors.join(' ')}</Alert>}
      <PersonalDetailsFields draft={form.draft} onChangeField={form.updateField} onToggleRole={form.toggleRole} />
      <Stack direction="row" justifyContent="flex-end" data-testid="footer_action_bar_1">
        <Button variant="contained" data-testid="registration_next_button" onClick={form.handleNext}>
          Next
        </Button>
      </Stack>
    </Stack>
  );
}
