import { fireEvent, render, screen } from '@testing-library/react';
import { OtpAuthenticationModal } from '../OtpAuthenticationModal';
import {
  DEFAULT_EXPECTED_EMAIL_OTP,
  DEFAULT_EXPECTED_MOBILE_OTP,
  DEFAULT_OTP_EMAIL,
  DEFAULT_OTP_MOBILE,
  SMS_GATEWAY_ENDPOINT,
  SMTP_RELAY_ENDPOINT,
} from '../otpAuthModel';

describe('SECP-38 Dual-Channel OTP Authentication Modal', () => {
  it('[SCN_UI_BLOCK_1] Renders main_form_1 Authentication with email/mobile OTP inputs and resend links', () => {
    render(<OtpAuthenticationModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.textContent).toContain('Enter OTP sent to Email');
    expect(form.textContent).toContain('Enter OTP sent to Mobile');
    expect(form.textContent).toContain(`Send again to ${DEFAULT_OTP_EMAIL}`);
    expect(form.textContent).toContain(`Send again to: ${DEFAULT_OTP_MOBILE}`);
  });

  it('[SCN_UI_BLOCK_2] Renders footer_action_bar_1 with Close Modal, Go back, and Authenticate buttons', () => {
    render(<OtpAuthenticationModal open />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('Close Modal');
    expect(bar.textContent).toContain('Go back');
    expect(bar.textContent).toContain('Authenticate');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation errors when submitting empty OTP inputs', () => {
    const onNavigate = jest.fn();
    render(<OtpAuthenticationModal open onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('authenticate_button'));
    expect(screen.getByLabelText(/Enter OTP sent to Email/i).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText(/Enter OTP sent to Mobile/i).getAttribute('aria-invalid')).toBe('true');
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking resend email link invokes external SMTP dispatch and stays on current_screen', () => {
    const onResendOtp = jest.fn();
    render(<OtpAuthenticationModal open onResendOtp={onResendOtp} />);
    fireEvent.click(screen.getByTestId('resend_email_otp_link'));
    expect(onResendOtp).toHaveBeenCalledWith(
      expect.objectContaining({ channel: 'email', target: DEFAULT_OTP_EMAIL, endpoint: SMTP_RELAY_ENDPOINT }),
    );
  });

  it('[SCN_UI_TRANSITION_2] Clicking Close Modal dismisses overlay returning to MOVE_IN_CONFIRMATION_STEP', () => {
    const onClose = jest.fn();
    render(<OtpAuthenticationModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('close_modal_button'));
    expect(onClose).toHaveBeenCalledWith('MOVE_IN_CONFIRMATION_STEP');
  });

  it('[SCN_UI_TRANSITION_3] Clicking Authenticate with valid OTPs navigates to MOVE_IN_CONFIRMATION_STEP', () => {
    const onNavigate = jest.fn();
    render(<OtpAuthenticationModal open onNavigate={onNavigate} />);
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Email/i), {
      target: { value: DEFAULT_EXPECTED_EMAIL_OTP },
    });
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Mobile/i), {
      target: { value: DEFAULT_EXPECTED_MOBILE_OTP },
    });
    fireEvent.click(screen.getByTestId('authenticate_button'));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_CONFIRMATION_STEP');
  });

  it('[SCN_UI_TRANSITION_4] Clicking Go back closes modal returning to MOVE_IN_CONFIRMATION_STEP', () => {
    const onClose = jest.fn();
    render(<OtpAuthenticationModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('go_back_button'));
    expect(onClose).toHaveBeenCalledWith('MOVE_IN_CONFIRMATION_STEP');
  });

  it('[SCN_UI_TRANSITION_5] Clicking resend mobile link invokes external SMS gateway dispatch and stays on current_screen', () => {
    const onResendOtp = jest.fn();
    render(<OtpAuthenticationModal open onResendOtp={onResendOtp} />);
    fireEvent.click(screen.getByTestId('resend_mobile_otp_link'));
    expect(onResendOtp).toHaveBeenCalledWith(
      expect.objectContaining({ channel: 'sms', target: DEFAULT_OTP_MOBILE, endpoint: SMS_GATEWAY_ENDPOINT }),
    );
  });

  it('[SCN_UI_RULE_1] Routes SMS OTP delivery through https://api.adnoc.ae/smsgateway/ via Azure APIM', () => {
    render(<OtpAuthenticationModal open />);
    expect(screen.getByTestId('otp-channel-meta').textContent).toContain(SMS_GATEWAY_ENDPOINT);
    expect(screen.getByTestId('otp-channel-meta').textContent).toContain('Azure APIM');
  });

  it('[SCN_UI_RULE_2] Highlights input with inline validation error when an incorrect OTP code is submitted', () => {
    render(<OtpAuthenticationModal open />);
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Email/i), { target: { value: '000000' } });
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Mobile/i), { target: { value: DEFAULT_EXPECTED_MOBILE_OTP } });
    fireEvent.click(screen.getByTestId('authenticate_button'));
    expect(screen.getByLabelText(/Enter OTP sent to Email/i).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText(/Incorrect email OTP code/i)).toBeTruthy();
  });

  it('[SCN_UI_RULE_3] Routes transactional email OTP via appsrelay.adnoc.ae on port 25', () => {
    render(<OtpAuthenticationModal open />);
    expect(screen.getByTestId('otp-channel-meta').textContent).toContain('appsrelay.adnoc.ae');
    expect(screen.getByTestId('otp-channel-meta').textContent).toContain('25');
  });

  it('[SCN_UI_RULE_4] Surfaces Move-In Confirmation & Review trigger context when opened', () => {
    render(<OtpAuthenticationModal open sourceScreen="MOVE_IN_CONFIRMATION_STEP" />);
    expect(screen.getByTestId('main_form_1').textContent).toContain('MOVE_IN_CONFIRMATION_STEP');
  });

  it('[SCN_UI_RULE_5] Dispatches 6-digit numeric OTP to both customer email and UAE mobile number', () => {
    const onResendOtp = jest.fn();
    render(<OtpAuthenticationModal open onResendOtp={onResendOtp} />);
    fireEvent.click(screen.getByTestId('resend_email_otp_link'));
    fireEvent.click(screen.getByTestId('resend_mobile_otp_link'));
    expect(onResendOtp).toHaveBeenNthCalledWith(1, expect.objectContaining({ otpLength: 6, channel: 'email' }));
    expect(onResendOtp).toHaveBeenNthCalledWith(2, expect.objectContaining({ otpLength: 6, channel: 'sms' }));
  });

  it('[SCN_UI_RULE_6] Rejects non-6-digit or non-numeric SMS and Email OTP codes', () => {
    render(<OtpAuthenticationModal open />);
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Email/i), { target: { value: '12AB56' } });
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Mobile/i), { target: { value: '1234' } });
    fireEvent.click(screen.getByTestId('authenticate_button'));
    expect(screen.getAllByText(/exactly 6 numeric digits/i).length).toBe(2);
  });

  it('[SCN_UI_RULE_7] Enforces active OTP validity window and blocks expired OTP submission', () => {
    const onNavigate = jest.fn();
    render(<OtpAuthenticationModal open isExpired onNavigate={onNavigate} />);
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Email/i), {
      target: { value: DEFAULT_EXPECTED_EMAIL_OTP },
    });
    fireEvent.change(screen.getByLabelText(/Enter OTP sent to Mobile/i), {
      target: { value: DEFAULT_EXPECTED_MOBILE_OTP },
    });
    fireEvent.click(screen.getByTestId('authenticate_button'));
    expect(screen.getByRole('alert').textContent).toMatch(/expired/i);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_RULE_8] Displays dual-channel dispatch confirmation across both SMS gateway and corporate SMTP', () => {
    render(<OtpAuthenticationModal open />);
    const meta = screen.getByTestId('otp-channel-meta').textContent ?? '';
    expect(meta).toContain(SMS_GATEWAY_ENDPOINT);
    expect(meta).toContain(SMTP_RELAY_ENDPOINT);
  });
});
