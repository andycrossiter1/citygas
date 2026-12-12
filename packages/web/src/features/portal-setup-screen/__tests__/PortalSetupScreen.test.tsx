import { fireEvent, render, screen } from '@testing-library/react';
import { PortalSetupScreen } from '../PortalSetupScreen';

describe('SECP-44 Portal Setup & Payment Gateway Configuration Screen', () => {
  it('[SCN_UI_BLOCK_1] Renders main_entity_card_1 CustomerProfile with all 6 context labels', () => {
    render(<PortalSetupScreen />);
    const card = screen.getByTestId('main_entity_card_1').textContent ?? '';
    for (const label of ['Account Status', 'Created At', 'Email', 'Emirates Id Number', 'Failed Login Attempts', 'Full Name']) {
      expect(card).toContain(label);
    }
  });

  it('[SCN_UI_BLOCK_2] Renders main_table_1 Portal Setup with all 8 configuration and gateway columns', () => {
    render(<PortalSetupScreen />);
    const table = screen.getByTestId('main_table_1').textContent ?? '';
    for (const col of ['Config ID', 'Config Type', 'Config Value', 'Modified By', 'Modified On', 'Actions', 'Merchant ID', 'Shared Secret']) {
      expect(table).toContain(col);
    }
  });

  it('[SCN_UI_BLOCK_3] Renders main_prose_1 with change-request governance "here" link', () => {
    render(<PortalSetupScreen />);
    const prose = screen.getByTestId('main_prose_1');
    expect(prose.textContent).toContain('here');
    expect(screen.getByTestId('pg_setup_request_link')).toBeTruthy();
  });

  it('[SCN_UI_BLOCK_4] Renders header_action_bar_1 with Edit action', () => {
    render(<PortalSetupScreen />);
    expect(screen.getByTestId('header_action_bar_1').textContent).toContain('Edit');
  });

  it('[SCN_UI_TRANSITION_1] Clicking Edit allows in-place modification staying on PORTAL_SETUP_SCREEN', () => {
    const onNavigate = jest.fn();
    render(<PortalSetupScreen staffRole="SystemAdministrator" onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('portal_setup_btn_edit'));
    expect(screen.getByTestId('inline-config-editor')).toBeTruthy();
    expect(onNavigate).toHaveBeenCalledWith('PORTAL_SETUP_SCREEN');
  });

  it('[SCN_UI_RULE_1] Blocks unauthorized non-staff roles from accessing Portal Setup', () => {
    render(<PortalSetupScreen staffRole="customer" />);
    expect(screen.getByRole('alert').textContent).toMatch(/SystemAdministrator/i);
    expect(screen.queryByTestId('main_table_1')).toBeNull();
  });

  it('[SCN_UI_RULE_2] Displays PaymentLimitations:MinPayment (0.01 AED) and MaxPayment (25000 AED)', () => {
    render(<PortalSetupScreen />);
    const table = screen.getByTestId('main_table_1').textContent ?? '';
    expect(table).toContain('PaymentLimitations:MinPayment');
    expect(table).toContain('0.01 AED');
    expect(table).toContain('PaymentLimitations:MaxPayment');
    expect(table).toContain('25000 AED');
  });

  it('[SCN_UI_RULE_3] Allows SystemAdministrator to edit and persist config_value, merchant_id, and soap_url', () => {
    const onSaveParameter = jest.fn();
    render(<PortalSetupScreen staffRole="SystemAdministrator" onSaveParameter={onSaveParameter} />);
    fireEvent.click(screen.getByTestId('portal_setup_btn_edit'));
    fireEvent.change(screen.getByLabelText(/Config Value/i), { target: { value: '30000 AED' } });
    fireEvent.change(screen.getByLabelText(/Merchant ID/i), { target: { value: 'ADNOC_MAG_999' } });
    fireEvent.change(screen.getByLabelText(/SOAP URL/i), { target: { value: 'https://ccb.adnoc.ae/v2/soap' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(onSaveParameter).toHaveBeenCalledWith(
      expect.objectContaining({
        configValue: '30000 AED',
        merchantId: 'ADNOC_MAG_999',
        soapUrl: 'https://ccb.adnoc.ae/v2/soap',
      }),
    );
  });

  it('[SCN_UI_RULE_4] Displays default standard gas consumption tariff of 1.62 AED per m³', () => {
    render(<PortalSetupScreen />);
    expect(screen.getByTestId('main_table_1').textContent).toContain('1.62 AED / m³');
  });

  it('[SCN_UI_RULE_5] Displays default fixed monthly service/maintenance fee of 15.00 AED', () => {
    render(<PortalSetupScreen />);
    expect(screen.getByTestId('main_table_1').textContent).toContain('15.00 AED');
  });

  it('[SCN_UI_RULE_6] Grants BackOfficeSupportAgent and BackOfficeBillingSupervisor read-only access with change request link', () => {
    const { rerender } = render(<PortalSetupScreen staffRole="BackOfficeSupportAgent" />);
    expect((screen.getByTestId('portal_setup_btn_edit') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId('main_prose_1').textContent).toMatch(/submit a request here/i);

    rerender(<PortalSetupScreen staffRole="BackOfficeBillingSupervisor" />);
    expect((screen.getByTestId('portal_setup_btn_edit') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByTestId('main_table_1')).toBeTruthy();
  });
});
