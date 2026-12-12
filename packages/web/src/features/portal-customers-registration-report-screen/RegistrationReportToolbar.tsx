import { Box, Button, Card, CardContent, Paper, Stack, TextField, Typography } from '@mui/material';
import {
  ACCOUNT_STATUS_OPTIONS,
  BACK_OFFICE_NAV_LINKS,
  DEFAULT_KPI_METRICS,
  type RegistrationFilterState,
} from './registrationReportModel';

export function BackOfficeNavHeader({
  onNavigate,
}: {
  onNavigate: (targetScreen: string) => void;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5 }} data-testid="back-office-top-nav">
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {BACK_OFFICE_NAV_LINKS.map((link) => (
          <Button
            key={link.testId}
            size="small"
            data-testid={link.testId}
            data-href={link.href}
            onClick={() => onNavigate(link.targetScreen)}
          >
            {link.label}
          </Button>
        ))}
      </Stack>
    </Paper>
  );
}

export function RegistrationKpiGrid() {
  return (
    <Box
      data-testid="main_metric_grid_1"
      sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' }, gap: 2 }}
    >
      {DEFAULT_KPI_METRICS.map((kpi) => (
        <Card key={kpi.label} variant="outlined">
          <CardContent>
            <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
            <Typography variant="h5" fontWeight={700}>{kpi.value}</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export function RegistrationFilterInputs({
  filters,
  emailProbe,
  emailError,
  onFilterChange,
  onEmailProbeChange,
  onEmailProbeBlur,
}: {
  filters: RegistrationFilterState;
  emailProbe: string;
  emailError: string | null;
  onFilterChange: <K extends keyof RegistrationFilterState>(key: K, val: RegistrationFilterState[K]) => void;
  onEmailProbeChange: (val: string) => void;
  onEmailProbeBlur: () => void;
}) {
  return (
    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
      <TextField size="small" label="Customer Name" value={filters.customerName} onChange={(e) => onFilterChange('customerName', e.target.value)} />
      <TextField size="small" label="User Name" value={filters.username} onChange={(e) => onFilterChange('username', e.target.value)} />
      <TextField size="small" label="Account ID" value={filters.accountId} onChange={(e) => onFilterChange('accountId', e.target.value)} />
      <select aria-label="Account Status" data-testid="filter-account-status" value={filters.accountStatus} onChange={(e) => onFilterChange('accountStatus', e.target.value as RegistrationFilterState['accountStatus'])}>
        {ACCOUNT_STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
      </select>
      <TextField size="small" type="date" label="Select Start Date" InputLabelProps={{ shrink: true }} value={filters.startDate} onChange={(e) => onFilterChange('startDate', e.target.value)} />
      <TextField size="small" type="date" label="Select End Date" InputLabelProps={{ shrink: true }} value={filters.endDate} onChange={(e) => onFilterChange('endDate', e.target.value)} />
      <TextField size="small" label="Verify Email Availability" value={emailProbe} error={Boolean(emailError)} helperText={emailError} onChange={(e) => onEmailProbeChange(e.target.value)} onBlur={onEmailProbeBlur} />
    </Stack>
  );
}

export function RegistrationActionBar({
  onFilter,
  onClear,
  onExportXlsx,
  onExportPdf,
}: {
  onFilter: () => void;
  onClear: () => void;
  onExportXlsx: () => void;
  onExportPdf: () => void;
}) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap data-testid="header_action_bar_1">
      <Button size="small" variant="contained" data-testid="filter_submit_button" onClick={onFilter}>Filter</Button>
      <Button size="small" variant="outlined" data-testid="search" onClick={onFilter}>Search</Button>
      <Button size="small" variant="outlined" data-testid="searchrecords" onClick={onFilter}>Search Records</Button>
      <Button size="small" variant="outlined" data-testid="reload_report_button" onClick={onFilter}>Reload</Button>
      <Button size="small" variant="outlined" data-testid="clearfilter" onClick={onClear}>Clear Filter</Button>
      <Button size="small" variant="outlined" data-testid="reset_filters_button" onClick={onClear}>Reset</Button>
      <Button size="small" variant="outlined" data-testid="download_xlsx_button" onClick={onExportXlsx}>Download as .xlsx</Button>
      <Button size="small" variant="outlined" data-testid="export_spreadsheet_button" onClick={onExportXlsx}>Export Spreadsheet</Button>
      <Button size="small" variant="outlined" data-testid="downloadinpdf" onClick={onExportPdf}>Download in PDF</Button>
    </Stack>
  );
}
