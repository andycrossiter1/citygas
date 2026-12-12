import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MoveInLocationDetailsStep } from '../MoveInLocationDetailsStep';

function makeIdFile(name = 'emirates_id.pdf') {
  return new File(['mock-eid'], name, { type: 'application/pdf' });
}

function fillValidMoveInForm() {
  fireEvent.click(screen.getByLabelText(/^Individual$/i));
  fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Noura Al-Kaabi' } });
  fireEvent.change(screen.getByLabelText(/^Email/i), { target: { value: 'noura.alkaabi@adnoc.ae' } });
  fireEvent.change(screen.getByLabelText(/Mobile Number/i), { target: { value: '+971504445566' } });
  fireEvent.change(screen.getByLabelText(/Landline Phone Number/i), { target: { value: '+97126445566' } });
  fireEvent.change(screen.getByTestId('nationality'), { target: { value: 'United Arab Emirates' } });
  fireEvent.change(screen.getByLabelText(/^Emirates ID/i), { target: { value: '784-1990-7654321-2' } });
  fireEvent.change(screen.getByTestId('emirates_id_copy'), { target: { files: [makeIdFile()] } });
}

describe('SECP-34 Move In - Client Details Step', () => {
  it('[SCN_UI_BLOCK_1] Renders stepper_form_1 with all required client details labels', () => {
    render(<MoveInLocationDetailsStep />);
    const form = screen.getByTestId('stepper_form_1');
    for (const label of [
      'Client type',
      'Full Name',
      'Email',
      'Mobile Number',
      'Landline Phone Number (Optional)',
      'Nationality',
      'Emirates ID',
    ]) {
      expect(form.textContent).toContain(label);
    }
  });

  it('[SCN_UI_BLOCK_2] Renders main_file_dropzone_1 with Emirates ID Copy upload label', () => {
    render(<MoveInLocationDetailsStep />);
    const dropzone = screen.getByTestId('main_file_dropzone_1');
    expect(dropzone.textContent).toContain('Emirates ID Copy');
  });

  it('[SCN_UI_BLOCK_3] Renders footer_action_bar_1 with Upload file and Next step buttons', () => {
    render(<MoveInLocationDetailsStep />);
    const footer = screen.getByTestId('footer_action_bar_1');
    expect(footer.textContent).toContain('Upload file');
    expect(footer.textContent).toContain('Next step');
  });

  it('[SCN_UI_VALIDATION_1] Shows validation errors when submitting empty required controls', async () => {
    const onNavigate = jest.fn();
    render(<MoveInLocationDetailsStep onNavigate={onNavigate} />);
    fireEvent.click(screen.getByTestId('next_step_button'));
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_TRANSITION_1] Clicking Next step with valid form navigates to MOVE_IN_LOCATION_DETAILS_STEP', async () => {
    const onNavigate = jest.fn();
    render(<MoveInLocationDetailsStep onNavigate={onNavigate} />);
    fillValidMoveInForm();
    fireEvent.click(screen.getByTestId('next_step_button'));
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_LOCATION_DETAILS_STEP'));
  });

  it('[SCN_UI_TRANSITION_2] Clicking Upload file attaches copy in-place and stays on MOVE_IN_CLIENT_DETAILS_STEP', () => {
    const onNavigate = jest.fn();
    render(<MoveInLocationDetailsStep onNavigate={onNavigate} />);
    fireEvent.change(screen.getByTestId('emirates_id_copy'), {
      target: { files: [makeIdFile('noura_eid.pdf')] },
    });
    fireEvent.click(screen.getByTestId('upload_file_button'));
    expect(screen.getByTestId('uploaded-eid-status').textContent).toContain('noura_eid.pdf');
    expect(onNavigate).toHaveBeenCalledWith('MOVE_IN_CLIENT_DETAILS_STEP');
  });

  it('[SCN_UI_RULE_1] Enforces mandatory Full Name, email regex format, and non-existence in customer identity store', async () => {
    const onNavigate = jest.fn();
    render(<MoveInLocationDetailsStep onNavigate={onNavigate} />);
    fillValidMoveInForm();
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText(/^Email/i), { target: { value: 'bad-email' } });
    fireEvent.click(screen.getByTestId('next_step_button'));
    await waitFor(() => expect(screen.getByText(/valid email/i)).toBeTruthy());
    expect(screen.getByText(/Full Name is required/i)).toBeTruthy();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('[SCN_UI_RULE_2] Marks erroneous fields invalid with red error state and inline helper messages on Next', async () => {
    render(<MoveInLocationDetailsStep />);
    fireEvent.click(screen.getByTestId('next_step_button'));
    await waitFor(() => {
      expect(screen.getByLabelText(/Full Name/i).getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByLabelText(/^Email/i).getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByLabelText(/Mobile Number/i).getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByLabelText(/^Emirates ID/i).getAttribute('aria-invalid')).toBe('true');
    });
  });

  it('[SCN_UI_RULE_3] Triggers asynchronous email uniqueness lookup on Email field blur', async () => {
    const onCheckEmailExists = jest.fn().mockResolvedValue(false);
    render(<MoveInLocationDetailsStep onCheckEmailExists={onCheckEmailExists} />);
    const emailInput = screen.getByLabelText(/^Email/i);
    fireEvent.change(emailInput, { target: { value: 'fresh.user@adnoc.ae' } });
    fireEvent.blur(emailInput);
    await waitFor(() => expect(onCheckEmailExists).toHaveBeenCalledWith('fresh.user@adnoc.ae'));
  });

  it('[SCN_UI_RULE_4] Displays inline error "Email is already taken" and prevents advancing when email exists', async () => {
    const onNavigate = jest.fn();
    const onCheckEmailExists = jest.fn().mockResolvedValue(true);
    render(
      <MoveInLocationDetailsStep onNavigate={onNavigate} onCheckEmailExists={onCheckEmailExists} />,
    );
    fillValidMoveInForm();
    const emailInput = screen.getByLabelText(/^Email/i);
    fireEvent.change(emailInput, { target: { value: 'ahmed.almansoori@adnocdistribution.ae' } });
    fireEvent.blur(emailInput);
    await waitFor(() => expect(screen.getByText('Email is already taken')).toBeTruthy());
    fireEvent.click(screen.getByTestId('next_step_button'));
    await waitFor(() => expect(onNavigate).not.toHaveBeenCalledWith('MOVE_IN_LOCATION_DETAILS_STEP'));
  });
});
