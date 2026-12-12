import { fireEvent, render, screen } from '@testing-library/react';
import { PortfolioAccountLinkingModal } from '../PortfolioAccountLinkingModal';

describe('SECP-45 Portfolio Account Linking Modal', () => {
  it('[SCN_UI_BLOCK_1] Renders main_form_1 Link Gas Account with Gas Account ID and Mobile OTP inputs', () => {
    render(<PortfolioAccountLinkingModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.textContent).toContain('Gas Account ID');
    expect(form.textContent).toContain('Mobile OTP');
  });

  it('[SCN_UI_BLOCK_2] Renders footer_action_bar_1 with Send OTP, Link Account, and Cancel buttons', () => {
    render(<PortfolioAccountLinkingModal open />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('Send OTP');
    expect(bar.textContent).toContain('Link Account');
    expect(bar.textContent).toContain('Cancel');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation errors when submitting empty Gas Account ID or Mobile OTP', () => {
    const onLinkAccount = jest.fn();
    render(<PortfolioAccountLinkingModal open onLinkAccount={onLinkAccount} />);
    fireEvent.click(screen.getByTestId('verify_and_link_button'));
    expect(screen.getByTestId('gas_account_id_input').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByTestId('linking_otp_input').getAttribute('aria-invalid')).toBe('true');
    expect(onLinkAccount).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Link Account with valid Gas Account ID and OTP stays in PORTFOLIO_ACCOUNT_LINKING_MODAL', () => {
    const onNavigate = jest.fn();
    const onLinkAccount = jest.fn();
    render(
      <PortfolioAccountLinkingModal
        open
        onNavigate={onNavigate}
        onLinkAccount={onLinkAccount}
      />,
    );
    fireEvent.change(screen.getByTestId('gas_account_id_input'), { target: { value: '1000789012' } });
    fireEvent.change(screen.getByTestId('linking_otp_input'), { target: { value: '482910' } });
    fireEvent.click(screen.getByTestId('verify_and_link_button'));
    expect(onLinkAccount).toHaveBeenCalledWith({ gasAccountId: '1000789012', otp: '482910' });
    expect(onNavigate).toHaveBeenCalledWith('PORTFOLIO_ACCOUNT_LINKING_MODAL');
    expect(screen.getByTestId('link-success-banner')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_2] Clicking Cancel closes modal returning to CUSTOMER_DASHBOARD_SCREEN', () => {
    const onClose = jest.fn();
    render(<PortfolioAccountLinkingModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('cancel_button'));
    expect(onClose).toHaveBeenCalledWith('CUSTOMER_DASHBOARD_SCREEN');
  });

  it('[SCN_UI_TRANSITION_3] Clicking Send OTP dispatches linking OTP and preserves PORTFOLIO_ACCOUNT_LINKING_MODAL', () => {
    const onNavigate = jest.fn();
    const onSendOtp = jest.fn();
    render(
      <PortfolioAccountLinkingModal
        open
        onNavigate={onNavigate}
        onSendOtp={onSendOtp}
      />,
    );
    fireEvent.change(screen.getByTestId('gas_account_id_input'), { target: { value: '1000789012' } });
    fireEvent.click(screen.getByTestId('send_linking_otp_button'));
    expect(onSendOtp).toHaveBeenCalledWith('1000789012');
    expect(onNavigate).toHaveBeenCalledWith('PORTFOLIO_ACCOUNT_LINKING_MODAL');
    expect(screen.getByTestId('linking-otp-dispatched')).toBeTruthy();
  });
});
