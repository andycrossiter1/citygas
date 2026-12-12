import { useState } from 'react';
import { Alert, Stack } from '@mui/material';
import { RegistrationRecordsTable, StaffReportModals } from './RegistrationReportTable';
import {
  BackOfficeNavHeader,
  RegistrationActionBar,
  RegistrationFilterInputs,
  RegistrationKpiGrid,
} from './RegistrationReportToolbar';
import {
  DEFAULT_CUSTOMER_RECORDS,
  INITIAL_FILTERS,
  buildXlsxExportAudit,
  filterCustomerRecords,
  hasBackOfficeAccess,
  type RegistrationCustomerRecord,
  type RegistrationFilterState,
  type StaffAuditLogEntry,
  type XlsxExportAuditPayload,
} from './registrationReportModel';

export interface PortalCustomersRegistrationReportScreenProps {
  staffRole?: string;
  staffUserId?: string;
  records?: readonly RegistrationCustomerRecord[];
  onNavigate?: (targetScreen: string) => void;
  onAuditAction?: (entry: StaffAuditLogEntry) => void;
  onExportReport?: (payload: XlsxExportAuditPayload) => void;
  onCheckEmailExists?: (email: string) => Promise<boolean>;
}

function useEmailAvailabilityProbe(onCheckEmailExists: (email: string) => Promise<boolean>) {
  const [emailProbe, setEmailProbe] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const checkEmail = async () => {
    if (!emailProbe.trim()) return;
    const taken = await onCheckEmailExists(emailProbe.trim());
    setEmailError(taken ? 'Email is already taken' : null);
  };
  return { emailProbe, setEmailProbe, emailError, checkEmail };
}

function useRegistrationReportState(props: {
  staffUserId: string;
  records: readonly RegistrationCustomerRecord[];
  onNavigate: (targetScreen: string) => void;
  onAuditAction?: (entry: StaffAuditLogEntry) => void;
  onExportReport?: (payload: XlsxExportAuditPayload) => void;
}) {
  const [filters, setFilters] = useState<RegistrationFilterState>(INITIAL_FILTERS);
  const [applied, setApplied] = useState<RegistrationFilterState>(INITIAL_FILTERS);
  const [selectedRecord, setSelectedRecord] = useState<RegistrationCustomerRecord | null>(null);
  const [documentRecord, setDocumentRecord] = useState<RegistrationCustomerRecord | null>(null);
  const filtered = filterCustomerRecords(props.records, applied);
  const emitAudit = (action: StaffAuditLogEntry['action'], targetAccountId: string) =>
    props.onAuditAction?.({ operatorId: props.staffUserId, action, targetAccountId, timestamp: new Date().toISOString() });
  const stay = () => props.onNavigate('PORTAL_CUSTOMERS_REGISTRATION_REPORT_SCREEN');
  const updateFilter = <K extends keyof RegistrationFilterState>(key: K, val: RegistrationFilterState[K]) =>
    setFilters((prev) => ({ ...prev, [key]: val }));
  const applyFilter = () => { setApplied(filters); emitAudit('SEARCH', filters.accountId || 'ALL'); stay(); };
  const clearFilter = () => { setFilters(INITIAL_FILTERS); setApplied(INITIAL_FILTERS); stay(); };
  const exportXlsx = () => { props.onExportReport?.(buildXlsxExportAudit(props.staffUserId, applied, filtered)); emitAudit('EXPORT_XLSX', 'BULK'); stay(); };
  const exportPdf = () => { emitAudit('EXPORT_PDF', 'BULK'); stay(); };
  const viewDetails = (rec: RegistrationCustomerRecord) => { setSelectedRecord(rec); emitAudit('VIEW_RECORD', rec.gasAccountId); };
  return { filters, filtered, selectedRecord, setSelectedRecord, documentRecord, setDocumentRecord, updateFilter, applyFilter, clearFilter, exportXlsx, exportPdf, viewDetails };
}

export function PortalCustomersRegistrationReportScreen({
  staffRole = 'ROLE_BACKOFFICE_OPERATOR',
  staffUserId = 'staff-operator-1',
  records = DEFAULT_CUSTOMER_RECORDS,
  onNavigate = () => undefined,
  onAuditAction,
  onExportReport,
  onCheckEmailExists = async (email) => DEFAULT_CUSTOMER_RECORDS.some((r) => r.email.toLowerCase() === email.toLowerCase()),
}: PortalCustomersRegistrationReportScreenProps) {
  const state = useRegistrationReportState({ staffUserId, records, onNavigate, onAuditAction, onExportReport });
  const probe = useEmailAvailabilityProbe(onCheckEmailExists);
  if (!hasBackOfficeAccess(staffRole)) {
    return (
      <Alert severity="error">
        Access restricted to authorized staff possessing ROLE_BACKOFFICE_OPERATOR or ROLE_CUSTOMER_SUPPORT privileges.
      </Alert>
    );
  }
  return (
    <Stack spacing={2.5}>
      <BackOfficeNavHeader onNavigate={onNavigate} />
      <RegistrationKpiGrid />
      <RegistrationFilterInputs filters={state.filters} emailProbe={probe.emailProbe} emailError={probe.emailError} onFilterChange={state.updateFilter} onEmailProbeChange={probe.setEmailProbe} onEmailProbeBlur={() => void probe.checkEmail()} />
      <RegistrationActionBar onFilter={state.applyFilter} onClear={state.clearFilter} onExportXlsx={state.exportXlsx} onExportPdf={state.exportPdf} />
      <RegistrationRecordsTable records={state.filtered} onViewDetails={state.viewDetails} onOpenDocument={state.setDocumentRecord} />
      <StaffReportModals selectedRecord={state.selectedRecord} documentRecord={state.documentRecord} onCloseDrawer={() => state.setSelectedRecord(null)} onCloseDocument={() => state.setDocumentRecord(null)} />
    </Stack>
  );
}
