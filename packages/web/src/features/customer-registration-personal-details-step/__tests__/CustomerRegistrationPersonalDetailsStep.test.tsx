import { fireEvent, render, screen } from '@testing-library/react';
import { CustomerRegistrationPersonalDetailsStep } from '../CustomerRegistrationPersonalDetailsStep';
import { DEFAULT_EXISTING_ACCOUNTS } from '../personalDetailsModel';

function fillValidPersonalDetails() {
  fireEvent.change(screen.getByLabelText(/Full Legal Name/i), {
    target: { value: 'Fatima Al-Hashimi' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile Phone Number/i), {
    target: { value: '+971509876543' },
  });
  fireEvent.change(screen.getByLabelText(/Email Address/i), {
    target: { value: 'fatima.alhashimi@adnocdistribution.ae' },
  });
  fireEvent.change(screen.getByLabelText(/Account Password/i), {
    target: { value: 'GasPortal#2026!A' },
  });
}

describe('SECP-31 Customer Registration - Personal Details', () => {
  it('[SCN_UI_BLOCK_1] Renders stepper_form_1 with Full Legal Name, Mobile Phone Number, Email Address, and Account Password fields', () => {
    render(<CustomerRegistrationPersonalDetailsStep />);
    const form = screen.getByTestId('stepper_form_1');
    expect(form.textContent).toContain('Full Legal Name');
    expect(form.textContent).toContain('Mobile Phone Number');
    expect(form.textContent).toContain('Email Address');
    expect(form.textContent).toContain('Account Password');
  });

  it('[SCN_UI_BLOCK_2] Renders footer_action_bar_1 with Next action button', () => {
    render(<CustomerRegistrationPersonalDetailsStep />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('Next');
  });

  it('[SCN_UI_VALIDATION_1] Displays validation errors when required fields are submitted empty', () => {
    const onNavigate = jest.fn();
    render(<CustomerRegistrationPersonalDetailsStep onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('registration_next_button'));
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/Full Legal Name/i);
    expect(alert.textContent).toMatch(/Mobile Phone Number/i);
    expect(alert.textContent).toMatch(/Email Address/i);
    expect(alert.textContent).toMatch(/Account Password/i);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Next with valid details navigates to CUSTOMER_REGISTRATION_DOCUMENT_UPLOAD_STEP', () => {
    const onNavigate = jest.fn();
    render(<CustomerRegistrationPersonalDetailsStep onNavigate={onNavigate} />);
    fillValidPersonalDetails();
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(onNavigate).toHaveBeenCalledWith('CUSTOMER_REGISTRATION_DOCUMENT_UPLOAD_STEP');
  });

  it('[SCN_UI_RULE_1] Permits selecting any combination or all three of Property Owner, Landlord, and Tenant', () => {
    const onCompleteStep = jest.fn();
    render(<CustomerRegistrationPersonalDetailsStep onCompleteStep={onCompleteStep} />);
    fillValidPersonalDetails();
    fireEvent.click(screen.getByLabelText(/Property Owner/i));
    fireEvent.click(screen.getByLabelText(/Landlord/i));
    fireEvent.click(screen.getByLabelText(/Tenant/i));
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(onCompleteStep).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: ['owner', 'landlord', 'tenant'],
      }),
    );
  });

  it('[SCN_UI_RULE_2] Validates email format and rejects duplicate email already registered in active profiles', () => {
    const onNavigate = jest.fn();
    render(<CustomerRegistrationPersonalDetailsStep onNavigate={onNavigate} />);
    fillValidPersonalDetails();
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'invalid-email-format' },
    });
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(screen.getByRole('alert').textContent).toMatch(/valid email/i);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: DEFAULT_EXISTING_ACCOUNTS.emails[0] },
    });
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(screen.getByRole('alert').textContent).toMatch(/email.*already registered/i);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_RULE_3] Enforces unique mobile phone number and email across active accounts', () => {
    const onNavigate = jest.fn();
    render(<CustomerRegistrationPersonalDetailsStep onNavigate={onNavigate} />);
    fillValidPersonalDetails();
    fireEvent.change(screen.getByLabelText(/Mobile Phone Number/i), {
      target: { value: DEFAULT_EXISTING_ACCOUNTS.mobileNumbers[0] },
    });
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(screen.getByRole('alert').textContent).toMatch(/mobile.*already registered/i);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_RULE_4] Proceeds to identity verification document upload upon passing all validations', () => {
    const onNavigate = jest.fn();
    const onCompleteStep = jest.fn();
    render(
      <CustomerRegistrationPersonalDetailsStep
        onNavigate={onNavigate}
        onCompleteStep={onCompleteStep}
      />,
    );
    fillValidPersonalDetails();
    fireEvent.click(screen.getByTestId('registration_next_button'));
    expect(onCompleteStep).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'Fatima Al-Hashimi',
        mobileNumber: '+971509876543',
        email: 'fatima.alhashimi@adnocdistribution.ae',
      }),
    );
    expect(onNavigate).toHaveBeenCalledWith('CUSTOMER_REGISTRATION_DOCUMENT_UPLOAD_STEP');
  });
});
