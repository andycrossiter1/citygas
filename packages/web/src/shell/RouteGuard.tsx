import type { ReactNode } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import type { FeatureRoute } from '../routes/registry';
import { useShell } from './shellContext';

export interface RouteGuardProps {
  route: FeatureRoute;
  children: ReactNode;
}

function isRolePermitted(role: string, allowedRoles?: readonly string[]): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const normalized = role.toLowerCase();
  return allowedRoles.some((allowed) => allowed.toLowerCase() === normalized);
}

export function RouteGuard({ route, children }: RouteGuardProps) {
  const { principal, openModal } = useShell();

  if (route.requiresAuth && !principal) {
    return (
      <Box data-testid="route-guard-banner" sx={{ py: 3 }}>
        <Stack spacing={2}>
          <Alert severity="warning">
            Authentication required to access {route.title}. Please sign in to continue.
          </Alert>
          <Box>
            <Button
              variant="contained"
              onClick={() =>
                openModal({
                  id: 'sign-in-prompt',
                  title: 'Portal Session & Help',
                  content: <Typography>Sign in with your verified CityGas account.</Typography>,
                })
              }
            >
              Sign In
            </Button>
          </Box>
        </Stack>
      </Box>
    );
  }

  if (principal && !isRolePermitted(principal.role, route.allowedRoles)) {
    return (
      <Box data-testid="route-guard-forbidden" sx={{ py: 3 }}>
        <Alert severity="error">
          Access denied: role &ldquo;{principal.role}&rdquo; cannot access {route.title}.
        </Alert>
      </Box>
    );
  }

  return <>{children}</>;
}
