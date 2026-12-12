import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QuickPayModal } from '../QuickPayModal';
import { DEFAULT_QUICK_PAY_ACCOUNT } from '../quickPayModel';

describe('SECP-47 Guest Quick Pay Modal', () => {
  it('[SCN_UI_BLOCK_1] Renders main_form_1 Payment Details with Account ID field', () => {
    render(<QuickPayModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.textContent).toContain('Payment Details');
    expect(form.textContent).toContain('Account ID');
  });

  it('[SCN_UI_BLOCK_2] Renders main_prose_1 with ADNOC City Gas Quick Pay instruction text', () => {
    render(<QuickPayModal open />);
    expect(screen.getByTestId('main_prose_1').textContent).toContain(
      'If you want to use ADNOC City Gas Quick Pay we will need you to provide us with your Account ID',
    );
  });

  it('[SCN_UI_BLOCK_3] Renders footer_action_bar_1 with close X and Go to payment actions', () => {
    render(<QuickPayModal open />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('✕');
    expect(bar.textContent).toContain('Go to payment');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation error when submitting empty Account ID', async () => {
    render(<QuickPayModal open />);
    fireEvent.click(screen.getByTestId('go_to_payment_button'));
    expect(screen.getByTestId('account_id_input').getAttribute('aria-invalid')).toBe('true');
  });

  it('[SCN_UI_TRANSITION_1] Clicking ✕ closes modal returning to PUBLIC_LANDING_PAGE', () => {
    const onClose = jest.fn();
    render(<QuickPayModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('close_modal_button'));
    expect(onClose).toHaveBeenCalledWith('PUBLIC_LANDING_PAGE');
  });

  it('[SCN_UI_TRANSITION_2] Clicking Go to payment after lookup opens PAYMENT_DETAILS_MODAL', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByTestId('go_to_payment_button'));
    await waitFor(() => expect(screen.getByTestId('modal-PAYMENT_DETAILS_MODAL')).toBeTruthy());
  });

  it('[SCN_UI_RULE_1] Gateway settlement updates balance to AED 0.00, appends PAYMENT_HISTORY, and shows Download Receipt', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByTestId('go_to_payment_button'));
    await screen.findByTestId('modal-PAYMENT_DETAILS_MODAL');
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const receipt = await screen.findByTestId('payment-settlement-receipt');
    expect(receipt.textContent).toContain('AED 0.00');
    expect(screen.getByRole('button', { name: /Download Receipt/i })).toBeTruthy();
    expect(screen.getByTestId('payment-history-panel').textContent).toContain('MAG-');
  });

  it('[SCN_UI_RULE_2] Payment amount defaults to total balance due with optional custom amount entry', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByTestId('go_to_payment_button'));
    const amount = (await screen.findByTestId('payment_amount_input')) as HTMLInputElement;
    expect(amount.value).toBe('425.50');
    fireEvent.change(amount, { target: { value: '100.00' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const receipt = await screen.findByTestId('payment-settlement-receipt');
    expect(receipt.textContent).toContain('AED 325.50');
  });

  it('[SCN_UI_RULE_3] Clicking Next executes real-time CC&B API query and reports missing accounts', async () => {
    const onLookupAccount = jest.fn().mockResolvedValue(null);
    render(<QuickPayModal open onLookupAccount={onLookupAccount} />);
    fireEvent.change(screen.getByTestId('account_id_input'), { target: { value: '0000000000' } });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    await waitFor(() => expect(onLookupAccount).toHaveBeenCalledWith('0000000000'));
    expect(screen.getByRole('alert').textContent).toMatch(/not found/i);
  });

  it('[SCN_UI_RULE_4] Rejects payment amounts <= AED 0.00 in Payment Details handoff', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByTestId('go_to_payment_button'));
    const amount = await screen.findByTestId('payment_amount_input');
    fireEvent.change(amount, { target: { value: '0' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    expect(screen.getByText(/greater than AED 0\.00/i)).toBeTruthy();
  });

  it('[SCN_UI_RULE_5] Allows unauthenticated guest lookup by Premise ID without UAE PASS', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.premiseId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    await waitFor(() => expect(screen.getByTestId('guest-lookup-summary')).toBeTruthy());
  });

  it('[SCN_UI_RULE_6] Displays outstanding balance, account ID, and privacy-masked premise address', async () => {
    render(<QuickPayModal open />);
    fireEvent.change(screen.getByTestId('account_id_input'), {
      target: { value: DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));
    const summary = await screen.findByTestId('guest-lookup-summary');
    expect(summary.textContent).toContain('AED 425.50');
    expect(summary.textContent).toContain(DEFAULT_QUICK_PAY_ACCOUNT.gasAccountId);
    expect(summary.textContent).toContain('***');
    expect(summary.textContent).not.toContain('Apt 1204');
  });
});
