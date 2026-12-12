import { useState, type ChangeEvent } from 'react';
import { Alert, Button, Stack, Step, StepLabel, Stepper } from '@mui/material';
import { ClientDetailsFieldsCard, EmiratesIdDropzoneCard } from './MoveInClientFormSections';
import {
  INITIAL_MOVE_IN_CLIENT_DRAFT,
  defaultCheckEmailExists,
  isValidEmailFormat,
  resolveMoveInValidation,
  type EmailAvailabilityFn,
  type MoveInClientDraft,
  type MoveInFieldErrors,
} from './moveInClientModel';

export interface MoveInLocationDetailsStepProps {
  onNavigate?: (targetScreen: string) => void;
  onCompleteStep?: (draft: MoveInClientDraft) => void;
  onCheckEmailExists?: EmailAvailabilityFn;
}

function useMoveInClientStep(
  onNavigate: (targetScreen: string) => void,
  onCheckEmailExists: EmailAvailabilityFn,
  onCompleteStep?: (draft: MoveInClientDraft) => void,
) {
  const [draft, setDraft] = useState<MoveInClientDraft>(INITIAL_MOVE_IN_CLIENT_DRAFT);
  const [errors, setErrors] = useState<MoveInFieldErrors>({});
  const [emailTaken, setEmailTaken] = useState(false);
  const [attached, setAttached] = useState(false);

  function updateField<K extends keyof MoveInClientDraft>(key: K, value: MoveInClientDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (key === 'email') setEmailTaken(false);
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSelectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAttached(false);
    updateField('emiratesIdFileName', file.name);
  }

  async function handleEmailBlur() {
    if (!isValidEmailFormat(draft.email)) return;
    const taken = await onCheckEmailExists(draft.email.trim());
    setEmailTaken(taken);
    setErrors((prev) => ({ ...prev, email: taken ? 'Email is already taken' : undefined }));
  }

  async function handleNext() {
    const { taken, errors: nextErrors } = await resolveMoveInValidation(draft, emailTaken, onCheckEmailExists);
    setEmailTaken(taken);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onCompleteStep?.(draft);
    onNavigate('MOVE_IN_LOCATION_DETAILS_STEP');
  }

  const handleUploadClick = () => {
    if (draft.emiratesIdFileName) setAttached(true);
    onNavigate('MOVE_IN_CLIENT_DETAILS_STEP');
  };

  return { draft, errors, attached, updateField, handleSelectFile, handleEmailBlur, handleUploadClick, handleNext };
}

export function MoveInLocationDetailsStep({
  onNavigate = () => undefined,
  onCompleteStep,
  onCheckEmailExists = defaultCheckEmailExists,
}: MoveInLocationDetailsStepProps) {
  const state = useMoveInClientStep(onNavigate, onCheckEmailExists, onCompleteStep);
  const errorMessages = Object.values(state.errors).filter(Boolean);

  return (
    <Stack spacing={3}>
      <Stepper activeStep={0}>
        <Step><StepLabel>Client Details</StepLabel></Step>
        <Step><StepLabel>Location Details</StepLabel></Step>
        <Step><StepLabel>Contract & Account</StepLabel></Step>
        <Step><StepLabel>Confirmation</StepLabel></Step>
      </Stepper>
      {errorMessages.length > 0 && (
        <Alert severity="error">Please review and correct the highlighted fields below.</Alert>
      )}
      <ClientDetailsFieldsCard
        draft={state.draft}
        errors={state.errors}
        onChangeField={state.updateField}
        onEmailBlur={() => void state.handleEmailBlur()}
      />
      <EmiratesIdDropzoneCard
        fileName={state.draft.emiratesIdFileName}
        attached={state.attached}
        error={state.errors.emiratesIdFileName}
        onSelectFile={state.handleSelectFile}
      />
      <Stack direction="row" justifyContent="space-between" data-testid="footer_action_bar_1">
        <Button variant="outlined" data-testid="upload_file_button" onClick={state.handleUploadClick}>
          Upload file
        </Button>
        <Button variant="contained" data-testid="next_step_button" onClick={() => void state.handleNext()}>
          Next step
        </Button>
      </Stack>
    </Stack>
  );
}

export { MoveInLocationDetailsStep as MoveInClientDetailsStep };
