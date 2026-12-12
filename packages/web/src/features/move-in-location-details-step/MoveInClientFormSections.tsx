import type { ChangeEvent } from 'react';
import {
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  NATIONALITY_OPTIONS,
  type ClientTypeOption,
  type MoveInClientDraft,
  type MoveInFieldErrors,
} from './moveInClientModel';

function ClientTypeRadio({
  value,
  error,
  onChange,
}: {
  value: ClientTypeOption;
  error?: string;
  onChange: (value: ClientTypeOption) => void;
}) {
  return (
    <FormControl error={Boolean(error)}>
      <FormLabel>Client type</FormLabel>
      <RadioGroup row value={value} onChange={(e) => onChange(e.target.value as ClientTypeOption)}>
        <FormControlLabel value="Individual" control={<Radio />} label="Individual" />
        <FormControlLabel value="Corporate" control={<Radio />} label="Corporate" />
      </RadioGroup>
      {error && <FormHelperText>{error}</FormHelperText>}
    </FormControl>
  );
}

export function ClientDetailsFieldsCard({
  draft,
  errors,
  onChangeField,
  onEmailBlur,
}: {
  draft: MoveInClientDraft;
  errors: MoveInFieldErrors;
  onChangeField: <K extends keyof MoveInClientDraft>(key: K, value: MoveInClientDraft[K]) => void;
  onEmailBlur: () => void;
}) {
  return (
    <Card variant="outlined" data-testid="stepper_form_1">
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight={600}>Move In - Client details</Typography>
          <ClientTypeRadio value={draft.clientType} error={errors.clientType} onChange={(v) => onChangeField('clientType', v)} />
          <TextField size="small" required label="Full Name" value={draft.fullName} error={Boolean(errors.fullName)} helperText={errors.fullName} onChange={(e) => onChangeField('fullName', e.target.value)} />
          <TextField size="small" required type="email" label="Email" value={draft.email} error={Boolean(errors.email)} helperText={errors.email} onChange={(e) => onChangeField('email', e.target.value)} onBlur={onEmailBlur} />
          <TextField size="small" required label="Mobile Number" value={draft.mobileNumber} error={Boolean(errors.mobileNumber)} helperText={errors.mobileNumber} onChange={(e) => onChangeField('mobileNumber', e.target.value)} />
          <TextField size="small" label="Landline Phone Number (Optional)" value={draft.landlineNumber} onChange={(e) => onChangeField('landlineNumber', e.target.value)} />
          <FormControl size="small" error={Boolean(errors.nationality)}>
            <FormLabel htmlFor="move-in-nationality">Nationality</FormLabel>
            <select id="move-in-nationality" data-testid="nationality" value={draft.nationality} onChange={(e) => onChangeField('nationality', e.target.value)}>
              <option value="">Select nationality</option>
              {NATIONALITY_OPTIONS.map((nation) => <option key={nation} value={nation}>{nation}</option>)}
            </select>
            {errors.nationality && <FormHelperText>{errors.nationality}</FormHelperText>}
          </FormControl>
          <TextField size="small" required label="Emirates ID" value={draft.emiratesId} error={Boolean(errors.emiratesId)} helperText={errors.emiratesId} onChange={(e) => onChangeField('emiratesId', e.target.value)} />
        </Stack>
      </CardContent>
    </Card>
  );
}

export function EmiratesIdDropzoneCard({
  fileName,
  attached,
  error,
  onSelectFile,
}: {
  fileName: string;
  attached: boolean;
  error?: string;
  onSelectFile: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <Card variant="outlined" data-testid="main_file_dropzone_1">
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="subtitle1" fontWeight={600}>Emirates ID Copy</Typography>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" data-testid="emirates_id_copy" onChange={onSelectFile} />
          {fileName && (
            <Chip
              size="small"
              color={attached ? 'success' : 'default'}
              data-testid="uploaded-eid-status"
              label={attached ? `Attached: ${fileName}` : `Selected: ${fileName}`}
            />
          )}
          {error && <Typography variant="caption" color="error">{error}</Typography>}
        </Stack>
      </CardContent>
    </Card>
  );
}
