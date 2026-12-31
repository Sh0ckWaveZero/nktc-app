'use client';

import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { toast } from 'react-toastify';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { ShieldCheck } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { useAccountSecurityPolicy, useUpdateAccountSecurityPolicy } from '@/hooks/queries/useUsers';
import { useRole } from '@/hooks/useRole';

const PRESET_DAYS = [30, 60, 90, 180] as const;
const MIN_DAYS = 7;
const MAX_DAYS = 365;

interface AccountSecurityPolicyDialogProps {
  open: boolean;
  onClose: () => void;
}

const getPolicyError = (error: unknown): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || 'บันทึกกฎล็อกบัญชีไม่สำเร็จ';
  }
  return (error as { message?: string } | null)?.message || 'บันทึกกฎล็อกบัญชีไม่สำเร็จ';
};

const PolicyDaysField = ({
  daysInput,
  parsedDays,
  isDaysValid,
  isAdmin,
  enabled,
  disabled,
  onChange,
}: {
  daysInput: string;
  parsedDays: number;
  isDaysValid: boolean;
  isAdmin: boolean;
  enabled: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}) => {
  const hasError = enabled && !isDaysValid;
  const helperText = hasError
    ? `กรุณากรอกจำนวนเต็มระหว่าง ${MIN_DAYS} ถึง ${MAX_DAYS} วัน`
    : 'เมื่อเกินกำหนด ผู้ใช้จะถูกบล็อกการเข้าสู่ระบบและต้องติดต่อผู้ดูแลระบบเพื่อปลดล็อก';

  return (
    <Stack spacing={1.5}>
      <AppTextField
        id='security-policy-days'
        label='ล็อกเมื่อไม่ได้เข้าใช้งานเกิน (วัน)'
        type='text'
        size='small'
        value={daysInput}
        disabled={disabled}
        error={hasError}
        helperText={helperText}
        slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*', maxLength: 3 } }}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 3))}
      />
      {isAdmin && enabled && (
        <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          {PRESET_DAYS.map((preset) => (
            <Chip
              key={preset}
              size='small'
              label={`${preset} วัน`}
              variant={parsedDays === preset ? 'filled' : 'outlined'}
              color={parsedDays === preset ? 'primary' : 'default'}
              onClick={() => onChange(String(preset))}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
};

const PolicyDialogActions = ({
  isAdmin,
  isPending,
  isSaveDisabled,
  onClose,
  onSave,
}: {
  isAdmin: boolean;
  isPending: boolean;
  isSaveDisabled: boolean;
  onClose: () => void;
  onSave: () => void;
}) => (
  <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 5, py: 3 }}>
    <Button id='security-policy-cancel-btn' color='secondary' onClick={onClose} disabled={isPending}>
      {isAdmin ? 'ยกเลิก' : 'ปิด'}
    </Button>
    {isAdmin && (
      <Button
        id='security-policy-save-btn'
        variant='contained'
        disabled={isSaveDisabled}
        startIcon={isPending ? <CircularProgress size={16} color='inherit' /> : undefined}
        onClick={onSave}
      >
        บันทึกกฎ
      </Button>
    )}
  </DialogActions>
);

/** หน้าต่างดูและตั้งค่ากฎล็อกบัญชีอัตโนมัติเมื่อไม่ได้เข้าใช้งานเกินกำหนด */
const AccountSecurityPolicyDialog = ({ open, onClose }: AccountSecurityPolicyDialogProps) => {
  const { isAdmin } = useRole();
  const { data: policy, isLoading } = useAccountSecurityPolicy();
  const updatePolicy = useUpdateAccountSecurityPolicy();
  const [enabled, setEnabled] = useState(true);
  const [daysInput, setDaysInput] = useState('30');

  useEffect(() => {
    if (!open || !policy) return;
    setEnabled(policy.inactiveLockEnabled);
    setDaysInput(String(policy.inactiveLockDays));
  }, [open, policy]);

  const parsedDays = Number(daysInput);
  const isDaysValid = Number.isInteger(parsedDays) && parsedDays >= MIN_DAYS && parsedDays <= MAX_DAYS;
  const isReadOnly = !isAdmin || isLoading || updatePolicy.isPending;

  const handleClose = () => {
    if (updatePolicy.isPending) return;
    onClose();
  };

  const handleSave = async () => {
    if (!isDaysValid) return;
    try {
      await updatePolicy.mutateAsync({ inactiveLockEnabled: enabled, inactiveLockDays: parsedDays });
      toast.success('บันทึกกฎล็อกบัญชีเรียบร้อยแล้ว');
      onClose();
    } catch (error) {
      toast.error(getPolicyError(error));
    }
  };

  return (
    <Dialog
      fullWidth
      maxWidth='xs'
      open={open}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='account-security-policy-title'
    >
      <AppDialogTitle
        id='account-security-policy-title'
        title='กฎล็อกบัญชีอัตโนมัติ'
        description='กำหนดระยะเวลาไม่ได้เข้าใช้งานก่อนระบบล็อกบัญชีและให้ผู้ดูแลระบบปลดล็อก'
        onClose={handleClose}
        closeId='security-policy-close-btn'
        isCloseDisabled={updatePolicy.isPending}
      />
      <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 4 }}>
        <Stack spacing={3}>
          <Alert severity='info' icon={<ShieldCheck size={18} />}>
            บัญชีที่ถูกสร้างใหม่หรือถูกรีเซ็ตรหัสผ่านโดยผู้ดูแลระบบจะถูกบังคับให้เปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งแรกเสมอ
          </Alert>
          <FormControlLabel
            control={
              <Switch
                id='security-policy-enabled'
                checked={enabled}
                disabled={isReadOnly}
                onChange={(event) => setEnabled(event.target.checked)}
              />
            }
            label={<Typography variant='body2' sx={{ fontWeight: 500 }}>เปิดใช้งานการล็อกบัญชีอัตโนมัติ</Typography>}
          />
          <PolicyDaysField
            daysInput={daysInput}
            parsedDays={parsedDays}
            isDaysValid={isDaysValid}
            isAdmin={isAdmin}
            enabled={enabled}
            disabled={isReadOnly || !enabled}
            onChange={setDaysInput}
          />
          {!isAdmin && (
            <Typography variant='caption' color='text.secondary'>
              เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่แก้ไขกฎนี้ได้
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <PolicyDialogActions
        isAdmin={isAdmin}
        isPending={updatePolicy.isPending}
        isSaveDisabled={isLoading || updatePolicy.isPending || (enabled && !isDaysValid)}
        onClose={handleClose}
        onSave={() => void handleSave()}
      />
    </Dialog>
  );
};

export default AccountSecurityPolicyDialog;
