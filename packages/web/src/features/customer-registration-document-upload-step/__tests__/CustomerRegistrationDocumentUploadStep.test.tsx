import { fireEvent, render, screen } from '@testing-library/react';
import { CustomerRegistrationDocumentUploadStep } from '../CustomerRegistrationDocumentUploadStep';
import { DEFAULT_REGISTRATION_CUSTOMER } from '../registrationUploadModel';

function makeFile(name: string, type: string, sizeBytes: number): File {
  const file = new File(['mock-bytes'], name, { type });
  Object.defineProperty(file, 'size', { value: sizeBytes });
  return file;
}

describe('SECP-30 Customer Registration - Identity Document Upload & Role Selection', () => {
  it('[SCN_UI_BLOCK_1] Renders stepper_form_1 with Role Classification options', () => {
    render(<CustomerRegistrationDocumentUploadStep />);
    const form = screen.getByTestId('stepper_form_1');
    expect(form.textContent).toContain('Role Classification');
    expect(form.textContent).toContain('Property Owner');
    expect(form.textContent).toContain('Landlord');
    expect(form.textContent).toContain('Tenant');
  });

  it('[SCN_UI_BLOCK_2] Renders main_file_dropzone_1 with Emirates ID and UAE Residency Visa upload controls', () => {
    render(<CustomerRegistrationDocumentUploadStep />);
    const zone = screen.getByTestId('main_file_dropzone_1');
    expect(zone.textContent).toContain('Emirates ID Document');
    expect(zone.textContent).toContain('UAE Residency Visa Document');
    expect(zone.textContent).toContain(DEFAULT_REGISTRATION_CUSTOMER.emiratesIdNumber);
  });

  it('[SCN_UI_BLOCK_3] Renders footer_action_bar_1 with Previous and Submit Registration actions', () => {
    render(<CustomerRegistrationDocumentUploadStep />);
    const bar = screen.getByTestId('footer_action_bar_1');
    expect(bar.textContent).toContain('Previous');
    expect(bar.textContent).toContain('Submit Registration');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation errors when submitting without role selection or required documents', () => {
    const onSubmit = jest.fn();
    render(<CustomerRegistrationDocumentUploadStep onSubmitRegistration={onSubmit} />);
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toMatch(/Role Classification/i);
    expect(alert.textContent).toMatch(/Emirates ID or UAE Residency Visa/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Previous navigates to CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP', () => {
    const onNavigate = jest.fn();
    render(<CustomerRegistrationDocumentUploadStep onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('previous_step_button'));
    expect(onNavigate).toHaveBeenCalledWith('CUSTOMER_REGISTRATION_PERSONAL_DETAILS_STEP');
  });

  it('[SCN_UI_TRANSITION_2] Clicking Submit Registration with valid role and document opens SIGN_IN_MODAL', () => {
    render(<CustomerRegistrationDocumentUploadStep />);
    fireEvent.click(screen.getByLabelText(/Property Owner/i));
    fireEvent.change(screen.getByTestId('emirates_id_upload'), {
      target: { files: [makeFile('eid.pdf', 'application/pdf', 2048)] },
    });
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    expect(screen.getByTestId('modal-SIGN_IN_MODAL')).toBeTruthy();
  });

  it('[SCN_UI_RULE_1] Stores uploaded documents with secure references bound to the customer aggregate', () => {
    const onSubmit = jest.fn();
    render(<CustomerRegistrationDocumentUploadStep onSubmitRegistration={onSubmit} />);
    fireEvent.click(screen.getByLabelText(/Property Owner/i));
    fireEvent.change(screen.getByTestId('emirates_id_upload'), {
      target: { files: [makeFile('ahmed_eid.pdf', 'application/pdf', 4096)] },
    });
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        customerProfileId: DEFAULT_REGISTRATION_CUSTOMER.id,
        documents: [
          expect.objectContaining({
            kind: 'emirates_id',
            fileName: 'ahmed_eid.pdf',
            storageRef: expect.stringContaining(DEFAULT_REGISTRATION_CUSTOMER.id),
          }),
        ],
      }),
    );
    expect(screen.getByTestId('stored-document-refs').textContent).toContain('ahmed_eid.pdf');
  });

  it('[SCN_UI_RULE_2] Permits selecting any combination of Property Owner, Landlord, and Tenant simultaneously', () => {
    const onSubmit = jest.fn();
    render(<CustomerRegistrationDocumentUploadStep onSubmitRegistration={onSubmit} />);
    fireEvent.click(screen.getByLabelText(/Property Owner/i));
    fireEvent.click(screen.getByLabelText(/Landlord/i));
    fireEvent.click(screen.getByLabelText(/Tenant/i));
    fireEvent.change(screen.getByTestId('residency_visa_upload'), {
      target: { files: [makeFile('visa.png', 'image/png', 1024)] },
    });
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: ['owner', 'landlord', 'tenant'],
      }),
    );
  });

  it('[SCN_UI_RULE_3] Enforces allowed PDF/JPEG/PNG formats and 10MB maximum upload size', () => {
    render(<CustomerRegistrationDocumentUploadStep />);
    fireEvent.change(screen.getByTestId('emirates_id_upload'), {
      target: { files: [makeFile('malware.exe', 'application/x-msdownload', 1024)] },
    });
    expect(screen.getByRole('alert').textContent).toMatch(/PDF, JPEG, or PNG/i);

    fireEvent.change(screen.getByTestId('residency_visa_upload'), {
      target: { files: [makeFile('huge.jpg', 'image/jpeg', 11 * 1024 * 1024)] },
    });
    expect(screen.getByRole('alert').textContent).toMatch(/10MB/i);
  });

  it('[SCN_UI_RULE_4] Requires mandatory Emirates ID or UAE Residency Visa upload before submission', () => {
    const onSubmit = jest.fn();
    render(<CustomerRegistrationDocumentUploadStep onSubmitRegistration={onSubmit} />);
    fireEvent.click(screen.getByLabelText(/Tenant/i));
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    expect(screen.getByRole('alert').textContent).toMatch(/Emirates ID or UAE Residency Visa/i);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByTestId('residency_visa_upload'), {
      target: { files: [makeFile('residency_visa.jpeg', 'image/jpeg', 5000)] },
    });
    fireEvent.click(screen.getByTestId('submit_registration_button'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
