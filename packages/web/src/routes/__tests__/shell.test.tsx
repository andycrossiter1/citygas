import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../../App';
import { FEATURE_ROUTES, getRoutesForShell } from '../registry';

describe('SECP-4 Web Application Shell, Navigation Chrome & Route Guards', () => {
  it('[SHL-NAV-RENDER] Renders role navigation for public_entry_shell, customer_portal, and internal_operations_portal', () => {
    expect(getRoutesForShell('public_entry_shell').length).toBeGreaterThan(0);
    expect(getRoutesForShell('customer_portal').length).toBeGreaterThan(0);
    expect(getRoutesForShell('internal_operations_portal').length).toBeGreaterThan(0);
    expect(FEATURE_ROUTES.length).toBeGreaterThanOrEqual(6);

    const { unmount } = render(<App initialShell="public_entry_shell" initialPath="/" />);
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Quick Pay' })).toBeTruthy();
    unmount();

    const customerRender = render(
      <App
        initialShell="customer_portal"
        initialPath="/dashboard"
        initialPrincipal={{ userId: 'cust-1', role: 'customer', scopeId: 'acc-1' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Premises' })).toBeTruthy();
    customerRender.unmount();

    render(
      <App
        initialShell="internal_operations_portal"
        initialPath="/back-office/reports"
        initialPrincipal={{ userId: 'ops-1', role: 'internal_operations', scopeId: 'org-adnoc' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Operational Reports' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dispatch Audit' })).toBeTruthy();
  });

  it('[SHL-ROUTE-GUARD] Blocks protected routes when unauthenticated or unauthorized role', () => {
    const { unmount } = render(
      <App initialShell="customer_portal" initialPath="/dashboard" initialPrincipal={null} />,
    );
    expect(screen.getByTestId('route-guard-banner')).toBeTruthy();
    expect(screen.getByText(/Authentication required/i)).toBeTruthy();
    unmount();

    render(
      <App
        initialShell="internal_operations_portal"
        initialPath="/back-office/reports"
        initialPrincipal={{ userId: 'cust-1', role: 'customer', scopeId: 'acc-1' }}
      />,
    );
    expect(screen.getByTestId('route-guard-forbidden')).toBeTruthy();
    expect(screen.getByText(/Access denied/i)).toBeTruthy();
  });

  it('[SHL-MODAL-HOST] Mounts modal host and toggles overlay open and closed', () => {
    render(<App initialShell="public_entry_shell" initialPath="/" />);

    expect(screen.queryByRole('dialog')).toBeNull();

    const triggerBtn = screen.getByTestId('modal-host-trigger');
    fireEvent.click(triggerBtn);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText(/Portal Session & Help/i)).toBeTruthy();

    const closeBtn = screen.getByRole('button', { name: /Close/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
