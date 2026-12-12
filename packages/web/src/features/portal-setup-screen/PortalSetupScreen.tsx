import { useState } from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';
import {
  GovernanceNoticeProse,
  InlineConfigEditor,
  OperatorProfileCard,
  PortalParametersTable,
} from './PortalSetupSections';
import {
  DEFAULT_OPERATOR_PROFILE,
  DEFAULT_PORTAL_CONFIGS,
  resolvePortalSetupAccess,
  type PortalConfigParameter,
  type PortalOperatorProfile,
} from './portalSetupModel';

export interface PortalSetupScreenProps {
  staffRole?: string;
  operatorProfile?: PortalOperatorProfile;
  initialConfigs?: readonly PortalConfigParameter[];
  onNavigate?: (targetScreen: string) => void;
  onSaveParameter?: (updated: PortalConfigParameter) => void;
  onOpenChangeRequest?: () => void;
}

function usePortalSetupState(
  initialConfigs: readonly PortalConfigParameter[],
  onNavigate: (targetScreen: string) => void,
  onSaveParameter?: (updated: PortalConfigParameter) => void,
) {
  const [configs, setConfigs] = useState<PortalConfigParameter[]>([...initialConfigs]);
  const [editing, setEditing] = useState<PortalConfigParameter | null>(null);

  function startEdit(row: PortalConfigParameter) {
    setEditing({ ...row });
    onNavigate('PORTAL_SETUP_SCREEN');
  }

  function changeField(field: 'configValue' | 'merchantId' | 'soapUrl', value: string) {
    setEditing((prev) => (prev ? { ...prev, [field]: value } : null));
  }

  function saveEdit() {
    if (!editing) return;
    const saved = { ...editing, modifiedOn: new Date().toISOString() };
    setConfigs((prev) => prev.map((c) => (c.configId === saved.configId ? saved : c)));
    onSaveParameter?.(saved);
    setEditing(null);
    onNavigate('PORTAL_SETUP_SCREEN');
  }

  return { configs, editing, startEdit, changeField, saveEdit, cancelEdit: () => setEditing(null) };
}

export function PortalSetupScreen({
  staffRole = 'SystemAdministrator',
  operatorProfile = DEFAULT_OPERATOR_PROFILE,
  initialConfigs = DEFAULT_PORTAL_CONFIGS,
  onNavigate = () => undefined,
  onSaveParameter,
  onOpenChangeRequest = () => undefined,
}: PortalSetupScreenProps) {
  const access = resolvePortalSetupAccess(staffRole);
  const state = usePortalSetupState(initialConfigs, onNavigate, onSaveParameter);

  if (access === 'denied') {
    return (
      <Alert severity="error">
        Access restricted: Portal Setup requires authenticated SystemAdministrator or authorized back-office staff privileges.
      </Alert>
    );
  }

  const canEdit = access === 'admin';
  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" data-testid="header_action_bar_1">
        <Typography variant="h5" component="h2">Portal Setup</Typography>
        <Button variant="contained" data-testid="portal_setup_btn_edit" disabled={!canEdit} onClick={() => state.startEdit(state.configs[0])}>
          Edit
        </Button>
      </Stack>
      <OperatorProfileCard profile={operatorProfile} />
      {state.editing && (
        <InlineConfigEditor editing={state.editing} onChangeField={state.changeField} onSave={state.saveEdit} onCancel={state.cancelEdit} />
      )}
      <PortalParametersTable configs={state.configs} canEdit={canEdit} onEditRow={state.startEdit} />
      <GovernanceNoticeProse onRequestChange={onOpenChangeRequest} />
    </Stack>
  );
}
