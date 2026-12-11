import { fireEvent, render, screen } from '@testing-library/react';
import { CustomerDashboardScreen } from '../CustomerDashboardScreen';
import {
  buildTaxInvoicePreview,
  createMerchantOrderId,
  DEFAULT_DASHBOARD_ACCOUNTS,
  DEFAULT_DASHBOARD_CUSTOMER,
  formatAedBalance,
  resolvePremiseStatus,
} from '../dashboardModel';

describe('SECP-28 [UI] Customer Dashboard (CUSTOMER_DASHBOARD_SCREEN)', () => {
  it('[SCN_UI_BLOCK_1] Renders Customer Profile card with grounded labels and values', () => {
    render(<CustomerDashboardScreen />);
    const card = screen.getByTestId('main_entity_card_1');
    for (const label of ['Customer Name', 'Emirates ID', 'Email', 'Phone Number', 'Mobile Number']) {
      expect(card.textContent).toContain(label);
    }
    expect(card.textContent).toContain(DEFAULT_DASHBOARD_CUSTOMER.full_name);
    expect(card.textContent).toContain(DEFAULT_DASHBOARD_CUSTOMER.emirates_id_number);
  });

  it('[SCN_UI_BLOCK_2] [SCN_UI_RULE_2] [SCN_UI_RULE_3] [SCN_UI_RULE_4] [SCN_UI_RULE_5] [SCN_UI_RULE_10] [SCN_UI_RULE_11] [SCN_UI_RULE_12] Renders LinkedAccount card, AED formatting, premise status, and multi-property switch', () => {
    render(<CustomerDashboardScreen />);
    const card = screen.getByTestId('main_entity_card_2');
    expect(card.textContent).toContain('Account ID');
    expect(card.textContent).toContain('Premise Address');
    expect(card.textContent).toContain('Account Balance');
    expect(card.textContent).toContain('1000789012');
    expect(card.textContent).toContain('147.00 AED');
    expect(card.textContent).toContain('Active');
    expect(card.textContent).toContain('CG-MTR-8823101');
    expect(card.textContent).toContain('2024-01-01');

    expect(formatAedBalance(0)).toBe('0.00 AED');
    expect(resolvePremiseStatus(DEFAULT_DASHBOARD_ACCOUNTS[0])).toBe('Active');
    expect(resolvePremiseStatus(DEFAULT_DASHBOARD_ACCOUNTS[1])).toBe('Pending Verification');

    fireEvent.click(screen.getByRole('button', { name: /1000789013/i }));
    expect(screen.getByTestId('main_entity_card_2').textContent).toContain('0.00 AED');
    expect(screen.getByTestId('main_entity_card_2').textContent).toContain('Pending Verification');
  });

  it('[SCN_UI_BLOCK_3] [SCN_UI_TRANSITION_1] [SCN_UI_TRANSITION_2] [SCN_UI_TRANSITION_5] Renders action bar and fires navigation transitions', () => {
    const onNavigate = jest.fn();
    render(<CustomerDashboardScreen onNavigate={onNavigate} />);
    const bar = screen.getByTestId('header_action_bar_1');
    for (const label of [
      'Download Bill',
      'Pay/Add Balance',
      'Request for move in',
      '+ Add Another Property',
      'Request Move-Out',
      'Schedule Appointment',
    ]) {
      expect(bar.textContent).toContain(label);
    }

    fireEvent.click(screen.getByRole('button', { name: 'Request for move in' }));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_CLIENT_DETAILS_STEP');

    fireEvent.click(screen.getByRole('button', { name: 'Request Move-Out' }));
    expect(onNavigate).toHaveBeenCalledWith('MOVE_OUT_PREMISE_SELECTION_STEP');

    fireEvent.click(screen.getByTestId('statement-nav-trigger'));
    expect(onNavigate).toHaveBeenCalledWith('STATEMENT_OF_ACCOUNT_SCREEN');
  });

  it('[SCN_UI_TRANSITION_3] [SCN_UI_TRANSITION_6] Opens appointment scheduling and portfolio account linking modals', () => {
    render(<CustomerDashboardScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Schedule Appointment' }));
    expect(screen.getByTestId('modal-FIELD_ENGINEER_APPOINTMENT_SCHEDULING_MODAL')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    fireEvent.click(screen.getByRole('button', { name: '+ Add Another Property' }));
    expect(screen.getByTestId('modal-PORTFOLIO_ACCOUNT_LINKING_MODAL')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  });

  it('[SCN_UI_TRANSITION_4] [SCN_UI_RULE_7] [SCN_UI_RULE_8] Opens PAYMENT_DETAILS_MODAL with default balance, custom amount, and merchant Order ID', () => {
    render(<CustomerDashboardScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Pay/Add Balance' }));

    const dialog = screen.getByTestId('modal-PAYMENT_DETAILS_MODAL');
    const amountInput = screen.getByLabelText('Payment Amount (AED)') as HTMLInputElement;
    expect(amountInput.value).toBe('147.00');

    fireEvent.change(amountInput, { target: { value: '100.00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add/pay balance' }));
    expect(dialog.textContent).toContain('ORD-1000789012-');
    expect(createMerchantOrderId('1000789012')).toMatch(/^ORD-1000789012-/);
  });

  it('[SCN_UI_TRANSITION_7] [SCN_UI_RULE_1] [SCN_UI_RULE_6] [SCN_UI_RULE_9] Opens STATEMENT_PDF_PREVIEW_MODAL with UAE 5% VAT invoice breakdown and Entra ID flag', () => {
    render(<CustomerDashboardScreen authScheme="EntraID-Bearer" />);
    fireEvent.click(screen.getByRole('button', { name: 'Download Bill' }));

    const modal = screen.getByTestId('modal-STATEMENT_PDF_PREVIEW_MODAL');
    expect(modal.textContent).toContain('Billing Period');
    expect(modal.textContent).toContain('Opening Meter Reading');
    expect(modal.textContent).toContain('Closing Meter Reading');
    expect(modal.textContent).toContain('5% UAE VAT');
    expect(modal.textContent).toContain('TRN');

    const preview = buildTaxInvoicePreview(DEFAULT_DASHBOARD_ACCOUNTS[0]);
    expect(preview.vatRatePct).toBe(5);
    expect(preview.totalDueAed).toBeCloseTo(147, 2);
  });
});
