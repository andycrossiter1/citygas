import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicLandingPage } from '../PublicLandingPage';
import {
  DEFAULT_AUTHENTICATED_SESSION,
  DEFAULT_GUEST_ACCOUNT,
} from '../landingModel';

describe('SECP-46 ADNOC City Gas Portal Landing Page', () => {
  it('[SCN_UI_BLOCK_1] Renders hero_banner with Dedicated Customer Service headline and 24/7 subheadline', () => {
    render(<PublicLandingPage />);
    const hero = screen.getByTestId('main_hero_banner_1');
    expect(hero.textContent).toContain('Dedicated Customer Service');
    expect(hero.textContent).toContain('Ready to support, 24 hours a day, 7 days a week');
  });

  it('[SCN_UI_BLOCK_2] Renders choice_deck with Sign up, Activate account, Log in, and Quick pay cards', () => {
    render(<PublicLandingPage />);
    const deck = screen.getByTestId('main_choice_deck_1');
    expect(deck.textContent).toContain('Sign up');
    expect(deck.textContent).toContain('Activate account');
    expect(deck.textContent).toContain('Log in');
    expect(deck.textContent).toContain('Quick pay');
  });

  it('[SCN_UI_TRANSITION_1] Clicking Activate account navigates to CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP', () => {
    const onNavigate = jest.fn();
    render(<PublicLandingPage onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('activate_account_card_button'));
    expect(onNavigate).toHaveBeenCalledWith('CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP');
  });

  it('[SCN_UI_TRANSITION_2] Clicking Terms and Conditions navigates to TERMS_AND_CONDITIONS_SCREEN', () => {
    const onNavigate = jest.fn();
    render(<PublicLandingPage onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: /Terms and Conditions/i }));
    expect(onNavigate).toHaveBeenCalledWith('TERMS_AND_CONDITIONS_SCREEN');
  });

  it('[SCN_UI_TRANSITION_3] Clicking Sign up opens SIGN_UP_CHOICE_MODAL', () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('sign_up_card_button'));
    expect(screen.getByTestId('modal-SIGN_UP_CHOICE_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_4] Clicking FAQ navigates to FAQ_SCREEN', () => {
    const onNavigate = jest.fn();
    render(<PublicLandingPage onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: /Frequently Asked Questions|FAQ/i }));
    expect(onNavigate).toHaveBeenCalledWith('FAQ_SCREEN');
  });

  it('[SCN_UI_TRANSITION_5] Clicking Log in opens SIGN_IN_MODAL', () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('log_in_card_button'));
    expect(screen.getByTestId('modal-SIGN_IN_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_6] Clicking Quick pay opens QUICK_PAY_MODAL', () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    expect(screen.getByTestId('modal-QUICK_PAY_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_TRANSITION_7] Clicking Contact us keeps user on current_screen with inline support details', () => {
    const onNavigate = jest.fn();
    render(<PublicLandingPage onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: /Contact us/i }));
    expect(onNavigate).toHaveBeenCalledWith('current_screen');
    expect(screen.getByTestId('contact-us-panel')).toBeTruthy();
  });

  it('[SCN_UI_RULE_1] Settlement updates balance to AED 0.00, appends PAYMENT_HISTORY, and shows Download Receipt', async () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: DEFAULT_GUEST_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    await waitFor(() => expect(screen.getByLabelText(/Payment Amount/i)).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Pay/i }));
    await waitFor(() => expect(screen.getByTestId('payment-confirmation')).toBeTruthy());
    expect(screen.getByTestId('payment-confirmation').textContent).toContain('AED 0.00');
    expect(screen.getByRole('button', { name: /Download Receipt/i })).toBeTruthy();
    expect(screen.getByTestId('payment-history-list').textContent).toContain('PAY-');
  });

  it('[SCN_UI_RULE_2] Quick Pay amount defaults to total balance due and supports custom amount entry', async () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: DEFAULT_GUEST_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    const amountInput = (await screen.findByLabelText(/Payment Amount/i)) as HTMLInputElement;
    expect(amountInput.value).toBe('425.50');
    fireEvent.change(amountInput, { target: { value: '125.50' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Pay/i }));
    await waitFor(() => expect(screen.getByTestId('payment-confirmation').textContent).toContain('AED 300.00'));
  });

  it('[SCN_UI_RULE_3] Clicking Next executes real-time CC&B account lookup query and rejects unknown accounts', async () => {
    const onLookupAccount = jest.fn().mockResolvedValue(null);
    render(<PublicLandingPage onLookupAccount={onLookupAccount} />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: '9999999999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    await waitFor(() => expect(onLookupAccount).toHaveBeenCalledWith('9999999999'));
    expect(screen.getByRole('alert').textContent).toMatch(/not found/i);
  });

  it('[SCN_UI_RULE_4] Header and footer expose customer care hotline 800 427 and emergency contact numbers', () => {
    render(<PublicLandingPage />);
    expect(screen.getByTestId('landing-header').textContent).toContain('800 427');
    expect(screen.getByTestId('landing-header').textContent).toContain('997');
    expect(screen.getByTestId('landing-footer').textContent).toContain('800 427');
  });

  it('[SCN_UI_RULE_5] Footer includes Terms and Conditions, Privacy Policy, and Feedback links', () => {
    render(<PublicLandingPage />);
    const footer = screen.getByTestId('landing-footer');
    expect(footer.textContent).toContain('Terms and Conditions');
    expect(footer.textContent).toContain('Privacy Policy');
    expect(footer.textContent).toContain('Feedback');
  });

  it('[SCN_UI_RULE_6] Rejects payment amounts less than or equal to AED 0.00', async () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: DEFAULT_GUEST_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    const amountInput = await screen.findByLabelText(/Payment Amount/i);
    fireEvent.change(amountInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Pay/i }));
    expect(screen.getByRole('alert').textContent).toMatch(/greater than AED 0\.00/i);
  });

  it('[SCN_UI_RULE_7] Allows guest balance lookup by Premise ID without UAE PASS or login credentials', async () => {
    render(<PublicLandingPage session={null} />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: DEFAULT_GUEST_ACCOUNT.premiseId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    await waitFor(() => expect(screen.getByTestId('quick-pay-account-summary')).toBeTruthy());
  });

  it('[SCN_UI_RULE_8] Displays outstanding balance, account identifier, and privacy-masked premise address', async () => {
    render(<PublicLandingPage />);
    fireEvent.click(screen.getByTestId('quick_pay_card_button'));
    fireEvent.change(screen.getByLabelText(/Premise ID or Account Number/i), {
      target: { value: DEFAULT_GUEST_ACCOUNT.accountNumber },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    const summary = await screen.findByTestId('quick-pay-account-summary');
    expect(summary.textContent).toContain('AED 425.50');
    expect(summary.textContent).toContain(DEFAULT_GUEST_ACCOUNT.gasAccountId);
    expect(summary.textContent).toContain('***');
    expect(summary.textContent).not.toContain('Apt 1204');
  });

  it('[SCN_UI_RULE_9] Authenticated Move In bypasses MOVE_IN_CREATE_USER and MOVE_IN_CLIENT_DETAILS steps', () => {
    const onNavigate = jest.fn();
    render(<PublicLandingPage session={DEFAULT_AUTHENTICATED_SESSION} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('authenticated-move-in-button'));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_PREMISE_DETAILS_STEP');
    expect(onNavigate).not.toHaveBeenCalledWith('MOVE_IN_CREATE_USER');
    expect(onNavigate).not.toHaveBeenCalledWith('MOVE_IN_CLIENT_DETAILS');
  });

  it('[SCN_UI_RULE_10] Automatically populates UserId, Full Name, Emirates ID, Email, and Mobile from verified session', () => {
    render(<PublicLandingPage session={DEFAULT_AUTHENTICATED_SESSION} />);
    const panel = screen.getByTestId('verified-session-identity');
    expect(panel.textContent).toContain(DEFAULT_AUTHENTICATED_SESSION.userId);
    expect(panel.textContent).toContain(DEFAULT_AUTHENTICATED_SESSION.fullName);
    expect(panel.textContent).toContain(DEFAULT_AUTHENTICATED_SESSION.emiratesId);
    expect(panel.textContent).toContain(DEFAULT_AUTHENTICATED_SESSION.email);
    expect(panel.textContent).toContain(DEFAULT_AUTHENTICATED_SESSION.mobileNumber);
  });
});
