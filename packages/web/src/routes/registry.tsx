import type { ReactNode } from 'react';
import { Paper, Typography } from '@mui/material';
import { CcbSetupScreen } from '../features/ccb-setup-screen/CcbSetupScreen';
import { CustomerDashboardScreen } from '../features/customer-dashboard-screen/CustomerDashboardScreen';
import { CustomerRegistrationDocumentUploadStep } from '../features/customer-registration-document-upload-step/CustomerRegistrationDocumentUploadStep';
import { CustomerRegistrationPersonalDetailsStep } from '../features/customer-registration-personal-details-step/CustomerRegistrationPersonalDetailsStep';
import { MoveInConfirmationStep } from '../features/move-in-confirmation-step/MoveInConfirmationStep';
import { MoveInLocationDetailsStep } from '../features/move-in-location-details-step/MoveInLocationDetailsStep';
import { PortalCustomersRegistrationReportScreen } from '../features/portal-customers-registration-report-screen/PortalCustomersRegistrationReportScreen';
import { PortalSetupScreen } from '../features/portal-setup-screen/PortalSetupScreen';
import { PublicLandingPage } from '../features/public-landing-page/PublicLandingPage';
import type { ShellVariant } from '../shell/shellContext';

export interface FeatureRoute {
  path: string;
  title: string;
  shell: ShellVariant;
  requiresAuth?: boolean;
  allowedRoles?: readonly string[];
  element: ReactNode;
}

function ShellPlaceholder({ heading, description }: { heading: string; description: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        {heading}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Paper>
  );
}

const CUSTOMER_ROLES = ['customer', 'admin'] as const;
const INTERNAL_OPS_ROLES = [
  'internal_operations',
  'back_office_support_agent',
  'back_office_billing_supervisor',
  'admin',
] as const;

export const FEATURE_ROUTES: FeatureRoute[] = [
  {
    path: '/',
    title: 'Home',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: <PublicLandingPage />,
  },
  {
    path: '/quick-pay',
    title: 'Quick Pay',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: (
      <ShellPlaceholder
        heading="Guest Quick Pay"
        description="Pay a CityGas account balance directly using your Gas Account ID."
      />
    ),
  },
  {
    path: '/register',
    title: 'Register',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: <CustomerRegistrationPersonalDetailsStep />,
  },
  {
    path: '/register/documents',
    title: 'Register Documents',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: <CustomerRegistrationDocumentUploadStep />,
  },
  {
    path: '/move-in',
    title: 'Move In',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: <MoveInLocationDetailsStep />,
  },
  {
    path: '/move-in/confirmation',
    title: 'Move In Confirmation',
    shell: 'public_entry_shell',
    requiresAuth: false,
    element: <MoveInConfirmationStep />,
  },
  {
    path: '/dashboard',
    title: 'Dashboard',
    shell: 'customer_portal',
    requiresAuth: true,
    allowedRoles: CUSTOMER_ROLES,
    element: <CustomerDashboardScreen />,
  },
  {
    path: '/premises',
    title: 'Premises',
    shell: 'customer_portal',
    requiresAuth: true,
    allowedRoles: CUSTOMER_ROLES,
    element: (
      <ShellPlaceholder
        heading="Registered Premises"
        description="Manage Tawtheeq contracts, meter readings, and service appointments."
      />
    ),
  },
  {
    path: '/back-office/reports',
    title: 'Operational Reports',
    shell: 'internal_operations_portal',
    requiresAuth: true,
    allowedRoles: INTERNAL_OPS_ROLES,
    element: <PortalCustomersRegistrationReportScreen />,
  },
  {
    path: '/back-office/dispatches',
    title: 'Dispatch Audit',
    shell: 'internal_operations_portal',
    requiresAuth: true,
    allowedRoles: INTERNAL_OPS_ROLES,
    element: (
      <ShellPlaceholder
        heading="Communication Dispatch Audit"
        description="Inspect immutable SMS and Email delivery logs and CLEF telemetry."
      />
    ),
  },
  {
    path: '/back-office/ccb-setup',
    title: 'CC&B Web Services',
    shell: 'internal_operations_portal',
    requiresAuth: true,
    allowedRoles: INTERNAL_OPS_ROLES,
    element: <CcbSetupScreen />,
  },
  {
    path: '/back-office/portal-setup',
    title: 'Portal Setup',
    shell: 'internal_operations_portal',
    requiresAuth: true,
    allowedRoles: INTERNAL_OPS_ROLES,
    element: <PortalSetupScreen />,
  },
];

export function getRoutesForShell(
  shell: ShellVariant,
  routes: readonly FeatureRoute[] = FEATURE_ROUTES,
): FeatureRoute[] {
  return routes.filter((route) => route.shell === shell);
}

export function findRouteByPath(
  path: string,
  routes: readonly FeatureRoute[] = FEATURE_ROUTES,
): FeatureRoute | undefined {
  return routes.find((route) => route.path === path);
}
