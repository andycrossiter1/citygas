import { Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import {
  CCB_WORKFLOW_STAGES,
  buildSummarySections,
  type CcbWorkflowStage,
  type MoveInConfirmationSummary,
} from './moveInConfirmationModel';

function ReviewCard({
  title,
  changeTestId,
  rows,
  onChangeSection,
}: {
  title: string;
  changeTestId: string;
  rows: ReadonlyArray<[string, string]>;
  onChangeSection: () => void;
}) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle1" fontWeight={600}>{title}</Typography>
          <Button size="small" data-testid={changeTestId} onClick={onChangeSection}>Change</Button>
        </Stack>
        <Stack spacing={0.5}>
          {rows.map(([label, value]) => (
            <Typography key={label} variant="body2">
              <strong>{label}:</strong> {value || '—'}
            </Typography>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function ConfirmationSummarySections({
  summary,
  onEditStep,
}: {
  summary: MoveInConfirmationSummary;
  onEditStep: (stepCode: string) => void;
}) {
  const sections = buildSummarySections(summary);
  return (
    <Stack spacing={2} data-testid="stepper_wizard_summary_1">
      <Typography variant="h5" component="h2">Confirmation</Typography>
      {sections.map((section) => (
        <ReviewCard
          key={section.stepCode}
          title={section.title}
          changeTestId={section.changeTestId}
          rows={section.rows}
          onChangeSection={() => onEditStep(section.stepCode)}
        />
      ))}
    </Stack>
  );
}

export function CcbLifecycleTracker({
  currentStage,
  readyForPayment,
  securityDepositAed,
}: {
  currentStage: CcbWorkflowStage;
  readyForPayment: boolean;
  securityDepositAed: number;
}) {
  return (
    <Card variant="outlined" data-testid="ccb-workflow-tracker">
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Typography variant="subtitle1" fontWeight={600}>CC&B Move-In Workflow Status</Typography>
            <Stack direction="row" spacing={1}>
              <Chip size="small" color="primary" data-testid="current-ccb-stage" label={`Stage: ${currentStage}`} />
              {readyForPayment && (
                <Chip size="small" color="success" label={`Ready for Payment (Deposit AED ${securityDepositAed.toFixed(2)})`} />
              )}
            </Stack>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {CCB_WORKFLOW_STAGES.map((stage) => (
              <Chip
                key={stage}
                size="small"
                variant={stage === currentStage ? 'filled' : 'outlined'}
                color={stage === currentStage ? 'primary' : 'default'}
                label={stage}
              />
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
