import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PaymentDetailsModal } from '../PaymentDetailsModal';
import { DEFAULT_PAYMENT_ACCOUNT } from '../paymentDetailsModel';

describe('SECP-40 Payment Details & Magnati Gateway Modal', () => {
  it('[SCN_UI_BLOCK_1] Renders main_entity_card_1 LinkedAccount with Account ID and live Balance', () => {
    render(<PaymentDetailsModal open />);
    const card = screen.getByTestId('main_entity_card_1');
    expect(card.textContent).toContain('LinkedAccount');
    expect(card.textContent).toContain('Account ID');
    expect(card.textContent).toContain(DEFAULT_PAYMENT_ACCOUNT.gasAccountId);
    expect(card.textContent).toContain('Balance');
    expect(card.textContent).toContain('AED 425.50');
  });

  it('[SCN_UI_BLOCK_2] Renders main_form_1 Payment Details with Payment amount input', () => {
    render(<PaymentDetailsModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.textContent).toContain('Payment Details');
    expect(form.textContent).toContain('Payment amount');
  });

  it('[SCN_UI_BLOCK_3] Renders footer_action_bar_1 with close X and Pay/Add Balance buttons', () => {
    render(<PaymentDetailsModal open />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('✕');
    expect(bar.textContent).toContain('Pay/Add Balance');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation error when payment amount is empty', async () => {
    const onInitiatePayment = jest.fn();
    render(<PaymentDetailsModal open onInitiatePayment={onInitiatePayment} />);
    fireEvent.change(screen.getByTestId('payment_amount_input'), { target: { value: '' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    expect(screen.getByTestId('payment_amount_input').getAttribute('aria-invalid')).toBe('true');
    expect(onInitiatePayment).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Pay/Add Balance initiates external Magnati handoff on current_screen', async () => {
    const onInitiatePayment = jest.fn().mockResolvedValue({
      status: 'settled',
      reference: 'MAG-REF-9001',
      webhookVerified: true,
      storageQueue: 'citygas-payment-settlements',
    });
    render(<PaymentDetailsModal open onInitiatePayment={onInitiatePayment} />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    await waitFor(() => expect(onInitiatePayment).toHaveBeenCalledTimes(1));
  });

  it('[SCN_UI_TRANSITION_2] Clicking ✕ closes modal returning to QUICK_PAY_MODAL', () => {
    const onClose = jest.fn();
    render(<PaymentDetailsModal open onClose={onClose} />);
    fireEvent.click(screen.getByTestId('close_modal_button'));
    expect(onClose).toHaveBeenCalledWith('QUICK_PAY_MODAL');
  });

  it('[SCN_UI_RULE_1] Settlement updates balance to AED 0.00, appends PAYMENT_HISTORY, and shows Download Receipt', async () => {
    render(<PaymentDetailsModal open />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const receipt = await screen.findByTestId('payment-settlement-receipt');
    expect(receipt.textContent).toContain('AED 0.00');
    expect(screen.getByRole('button', { name: /Download Receipt/i })).toBeTruthy();
    expect(screen.getByTestId('payment-history-panel').textContent).toContain('MAG-');
  });

  it('[SCN_UI_RULE_2] Does not collect or store raw card numbers or CVVs in DOM', () => {
    render(<PaymentDetailsModal open />);
    const form = screen.getByTestId('main_form_1');
    expect(form.querySelectorAll('input').length).toBe(1);
    expect(form.textContent).not.toMatch(/CVV|Card Number/i);
  });

  it('[SCN_UI_RULE_3] Defaults to total outstanding balance and supports custom partial amount >= AED 1.00', async () => {
    render(<PaymentDetailsModal open />);
    const input = screen.getByTestId('payment_amount_input') as HTMLInputElement;
    expect(input.value).toBe('425.50');
    fireEvent.change(input, { target: { value: '125.50' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const receipt = await screen.findByTestId('payment-settlement-receipt');
    expect(receipt.textContent).toContain('AED 300.00');
  });

  it('[SCN_UI_RULE_4] Generates unique merchant Order ID for FAB Magnati gateway handoff', async () => {
    const onInitiatePayment = jest.fn().mockResolvedValue({
      status: 'settled',
      reference: 'MAG-REF-1',
      webhookVerified: true,
      storageQueue: 'citygas-payment-settlements',
    });
    render(<PaymentDetailsModal open onInitiatePayment={onInitiatePayment} />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    await waitFor(() => expect(onInitiatePayment).toHaveBeenCalledTimes(1));
    expect(onInitiatePayment.mock.calls[0][0].merchantOrderId).toMatch(/^ORD-MAG-/);
  });

  it('[SCN_UI_RULE_5] Logs error code to audit report on declined transaction and renders Retry option', async () => {
    const onAuditFailure = jest.fn();
    const onInitiatePayment = jest.fn().mockResolvedValue({
      status: 'declined',
      errorCode: 'MAG_51_INSUFFICIENT_FUNDS',
      message: 'Issuer declined transaction.',
    });
    render(
      <PaymentDetailsModal
        open
        onInitiatePayment={onInitiatePayment}
        onAuditFailure={onAuditFailure}
      />,
    );
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    await waitFor(() => expect(onAuditFailure).toHaveBeenCalledWith(expect.objectContaining({ errorCode: 'MAG_51_INSUFFICIENT_FUNDS' })));
    expect(screen.getByRole('button', { name: /Retry Payment/i })).toBeTruthy();
  });

  it('[SCN_UI_RULE_6] Displays PCI-DSS hosted redirect boundary notice confirming Magnati card handling', () => {
    render(<PaymentDetailsModal open />);
    expect(screen.getByTestId('pci-dss-boundary-notice').textContent).toMatch(/Magnati.*no card numbers/i);
  });

  it('[SCN_UI_RULE_7] Enforces minimum payment threshold of AED 1.00', () => {
    render(<PaymentDetailsModal open />);
    fireEvent.change(screen.getByTestId('payment_amount_input'), { target: { value: '0.50' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    expect(screen.getByText(/minimum.*AED 1\.00/i)).toBeTruthy();
  });

  it('[SCN_UI_RULE_8] Rejects payment amounts less than or equal to AED 0.00', () => {
    render(<PaymentDetailsModal open />);
    fireEvent.change(screen.getByTestId('payment_amount_input'), { target: { value: '0' } });
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    expect(screen.getByText(/greater than AED 0\.00/i)).toBeTruthy();
  });

  it('[SCN_UI_RULE_9] Initiates FAB Magnati session with orderId, amount, currency AED, and return URLs', async () => {
    const onInitiatePayment = jest.fn().mockResolvedValue({
      status: 'settled',
      reference: 'MAG-REF-9',
      webhookVerified: true,
      storageQueue: 'citygas-payment-settlements',
    });
    render(<PaymentDetailsModal open onInitiatePayment={onInitiatePayment} />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    await waitFor(() =>
      expect(onInitiatePayment).toHaveBeenCalledWith(
        expect.objectContaining({
          currency: 'AED',
          amount: 425.5,
          returnUrl: expect.stringContaining('/payments/callback'),
          cancelUrl: expect.stringContaining('/payments/cancel'),
        }),
      ),
    );
  });

  it('[SCN_UI_RULE_10] Enforces IP-whitelisted and signature-verified webhook confirmation before settlement', async () => {
    const onInitiatePayment = jest.fn().mockResolvedValue({
      status: 'settled',
      reference: 'MAG-REF-10',
      webhookVerified: false,
      storageQueue: 'citygas-payment-settlements',
    });
    render(<PaymentDetailsModal open onInitiatePayment={onInitiatePayment} />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/signature verification/i);
  });

  it('[SCN_UI_RULE_11] Records Azure Storage Queue decoupling metadata on validated settlement payload', async () => {
    render(<PaymentDetailsModal open />);
    fireEvent.click(screen.getByTestId('pay_add_balance_button'));
    const receipt = await screen.findByTestId('payment-settlement-receipt');
    expect(receipt.textContent).toContain('citygas-payment-settlements');
  });

  it('[SCN_UI_RULE_12] Pre-populates account balance retrieved live from Oracle CC&B', () => {
    render(
      <PaymentDetailsModal
        open
        account={{ ...DEFAULT_PAYMENT_ACCOUNT, gasAccountId: '1000999888', finalBalance: 712.25 }}
      />,
    );
    expect(screen.getByTestId('main_entity_card_1').textContent).toContain('AED 712.25');
    expect((screen.getByTestId('payment_amount_input') as HTMLInputElement).value).toBe('712.25');
  });
});
