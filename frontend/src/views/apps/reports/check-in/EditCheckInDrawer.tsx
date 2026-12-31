import { useEffect, type BaseSyntheticEvent, type FormEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Drawer from '@mui/material/Drawer';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { AppTextField } from '@/@core/components/form';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import type { EditableDailyReportRow } from '../daily-report.types';
import { formatThaiFullDate } from '../utils/format-thai-full-date';

const FLAGPOLE_STATUSES = ['present', 'absent', 'late', 'leave', 'internship'] as const;

const checkInStatusSchema = z.object({
  checkInStatus: z.enum(FLAGPOLE_STATUSES, {
    message: 'กรุณาเลือกสถานะการเช็คชื่อ',
  }),
});

type CheckInStatusFormValues = z.infer<typeof checkInStatusSchema>;

const toFlagpoleStatus = (value?: string): CheckInStatusFormValues['checkInStatus'] =>
  FLAGPOLE_STATUSES.includes(value as CheckInStatusFormValues['checkInStatus'])
    ? (value as CheckInStatusFormValues['checkInStatus'])
    : 'present';

interface SidebarEditCheckInDrawerProps {
  open: boolean;
  isSaving: boolean;
  toggle: () => void;
  onSubmitted: (event: FormEvent<HTMLFormElement>, value: { isCheckInStatus: string; data: EditableDailyReportRow }) => void;
  data: EditableDailyReportRow;
  selectedDate: Date;
}

const SidebarEditCheckInDrawer = ({
  open,
  isSaving,
  toggle,
  onSubmitted,
  data,
  selectedDate,
}: SidebarEditCheckInDrawerProps) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CheckInStatusFormValues>({
    resolver: zodResolver(checkInStatusSchema),
    mode: 'onChange',
    defaultValues: { checkInStatus: toFlagpoleStatus(data?.checkInStatus) },
  });

  useEffect(() => {
    if (open && data?.checkInStatus) {
      reset({ checkInStatus: toFlagpoleStatus(data.checkInStatus) });
    }
  }, [open, data?.checkInStatus, reset]);

  const currentStatus = watch('checkInStatus');
  const isStatusValid = checkInStatusSchema.safeParse({ checkInStatus: currentStatus }).success;
  const fullName = data?.account
    ? `${data.account.title ?? ''}${data.account.firstName ?? ''} ${data.account.lastName ?? ''}`.trim()
    : '';

  const handleClose = () => {
    reset({ checkInStatus: toFlagpoleStatus(data?.checkInStatus) });
    toggle();
  };

  const onFormSubmit = (values: CheckInStatusFormValues, event?: BaseSyntheticEvent) => {
    if (isSaving) return;
    onSubmitted((event as FormEvent<HTMLFormElement>) ?? ({} as FormEvent<HTMLFormElement>), {
      isCheckInStatus: values.checkInStatus,
      data,
    });
  };

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      slotProps={{ paper: { 'aria-labelledby': 'edit-check-in-title' } }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 'min(100vw, 400px)', sm: 400 } } }}
    >
      <AppDialogTitle
        id='edit-check-in-title'
        title='แก้ไขเช็คชื่อกิจกรรมหน้าเสาธง'
        description={formatThaiFullDate(selectedDate)}
        onClose={handleClose}
        closeId='edit-check-in-close-button'
      />

      <form noValidate onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent>
          <Stack spacing={4}>
            <AppTextField
              id='รหัสนักเรียน'
              label='รหัสนักเรียน'
              value={data?.student?.studentId || ''}
              shrinkLabel
              slotProps={{ input: { readOnly: true } }}
            />
            <AppTextField
              id='ชื่อ-นามสกุล'
              label='ชื่อ-นามสกุล'
              value={fullName}
              shrinkLabel
              slotProps={{ input: { readOnly: true } }}
            />
            <AppTextField
              id='ชั้น'
              label='ชั้น'
              value={data?.classroomName?.name || ''}
              shrinkLabel
              slotProps={{ input: { readOnly: true } }}
            />
            <Controller
              name='checkInStatus'
              control={control}
              render={({ field }) => (
                <FormControl required error={Boolean(errors.checkInStatus)}>
                  <FormLabel id='demo-radio-buttons-group-label'>การเช็คชื่อ</FormLabel>
                  <RadioGroup {...field} aria-labelledby='demo-radio-buttons-group-label'>
                    <FormControlLabel value='present' control={<Radio color='success' />} label='มาเรียน' />
                    <FormControlLabel value='absent' control={<Radio color='error' />} label='ขาด' />
                    <FormControlLabel value='late' control={<Radio color='warning' />} label='มาสาย' />
                    <FormControlLabel value='leave' control={<Radio color='secondary' />} label='ลา' />
                    <FormControlLabel value='internship' control={<Radio color='info' />} label='ฝึกงาน' />
                  </RadioGroup>
                  {errors.checkInStatus && <FormHelperText>{errors.checkInStatus.message}</FormHelperText>}
                </FormControl>
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button id='edit-check-in-cancel-button' variant='outlined' color='inherit' onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button
            id='edit-check-in-save-button'
            type='submit'
            variant='contained'
            startIcon={<ContentSaveOutline />}
            disabled={isSaving || !isStatusValid || data?.checkInStatus === currentStatus}
          >
            บันทึกข้อมูล
          </Button>
        </DialogActions>
      </form>
    </Drawer>
  );
};

export default SidebarEditCheckInDrawer;
