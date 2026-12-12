import { useState } from 'react';
import { Alert, Button, Stack, Step, StepLabel, Stepper } from '@mui/material';
import { MoveInConfirmationModals } from './MoveInConfirmationModals';
import { CcbLifecycleTracker, ConfirmationSummarySections } from './MoveInReviewSections';
import {
  DEFAULT_MOVE_IN_SUMMARY,
  buildCcbMoveInCasePayload,
  buildOtpDispatchPayload,
  validateConfirmationSummary,
  type CcbMoveInCasePayload,
  type CcbWorkflowStage,
  type ConfirmationModalKind,
  type MoveInConfirmationSummary,
  type OtpDispatchPayload,
} from './moveInConfirmationModel';

export interface MoveInConfirmationStepProps {
  summary?: MoveInConfirmationSummary;
  initialStage?: CcbWorkflowStage;
  onNavigate?: (targetScreen: string) => void;
  onEditSection?: (stepCode: string, preserved: MoveInConfirmationSummary) => void;
  onCreateCase?: (payload: CcbMoveInCasePayload) => void;
  onDispatchOtp?: (payload: OtpDispatchPayload) => void;
}

function useConfirmationFlow(props: Required<Pick<MoveInConfirmationStepProps, 'summary' | 'initialStage' | 'onNavigate'>> & Pick<MoveInConfirmationStepProps, 'onEditSection' | 'onCreateCase' | 'onDispatchOtp'>) {
  const [activeModal, setActiveModal] = useState<ConfirmationModalKind | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [stage, setStage] = useState<CcbWorkflowStage>(props.initialStage);
  const [readyForPayment, setReadyForPayment] = useState(false);

  function handleSendRequest() {
    const nextErrors = validateConfirmationSummary(props.summary);
    setErrors(nextErrors);
    if (nextErrors.length > 0) return;
    props.onCreateCase?.(buildCcbMoveInCasePayload(props.summary));
    props.onDispatchOtp?.(buildOtpDispatchPayload(props.summary));
    setStage('Created');
    setActiveModal('OTP_AUTHENTICATION_MODAL');
  }

  function handleVerifyOtp(code: string) {
    if (!/^\d{6}$/.test(code.trim())) {
      setErrors(['Enter a valid 6-digit numeric OTP code.']);
      return;
    }
    setErrors([]);
    setStage('Waiting for Payment');
    setReadyForPayment(true);
    setActiveModal(null);
  }

  function handleEditStep(stepCode: string) {
    props.onEditSection?.(stepCode, props.summary);
    props.onNavigate(stepCode);
  }

  return { activeModal, setActiveModal, errors, stage, readyForPayment, handleSendRequest, handleVerifyOtp, handleEditStep };
}

export function MoveInConfirmationStep({
  summary = DEFAULT_MOVE_IN_SUMMARY,
  initialStage = 'Created',
  onNavigate = () => undefined,
  onEditSection,
  onCreateCase,
  onDispatchOtp,
}: MoveInConfirmationStepProps) {
  const flow = useConfirmationFlow({ summary, initialStage, onNavigate, onEditSection, onCreateCase, onDispatchOtp });

  return (
    <Stack spacing={3}>
      <Stepper activeStep={3}>
        <Step><StepLabel>Client Details</StepLabel></Step>
        <Step><StepLabel>Location Details</StepLabel></Step>
        <Step><StepLabel>Create User</StepLabel></Step>
        <Step><StepLabel>Confirmation</StepLabel></Step>
      </Stepper>
      {flow.errors.length > 0 && <Alert severity="error">{flow.errors.join(' ')}</Alert>}
      <ConfirmationSummarySections summary={summary} onEditStep={flow.handleEditStep} />
      <CcbLifecycleTracker currentStage={flow.stage} readyForPayment={flow.readyForPayment} securityDepositAed={summary.securityDepositAed} />
      <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={1} data-testid="footer_action_bar_1">
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" data-testid="confirmation_previous_step_button" onClick={() => onNavigate('MOVE_IN_CREATE_USER_STEP')}>
            Previous step
          </Button>
          <Button variant="outlined" data-testid="crm_note_1_preview_button" onClick={() => flow.setActiveModal('TENANCY_DOCUMENT_PREVIEW_MODAL')}>
            Preview
          </Button>
          <Button variant="outlined" color="error" data-testid="exit_cancel_button" onClick={() => flow.setActiveModal('MOVE_IN_EXIT_CONFIRMATION_MODAL')}>
            Exit / Cancel
          </Button>
        </Stack>
        <Button variant="contained" data-testid="send_request_button" onClick={flow.handleSendRequest}>
          Send request
        </Button>
      </Stack>
      <MoveInConfirmationModals
        activeModal={flow.activeModal}
        summary={summary}
        onVerifyOtp={flow.handleVerifyOtp}
        onConfirmExit={() => {
          flow.setActiveModal(null);
          onNavigate('PUBLIC_LANDING_PAGE');
        }}
        onClose={() => flow.setActiveModal(null)}
      />
    </Stack>
  );
}
