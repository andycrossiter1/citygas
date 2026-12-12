import { fireEvent, render, screen } from '@testing-library/react';
import { MoveInConfirmationStep } from '../MoveInConfirmationStep';
import {
  CCB_WORKFLOW_STAGES,
  DEFAULT_MOVE_IN_SUMMARY,
} from '../moveInConfirmationModel';

describe('SECP-35 Move In - Confirmation Step', () => {
  it('[SCN_UI_BLOCK_1] Renders wizard_summary Confirmation with Step 1, 2, and 3 client & premise labels', () => {
    render(<MoveInConfirmationStep />);
    const summary = screen.getByTestId('stepper_wizard_summary_1');
    for (const label of [
      'Client type',
      'Full Name',
      'Email',
      'Mobile Number',
      'Landline Phone Number (Optional)',
      'Nationality',
      'Emirates ID',
      'Emirates ID Copy',
    ]) {
      expect(summary.textContent).toContain(label);
    }
  });

  it('[SCN_UI_BLOCK_2] Renders footer_action_bar_1 with Preview, Previous step, Exit / Cancel, and Send request', () => {
    render(<MoveInConfirmationStep />);
    const footer = screen.getByTestId('footer_action_bar_1');
    expect(footer.textContent).toContain('Preview');
    expect(footer.textContent).toContain('Previous step');
    expect(footer.textContent).toContain('Exit / Cancel');
    expect(footer.textContent).toContain('Send request');
  });

  it('[SCN_UI_VALIDATION_1] Blocks submission and shows validation error when required confirmation data is incomplete', () => {
    const onCreateCase = jest.fn();
    render(
      <MoveInConfirmationStep
        summary={{ ...DEFAULT_MOVE_IN_SUMMARY, fullName: '', isTermsAccepted: false }}
        onCreateCase={onCreateCase}
      />,
    );
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByTestId('modal-OTP_AUTHENTICATION_MODAL')).toBeNull();
    expect(onCreateCase).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Previous step navigates to MOVE_IN_CREATE_USER_STEP', () => {
    const onNavigate = jest.fn();
    render(<MoveInConfirmationStep onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('confirmation_previous_step_button'));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_CREATE_USER_STEP');
  });

  it('[SCN_UI_TRANSITION_2] Clicking Send request opens OTP_AUTHENTICATION_MODAL', () => {
    render(<MoveInConfirmationStep />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(screen.getByTestId('modal-OTP_AUTHENTICATION_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_3] Clicking Preview opens TENANCY_DOCUMENT_PREVIEW_MODAL', () => {
    render(<MoveInConfirmationStep />);
    fireEvent.click(screen.getByTestId('crm_note_1_preview_button'));
    expect(screen.getByTestId('modal-TENANCY_DOCUMENT_PREVIEW_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_4] Clicking Exit / Cancel opens MOVE_IN_EXIT_CONFIRMATION_MODAL', () => {
    render(<MoveInConfirmationStep />);
    fireEvent.click(screen.getByTestId('exit_cancel_button'));
    expect(screen.getByTestId('modal-MOVE_IN_EXIT_CONFIRMATION_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_RULE_1] Transitions application to Ready for Payment upon CC&B validation and security deposit calculation', () => {
    render(<MoveInConfirmationStep />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    fireEvent.change(screen.getByLabelText(/6-Digit OTP Code/i), { target: { value: '482910' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify OTP/i }));
    expect(screen.getByTestId('ccb-workflow-tracker').textContent).toContain('Ready for Payment');
    expect(screen.getByTestId('ccb-workflow-tracker').textContent).toContain('AED 1000.00');
  });

  it('[SCN_UI_RULE_2] References Azure Blob Storage URIs in the CC&B Move-In service payload', () => {
    const onCreateCase = jest.fn();
    render(<MoveInConfirmationStep onCreateCase={onCreateCase} />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(onCreateCase).toHaveBeenCalledWith(
      expect.objectContaining({
        documentUris: expect.arrayContaining([
          expect.stringMatching(/^https:\/\/blob\.adnoc\.ae\//),
        ]),
      }),
    );
  });

  it('[SCN_UI_RULE_3] Aggregates Step 1, Step 2, and Step 3 into an immutable read-only review layout', () => {
    render(<MoveInConfirmationStep />);
    const summary = screen.getByTestId('stepper_wizard_summary_1');
    expect(summary.textContent).toContain(DEFAULT_MOVE_IN_SUMMARY.fullName);
    expect(summary.textContent).toContain(DEFAULT_MOVE_IN_SUMMARY.area);
    expect(summary.textContent).toContain(DEFAULT_MOVE_IN_SUMMARY.username);
    expect(summary.querySelectorAll('input').length).toBe(0);
  });

  it('[SCN_UI_RULE_4] Move-In submission creates a CC&B Case record with type Move In linking details, premise ID, and payment status', () => {
    const onCreateCase = jest.fn();
    render(<MoveInConfirmationStep onCreateCase={onCreateCase} />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(onCreateCase).toHaveBeenCalledWith(
      expect.objectContaining({
        caseType: 'Move In',
        premiseId: DEFAULT_MOVE_IN_SUMMARY.premiseId,
        customerEmail: DEFAULT_MOVE_IN_SUMMARY.email,
        initialPaymentStatus: 'Pending',
      }),
    );
  });

  it('[SCN_UI_RULE_5] Displays all 7 CC&B workflow status stages from Created to Completed', () => {
    render(<MoveInConfirmationStep />);
    const tracker = screen.getByTestId('ccb-workflow-tracker');
    for (const stage of CCB_WORKFLOW_STAGES) {
      expect(tracker.textContent).toContain(stage);
    }
  });

  it('[SCN_UI_RULE_6] Generates CC&B case in Created state immediately upon customer submission', () => {
    const onCreateCase = jest.fn();
    render(<MoveInConfirmationStep onCreateCase={onCreateCase} />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(onCreateCase).toHaveBeenCalledWith(expect.objectContaining({ statusStage: 'Created' }));
  });

  it('[SCN_UI_RULE_7] Triggers OTP authentication modal when customer clicks Send request', () => {
    const onDispatchOtp = jest.fn();
    render(<MoveInConfirmationStep onDispatchOtp={onDispatchOtp} />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(onDispatchOtp).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('modal-OTP_AUTHENTICATION_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_RULE_8] Dispatches 6-digit numeric OTP to both customer email and UAE mobile number', () => {
    const onDispatchOtp = jest.fn();
    render(<MoveInConfirmationStep onDispatchOtp={onDispatchOtp} />);
    fireEvent.click(screen.getByTestId('send_request_button'));
    expect(onDispatchOtp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: DEFAULT_MOVE_IN_SUMMARY.email,
        mobileNumber: DEFAULT_MOVE_IN_SUMMARY.mobileNumber,
        otpLength: 6,
        channels: ['email', 'sms'],
      }),
    );
  });

  it('[SCN_UI_RULE_9] Clicking Change next to a section navigates to that step while preserving entered values', () => {
    const onNavigate = jest.fn();
    const onEditSection = jest.fn();
    render(<MoveInConfirmationStep onNavigate={onNavigate} onEditSection={onEditSection} />);
    fireEvent.click(screen.getByTestId('change-section-location'));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_LOCATION_DETAILS_STEP');
    expect(onEditSection).toHaveBeenCalledWith('MOVE_IN_LOCATION_DETAILS_STEP', DEFAULT_MOVE_IN_SUMMARY);
  });

  it('[SCN_UI_RULE_10] Reflects Under Verification stage for staff document and lease validity review', () => {
    render(<MoveInConfirmationStep initialStage="Under Verification" />);
    expect(screen.getByTestId('current-ccb-stage').textContent).toContain('Under Verification');
  });
});
