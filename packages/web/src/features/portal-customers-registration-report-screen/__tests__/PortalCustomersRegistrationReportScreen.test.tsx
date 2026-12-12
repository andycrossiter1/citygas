import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PortalCustomersRegistrationReportScreen } from '../PortalCustomersRegistrationReportScreen';
import { BACK_OFFICE_NAV_LINKS, DEFAULT_CUSTOMER_RECORDS } from '../registrationReportModel';

describe('SECP-42 Portal Customers Registration Report', () => {
  it('[SCN_UI_BLOCK_1] Renders main_metric_grid_1 with All, Today, 3 Days, and Month KPIs', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    const grid = screen.getByTestId('main_metric_grid_1').textContent ?? '';
    expect(grid).toContain('Total Number of Customers Registered');
    expect(grid).toContain('44,833');
    expect(grid).toContain('10');
    expect(grid).toContain('58');
    expect(grid).toContain('794');
  });

  it('[SCN_UI_BLOCK_2] Renders main_table_1 with all customer registration report columns', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    const table = screen.getByTestId('main_table_1').textContent ?? '';
    for (const col of ['Customer Name', 'User Name', 'Account ID', 'Account Status', 'User Created On', 'Account Changed On', 'Emirates ID/ Trade License']) {
      expect(table).toContain(col);
    }
  });

  it('[SCN_UI_BLOCK_3] Renders header_action_bar_1 with export, filter, and search actions', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    const bar = screen.getByTestId('header_action_bar_1').textContent ?? '';
    for (const label of ['Download as .xlsx', 'Filter', 'Search', 'Clear Filter', 'Download in PDF', 'Search Records']) {
      expect(bar).toContain(label);
    }
  });

  it('[SCN_UI_TRANSITION_1][SCN_UI_TRANSITION_2][SCN_UI_TRANSITION_4][SCN_UI_TRANSITION_6] In-place search, PDF, clear filter, and search records stay on screen', () => {
    const onNavigate = jest.fn();
    render(<PortalCustomersRegistrationReportScreen onNavigate={onNavigate} />);
    for (const id of ['search', 'downloadinpdf', 'clearfilter', 'searchrecords']) {
      fireEvent.click(screen.getByTestId(id));
      expect(onNavigate).toHaveBeenCalledWith('PORTAL_CUSTOMERS_REGISTRATION_REPORT_SCREEN');
    }
  });

  it('[SCN_UI_TRANSITION_3][SCN_UI_TRANSITION_5][SCN_UI_TRANSITION_7][SCN_UI_TRANSITION_10][SCN_UI_TRANSITION_13][SCN_UI_TRANSITION_14] Back-office nav links route to target screens', () => {
    const onNavigate = jest.fn();
    render(<PortalCustomersRegistrationReportScreen onNavigate={onNavigate} />);
    const map: ReadonlyArray<[string, string]> = [
      ['nav-payment', 'PORTAL_PAYMENT_REPORT_SCREEN'],
      ['nav-feedback', 'USER_FEEDBACK_REPORT'],
      ['nav-customer', 'PORTAL_CUSTOMERS_REGISTRATION_REPORT_SCREEN'],
      ['nav-email', 'CUSTOMER_EMAIL_REPORT_SCREEN'],
      ['nav-portal-setup', 'PORTAL_SETUP_SCREEN'],
      ['nav-ccb-setup', 'CCB_SETUP_SCREEN'],
    ];
    for (const [testId, expected] of map) {
      fireEvent.click(screen.getByTestId(testId));
      expect(onNavigate).toHaveBeenCalledWith(expected);
    }
  });

  it('[SCN_UI_TRANSITION_8] Clicking View Details opens STAFF_CUSTOMER_LIFECYCLE_DRAWER with selected row', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    fireEvent.click(screen.getAllByTestId('view_details_button')[0]);
    const drawer = screen.getByTestId('modal-STAFF_CUSTOMER_LIFECYCLE_DRAWER');
    expect(drawer.textContent).toContain(DEFAULT_CUSTOMER_RECORDS[0].fullName);
  });

  it('[SCN_UI_TRANSITION_9][SCN_UI_TRANSITION_11][SCN_UI_TRANSITION_12][SCN_UI_TRANSITION_16] Reset, local export, reload, and Filter apply in-place', () => {
    const onNavigate = jest.fn();
    render(<PortalCustomersRegistrationReportScreen onNavigate={onNavigate} />);
    for (const id of ['reset_filters_button', 'export_spreadsheet_button', 'reload_report_button', 'filter_submit_button']) {
      fireEvent.click(screen.getByTestId(id));
      expect(onNavigate).toHaveBeenCalledWith('PORTAL_CUSTOMERS_REGISTRATION_REPORT_SCREEN');
    }
  });

  it('[SCN_UI_TRANSITION_15][SCN_UI_RULE_3][SCN_UI_RULE_9] Download as .xlsx compiles filtered rows and emits operational_report_exports audit', () => {
    const onExportReport = jest.fn();
    render(<PortalCustomersRegistrationReportScreen staffUserId="staff-99" onExportReport={onExportReport} />);
    fireEvent.change(screen.getByTestId('filter-account-status'), { target: { value: 'Live' } });
    fireEvent.click(screen.getByTestId('filter_submit_button'));
    fireEvent.click(screen.getByTestId('download_xlsx_button'));
    expect(onExportReport).toHaveBeenCalledWith(
      expect.objectContaining({
        table: 'back_office.operational_report_exports',
        report_type: 'customer_registration',
        export_format: 'xlsx',
        staffUserId: 'staff-99',
        records: expect.arrayContaining([expect.objectContaining({ accountStatus: 'Live' })]),
      }),
    );
  });

  it('[SCN_UI_RULE_1] Restricts access to ROLE_BACKOFFICE_OPERATOR or ROLE_CUSTOMER_SUPPORT', () => {
    render(<PortalCustomersRegistrationReportScreen staffRole="customer" />);
    expect(screen.getByRole('alert').textContent).toMatch(/restricted|ROLE_BACKOFFICE_OPERATOR/i);
    expect(screen.queryByTestId('main_table_1')).toBeNull();
  });

  it('[SCN_UI_RULE_2] Logs immutable staff audit entry on search queries and record views', () => {
    const onAuditAction = jest.fn();
    render(<PortalCustomersRegistrationReportScreen staffUserId="op-42" onAuditAction={onAuditAction} />);
    fireEvent.click(screen.getByTestId('search'));
    fireEvent.click(screen.getAllByTestId('view_details_button')[0]);
    expect(onAuditAction).toHaveBeenCalledWith(
      expect.objectContaining({ operatorId: 'op-42', targetAccountId: DEFAULT_CUSTOMER_RECORDS[0].gasAccountId }),
    );
  });

  it('[SCN_UI_RULE_4][SCN_UI_RULE_12] Clicking document hyperlink opens secure document viewer for stored PDF/image', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    fireEvent.click(screen.getByTestId(`doc-link-${DEFAULT_CUSTOMER_RECORDS[0].id}`));
    const viewer = screen.getByTestId('modal-DOCUMENT_VIEWER');
    expect(viewer.textContent).toContain(DEFAULT_CUSTOMER_RECORDS[0].documentUri);
  });

  it('[SCN_UI_RULE_5][SCN_UI_RULE_6] Displays KPI counters and full filter toolbar inputs and statuses', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    expect(screen.getByLabelText(/Customer Name/i)).toBeTruthy();
    expect(screen.getByLabelText(/User Name/i)).toBeTruthy();
    expect(screen.getByLabelText(/Account ID/i)).toBeTruthy();
    expect(screen.getByTestId('filter-account-status').textContent).toContain('Suspended');
    expect(screen.getByLabelText(/Select Start Date/i)).toBeTruthy();
    expect(screen.getByLabelText(/Select End Date/i)).toBeTruthy();
  });

  it('[SCN_UI_RULE_7][SCN_UI_RULE_8] Renders top back-office header with exact internal /admin/ routes', () => {
    render(<PortalCustomersRegistrationReportScreen />);
    const nav = screen.getByTestId('back-office-top-nav');
    for (const link of BACK_OFFICE_NAV_LINKS) {
      expect(nav.textContent).toContain(link.label);
      expect(nav.innerHTML).toContain(link.href);
    }
  });

  it('[SCN_UI_RULE_10][SCN_UI_RULE_11] Blur on Email uniqueness check runs async lookup and displays "Email is already taken"', async () => {
    const onCheckEmailExists = jest.fn().mockResolvedValue(true);
    render(<PortalCustomersRegistrationReportScreen onCheckEmailExists={onCheckEmailExists} />);
    const emailInput = screen.getByLabelText(/Verify Email Availability/i);
    fireEvent.change(emailInput, { target: { value: 'ahmed.almansoori@adnocdistribution.ae' } });
    fireEvent.blur(emailInput);
    await waitFor(() => expect(onCheckEmailExists).toHaveBeenCalledWith('ahmed.almansoori@adnocdistribution.ae'));
    expect(screen.getByText('Email is already taken')).toBeTruthy();
  });
});
