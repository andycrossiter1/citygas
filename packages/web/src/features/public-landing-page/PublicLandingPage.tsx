import { useState } from 'react';
import { Alert, Box, Button, Card, CardActionArea, CardContent, Chip, Paper, Stack, Typography } from '@mui/material';
import { LandingAuthModals } from './LandingAuthModals';
import { QuickPayModal } from './QuickPayModal';
import {
  LANDING_CHOICE_CARDS,
  resolveMoveInTargetStep,
  type AuthenticatedSessionProfile,
  type LandingModalKind,
  type QuickPayLookupFn,
} from './landingModel';

export interface PublicLandingPageProps {
  session?: AuthenticatedSessionProfile | null;
  onNavigate?: (targetScreen: string) => void;
  onLookupAccount?: QuickPayLookupFn;
}

function LandingHeaderStrip() {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} data-testid="landing-header">
      <Typography variant="h5" component="h2">
        ADNOC City Gas Portal
      </Typography>
      <Stack direction="row" spacing={1}>
        <Chip size="small" color="primary" label="Customer Care: 800 427" />
        <Chip size="small" color="error" variant="outlined" label="Emergency: 997 / 800 427" />
      </Stack>
    </Stack>
  );
}

function HeroBanner() {
  return (
    <Paper variant="outlined" sx={{ p: 3, bgcolor: 'primary.main', color: 'primary.contrastText' }} data-testid="main_hero_banner_1">
      <Typography variant="h4" component="h3" fontWeight={700} gutterBottom>
        Dedicated Customer Service
      </Typography>
      <Typography variant="subtitle1">
        Ready to support, 24 hours a day, 7 days a week
      </Typography>
    </Paper>
  );
}

function ChoiceDeck({
  onOpenModal,
  onNavigate,
}: {
  onOpenModal: (modal: LandingModalKind) => void;
  onNavigate: (target: string) => void;
}) {
  return (
    <Stack spacing={1.5} data-testid="main_choice_deck_1">
      <Typography variant="subtitle1" color="text.secondary">
        A smart choice for a happy home
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        {LANDING_CHOICE_CARDS.map((card) => (
          <Card key={card.controlKey} variant="outlined">
            <CardActionArea
              data-testid={card.controlKey}
              onClick={() => (card.kind === 'modal' ? onOpenModal(card.target) : onNavigate(card.target))}
              sx={{ height: '100%' }}
            >
              <CardContent>
                <Typography variant="h6" gutterBottom>{card.label}</Typography>
                <Typography variant="body2" color="text.secondary">{card.subtitle}</Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Stack>
  );
}

function AuthenticatedMoveInBanner({
  session,
  onNavigate,
}: {
  session: AuthenticatedSessionProfile;
  onNavigate: (target: string) => void;
}) {
  return (
    <Card variant="outlined" data-testid="verified-session-identity">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Stack spacing={0.5}>
            <Typography variant="subtitle1" fontWeight={600}>
              Verified Customer Session ({session.userId})
            </Typography>
            <Typography variant="body2">
              {session.fullName} · Emirates ID: {session.emiratesId} · {session.email} · {session.mobileNumber}
            </Typography>
          </Stack>
          <Button
            variant="contained"
            data-testid="authenticated-move-in-button"
            onClick={() => onNavigate(resolveMoveInTargetStep(session))}
          >
            Move In
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

function LandingFooter({
  onNavigate,
  onContactClick,
}: {
  onNavigate: (target: string) => void;
  onContactClick: () => void;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }} data-testid="landing-footer">
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Typography variant="body2" color="text.secondary">
          Customer Care Hotline: 800 427 · Emergency: 997
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button size="small" onClick={() => onNavigate('TERMS_AND_CONDITIONS_SCREEN')}>Terms and Conditions</Button>
          <Button size="small" onClick={() => onNavigate('PRIVACY_POLICY_SCREEN')}>Privacy Policy</Button>
          <Button size="small" onClick={() => onNavigate('FEEDBACK_SCREEN')}>Feedback</Button>
          <Button size="small" onClick={() => onNavigate('FAQ_SCREEN')}>Frequently Asked Questions</Button>
          <Button size="small" onClick={onContactClick}>Contact us</Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function PublicLandingPage({
  session = null,
  onNavigate = () => undefined,
  onLookupAccount,
}: PublicLandingPageProps) {
  const [activeModal, setActiveModal] = useState<LandingModalKind | null>(null);
  const [showContact, setShowContact] = useState(false);

  function handleContact() {
    setShowContact(true);
    onNavigate('current_screen');
  }

  return (
    <Stack spacing={3}>
      <LandingHeaderStrip />
      <HeroBanner />
      <ChoiceDeck onOpenModal={setActiveModal} onNavigate={onNavigate} />
      {session && <AuthenticatedMoveInBanner session={session} onNavigate={onNavigate} />}
      {showContact && (
        <Alert severity="info" data-testid="contact-us-panel">
          ADNOC City Gas Support is available 24/7 at 800 427 (Emergency Civil Defense: 997).
        </Alert>
      )}
      <LandingFooter onNavigate={onNavigate} onContactClick={handleContact} />
      <LandingAuthModals activeModal={activeModal} session={session} onNavigate={onNavigate} onClose={() => setActiveModal(null)} />
      <QuickPayModal open={activeModal === 'QUICK_PAY_MODAL'} onLookupAccount={onLookupAccount} onClose={() => setActiveModal(null)} />
    </Stack>
  );
}
