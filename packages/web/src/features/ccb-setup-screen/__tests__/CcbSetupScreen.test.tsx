import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CcbSetupScreen } from '../CcbSetupScreen';
import {
  CANONICAL_CCB_ENDPOINTS,
  hasApimSecurityHeader,
  isDirectIpProhibited,
} from '../ccbSetupData';

const SEED_CUSTOMER = {
  id: 'a4d3f521-4f93-4702-86ec-35071f008801',
  account_status: 'live' as const,
  created_at: '2024-01-01T00:00:00.000Z',
  email: 'ahmed.almansoori@adnocdistribution.ae',
  emirates_id_number: '784-1985-1234567-1',
  failed_login_attempts: 0,
  full_name: 'Ahmed Sultan Al-Mansoori',
};

describe('SECP-25 [UI] CC&B Web Services (CCB_SETUP_SCREEN)', () => {
  it('[SCN_UI_BLOCK_1] Renders CustomerProfile entity card with all bound fields', () => {
    render(<CcbSetupScreen customerProfile={SEED_CUSTOMER} actorRole="system_admin" />);
    const card = screen.getByTestId('main_entity_card_1');
    expect(card.textContent).toContain('CustomerProfile');
    for (const label of [
      'Account Status',
      'Created At',
      'Email',
      'Emirates Id Number',
      'Failed Login Attempts',
      'Full Name',
    ]) {
      expect(card.textContent).toContain(label);
    }
    expect(card.textContent).toContain(SEED_CUSTOMER.email);
    expect(card.textContent).toContain(SEED_CUSTOMER.full_name);
  });

  it('[SCN_UI_BLOCK_2] [SCN_UI_RULE_1] Renders health badge Working - OPERATING', () => {
    render(<CcbSetupScreen customerProfile={SEED_CUSTOMER} actorRole="system_admin" />);
    const card = screen.getByTestId('main_entity_card_2');
    expect(card.textContent).toContain('CC&B Web Services Health Check: Working - OPERATING');
  });

  it('[SCN_UI_BLOCK_3] [SCN_UI_RULE_3] Renders CC&B Web Services table with 7 canonical endpoints', () => {
    render(<CcbSetupScreen customerProfile={SEED_CUSTOMER} actorRole="system_admin" />);
    const table = screen.getByTestId('main_table_1');
    expect(table.textContent).toContain('Host');
    expect(table.textContent).toContain('Soap URL');
    expect(table.textContent).toContain('WS Name');
    for (const wsName of [
      'CmCreatePerson',
      'CmCreateAccount',
      'CmCreateCase',
      'CmGetAccountInfo',
      'CmGetCases',
      'CmGetConnectionAndDepositAmt',
      'CmAddPayEvent',
    ]) {
      expect(table.textContent).toContain(wsName);
    }
  });

  it('[SCN_UI_BLOCK_4] [SCN_UI_RULE_4] Renders informational guidance link with "here"', () => {
    render(<CcbSetupScreen customerProfile={SEED_CUSTOMER} actorRole="system_admin" />);
    const prose = screen.getByTestId('main_prose_1');
    expect(prose.textContent).toContain('If changes to the CC&B Web Services are needed');
    expect(screen.getByRole('link', { name: 'here' })).toBeTruthy();
  });

  it('[SCN_UI_BLOCK_5] [SCN_UI_TRANSITION_1] Renders action bar and runs live health check ping', async () => {
    const onHealthCheck = jest.fn(async () => 'Working - OPERATING' as const);
    render(
      <CcbSetupScreen
        customerProfile={SEED_CUSTOMER}
        actorRole="system_admin"
        onHealthCheck={onHealthCheck}
      />,
    );
    const bar = screen.getByTestId('header_action_bar_1');
    expect(bar.textContent).toContain('CC&B Web Services Health Check');

    const btn = screen.getByRole('button', { name: 'CC&B Web Services Health Check' });
    fireEvent.click(btn);
    await waitFor(() => expect(onHealthCheck).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('main_entity_card_2').textContent).toContain('Working - OPERATING');
  });

  it('[SCN_UI_RULE_2] Restricts CC&B setup screen to System Admin RBAC permissions', () => {
    render(<CcbSetupScreen customerProfile={SEED_CUSTOMER} actorRole="customer" />);
    expect(screen.getByTestId('ccb-admin-restricted')).toBeTruthy();
    expect(screen.queryByTestId('main_table_1')).toBeNull();
  });

  it('[SCN_UI_RULE_5] [SCN_UI_RULE_6] Prohibits direct raw IP routing and requires APIM mTLS/Entra ID auth', () => {
    expect(isDirectIpProhibited('https://10.20.30.40/ccb/ws')).toBe(true);
    expect(isDirectIpProhibited('https://ccbiappprd.adnoc.ae/apim/ccb/CmCreatePerson')).toBe(false);
    for (const ep of CANONICAL_CCB_ENDPOINTS) {
      expect(isDirectIpProhibited(ep.soapUrl)).toBe(false);
      expect(hasApimSecurityHeader(ep.authMode)).toBe(true);
    }
    expect(hasApimSecurityHeader('none')).toBe(false);
  });
});
