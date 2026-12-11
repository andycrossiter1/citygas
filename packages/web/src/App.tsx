import {
  AppBar,
  Box,
  Button,
  Container,
  CssBaseline,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from '@mui/material';
import type { Principal } from '@second-portal-stage-1/common';
import {
  FEATURE_ROUTES,
  findRouteByPath,
  getRoutesForShell,
  type FeatureRoute,
} from './routes/registry';
import { ModalHost } from './shell/ModalHost';
import { RouteGuard } from './shell/RouteGuard';
import { ShellProvider, useShell, type ShellVariant } from './shell/shellContext';

const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0047AB' },
    secondary: { main: '#007A5E' },
  },
  shape: { borderRadius: 12 },
});

export interface AppProps {
  initialShell?: ShellVariant;
  initialPath?: string;
  initialPrincipal?: Principal | null;
  routes?: readonly FeatureRoute[];
}

function NavigationChrome({ routes }: { routes: readonly FeatureRoute[] }) {
  const { shellVariant, activePath, navigate, openModal } = useShell();
  const navRoutes = getRoutesForShell(shellVariant, routes);

  return (
    <AppBar position="static" color="primary" elevation={1}>
      <Toolbar sx={{ gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
          Second Portal -Stage 1
        </Typography>
        <Box component="nav" aria-label="Primary navigation">
          <Stack direction="row" spacing={1}>
            {navRoutes.map((route) => (
              <Button
                key={route.path}
                color="inherit"
                variant={activePath === route.path ? 'outlined' : 'text'}
                onClick={() => navigate(route.path)}
              >
                {route.title}
              </Button>
            ))}
          </Stack>
        </Box>
        <Button
          color="inherit"
          data-testid="modal-host-trigger"
          onClick={() =>
            openModal({
              id: 'portal-session-help',
              title: 'Portal Session & Help',
              content: (
                <Typography variant="body2">
                  Active shell: {shellVariant}. Registered routes: {routes.length}.
                </Typography>
              ),
            })
          }
        >
          Help
        </Button>
      </Toolbar>
    </AppBar>
  );
}

function ActiveRouteOutlet({ routes }: { routes: readonly FeatureRoute[] }) {
  const { activePath, shellVariant } = useShell();
  const shellRoutes = getRoutesForShell(shellVariant, routes);
  const currentRoute = findRouteByPath(activePath, routes) ?? shellRoutes[0];

  if (!currentRoute) {
    return <Typography>No routes registered for {shellVariant}.</Typography>;
  }

  return (
    <RouteGuard route={currentRoute}>
      <Box sx={{ py: 3 }}>{currentRoute.element}</Box>
    </RouteGuard>
  );
}

export function App({
  initialShell = 'public_entry_shell',
  initialPath = '/',
  initialPrincipal = null,
  routes = FEATURE_ROUTES,
}: AppProps = {}) {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <ShellProvider
        initialShell={initialShell}
        initialPath={initialPath}
        initialPrincipal={initialPrincipal}
      >
        <NavigationChrome routes={routes} />
        <Container component="main" maxWidth="lg">
          <ActiveRouteOutlet routes={routes} />
        </Container>
        <ModalHost />
      </ShellProvider>
    </ThemeProvider>
  );
}
