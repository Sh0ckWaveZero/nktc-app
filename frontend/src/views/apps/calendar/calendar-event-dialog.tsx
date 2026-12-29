'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { AppTextField } from '@/@core/components/form';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import type { CalendarEvent, CalendarEventCategory, CalendarEventInput } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES, isValidCalendarDate } from '@/utils/academic-calendar';

import DateField from './date-field';

interface CalendarEventDialogProps {
  event: CalendarEvent | null;
  initialDate: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (event: CalendarEventInput) => Promise<void>;
}

const validDate = yup
  .string()
  .required('กรุณาระบุวันที่')
  .test('date', 'วันที่ไม่ถูกต้อง', (value) => isValidCalendarDate(value || ''));

const schema: yup.ObjectSchema<CalendarEventInput> = yup.object({
  title: yup.string().trim().required('กรุณาระบุชื่อกิจกรรม').max(150),
  category: yup.mixed<CalendarEventCategory>().oneOf(['holiday', 'activity', 'exam', 'meeting']).required(),
  startDate: validDate,
  endDate: validDate.test('date-order', 'วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น', function (value) {
    const startDate: string = this.parent.startDate;
    return !value || !isValidCalendarDate(startDate) || value >= startDate;
  }),
  description: yup.string().trim().max(1000).optional(),
});

const CalendarEventDialog = ({ event, initialDate, isSaving, onClose, onSave }: CalendarEventDialogProps) => {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CalendarEventInput>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: event?.title ?? '',
      category: event?.category ?? 'activity',
      startDate: event?.startDate ?? initialDate,
      endDate: event?.endDate ?? initialDate,
      description: event?.description ?? '',
    },
  });

  return (
    <Dialog id='calendar-event-dialog' open fullWidth maxWidth='sm' onClose={isSaving ? undefined : onClose}>
      <AppDialogTitle
        title={event ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรม'}
        onClose={onClose}
        closeId='close-calendar-event-dialog'
        isCloseDisabled={isSaving}
      />
      <DialogContent>
        <Box component='form' id='calendar-event-form' onSubmit={handleSubmit(onSave)} noValidate>
          <Grid container spacing={4}>
            <Grid size={12}>
              <AppTextField
                {...register('title')}
                id='calendar-event-title'
                label='ชื่อกิจกรรม'
                required
                disabled={isSaving}
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
              />
            </Grid>
            <Grid size={12}>
              <Controller
                name='category'
                control={control}
                render={({ field }) => (
                  <AppTextField {...field} id='calendar-event-category' label='ประเภท' select disabled={isSaving}>
                    {Object.entries(CALENDAR_EVENT_CATEGORIES).map(([category, option]) => (
                      <MenuItem key={category} id={`calendar-event-category-${category}`} value={category}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='startDate'
                control={control}
                render={({ field }) => (
                  <DateField
                    id='calendar-event-start-date'
                    label='วันเริ่มต้น'
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.startDate?.message}
                    disabled={isSaving}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='endDate'
                control={control}
                render={({ field }) => (
                  <DateField
                    id='calendar-event-end-date'
                    label='วันสิ้นสุด'
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.endDate?.message}
                    disabled={isSaving}
                  />
                )}
              />
            </Grid>
            <Grid size={12}>
              <AppTextField
                {...register('description')}
                id='calendar-event-description'
                label='รายละเอียด'
                multiline
                minRows={2}
                disabled={isSaving}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button id='cancel-calendar-event' variant='outlined' color='inherit' onClick={onClose} disabled={isSaving}>
          ยกเลิก
        </Button>
        <Button
          id='save-calendar-event'
          type='submit'
          form='calendar-event-form'
          variant='contained'
          startIcon={<ContentSaveOutline />}
          disabled={isSaving}
        >
          บันทึกกิจกรรม
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CalendarEventDialog;
