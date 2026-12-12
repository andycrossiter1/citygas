import { fireEvent, render, screen } from '@testing-library/react';
import { PasswordRecoveryModal } from '../PasswordRecoveryModal';

function fillValidReset() {
  fireEvent.change(screen.getByLabelText(/Username or Email/i), {
    target: { value: 'ahmed.almansoori@adnocdistribution.ae' },
  });
  fireEvent.change(screen.getByLabelText(/One-Time Password/i), {
    target: { value: '482910' },
  });
  fireEvent.change(screen.getByLabelText(/^New Password/i), {
    target: { value: 'StrongGas#2026' },
  });
  fireEvent.change(screen.getByLabelText(/Confirm New Password/i), {
    target: { value: 'StrongGas#2026' },
  });
}

describe('SECP-39 Self-Service Password Recovery Modal', () => {
  it('[SCN_UI_BLOCK_1] Renders main_form_1 Reset Password with all 4 credential recovery inputs', () => {
    render(<PasswordRecoveryModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.textContent).toContain('Username or Email');
    expect(form.textContent).toContain('One-Time Password (OTP)');
    expect(form.textContent).toContain('New Password');
    expect(form.textContent).toContain('Confirm New Password');
  });

  it('[SCN_UI_BLOCK_2] Renders footer_action_bar_1 with Send OTP, Reset Password, and Cancel buttons', () => {
    render(<PasswordRecoveryModal open />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('Send OTP');
    expect(bar.textContent).toContain('Reset Password');
    expect(bar.textContent).toContain('Cancel');
  });

  it('[SCN_UI_VALIDATION_1] Displays validation errors when required fields are empty or passwords mismatch', () => {
    const onNavigate = jest.fn();
    render(<PasswordRecoveryModal open onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('reset_password_button'));
    expect(screen.getByLabelText(/Username or Email/i).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText(/One-Time Password/i).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText(/^New Password/i).getAttribute('aria-invalid')).toBe('true');
    expect(onNavigate).not.toHaveBeenCalled();

    fillValidReset();
    fireEvent.change(screen.getByLabelText(/Confirm New Password/i), {
      target: { value: 'Different#2026' },
    });
    fireEvent.click(screen.getByTestId('reset_password_button'));
    expect(screen.getByText(/must match/i)).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Send OTP stays in PASSWORD_RECOVERY_MODAL and dispatches OTP', () => {
    const onNavigate = jest.fn();
    const onRequestOtp = jest.fn();
    render(<PasswordRecoveryModal open onNavigate={onNavigate} onRequestOtp={onRequestOtp} />);
    fireEvent.change(screen.getByLabelText(/Username or Email/i), {
      target: { value: 'ahmed.almansoori@adnocdistribution.ae' },
    });
    fireEvent.click(screen.getByTestId('request_otp_button'));
    expect(onRequestOtp).toHaveBeenCalledWith('ahmed.almansoori@adnocdistribution.ae');
    expect(onNavigate).toHaveBeenCalledWith('PASSWORD_RECOVERY_MODAL');
    expect(screen.getByTestId('otp-sent-banner')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_2] Clicking Reset Password with valid payload navigates to SIGN_IN_MODAL', () => {
    const onNavigate = jest.fn();
    const onResetPassword = jest.fn();
    render(<PasswordRecoveryModal open onNavigate={onNavigate} onResetPassword={onResetPassword} />);
    fillValidReset();
    fireEvent.click(screen.getByTestId('reset_password_button'));
    expect(onResetPassword).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'ahmed.almansoori@adnocdistribution.ae',
        otp: '482910',
      }),
    );
    expect(onNavigate).toHaveBeenCalledWith('SIGN_IN_MODAL');
  });

  it('[SCN_UI_TRANSITION_3] Clicking Cancel closes modal returning to SIGN_IN_MODAL', () => {
    const onClose = jest.fn();
    render(<PasswordRecoveryModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('cancel_recovery_button'));
    expect(onClose).toHaveBeenCalledWith('SIGN_IN_MODAL');
  });

  it('[SCN_UI_RULE_1] Enforces password complexity: >=8 chars, uppercase, digit, and special character', () => {
    const onNavigate = jest.fn();
    render(<PasswordRecoveryModal open onNavigate={onNavigate} />);
    fillValidReset();
    fireEvent.change(screen.getByLabelText(/^New Password/i), { target: { value: 'weakpass' } });
    fireEvent.change(screen.getByLabelText(/Confirm New Password/i), { target: { value: 'weakpass' } });
    fireEvent.click(screen.getByTestId('reset_password_button'));
    expect(screen.getByText(/at least 8 characters.*uppercase.*digit.*special/i)).toBeTruthy();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_RULE_2] Supports initiating password recovery with Gas Account ID or Email Address', () => {
    const onRequestOtp = jest.fn();
    render(<PasswordRecoveryModal open onRequestOtp={onRequestOtp} />);
    fireEvent.change(screen.getByLabelText(/Username or Email/i), {
      target: { value: '1000789012' },
    });
    fireEvent.click(screen.getByTestId('request_otp_button'));
    expect(onRequestOtp).toHaveBeenCalledWith('1000789012');
  });
});
