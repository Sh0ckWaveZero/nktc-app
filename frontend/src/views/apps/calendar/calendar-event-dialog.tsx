'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import type { CalendarEvent, CalendarEventInput } from '@/types/apps/academic-calendar';
import { normalizeTime, CALENDAR_EVENT_CATEGORIES, isValidCalendarDate } from '@/utils/academic-calendar';

import DateField from './date-field';
import TimeField from './time-field';

interface CalendarEventDialogProps {
  event: CalendarEvent | null;
  initialDate: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (event: CalendarEventInput) => Promise<void>;
}

const validDate = z
  .string()
  .min(1, 'กรุณาระบุวันที่')
  .refine((value) => isValidCalendarDate(value), 'วันที่ไม่ถูกต้อง');

const validTime = z
  .string()
  .optional()
  .transform((value) => normalizeTime(value ?? ''))
  .refine((value) => /^(([01]\d|2[0-3]):[0-5]\d)?$/.test(value), 'เวลาไม่ถูกต้อง ใช้รูปแบบ 08:30');

const schema = z
  .object({
    title: z.string().trim().min(1, 'กรุณาระบุชื่อกิจกรรม').max(150),
    category: z.enum(['holiday', 'activity', 'exam', 'meeting']),
    startDate: validDate,
    endDate: validDate,
    startTime: validTime,
    endTime: validTime,
    location: z.string().trim().max(150, 'สถานที่ยาวเกิน 150 ตัวอักษร').optional(),
    participants: z.string().trim().max(300, 'ผู้เข้าร่วมยาวเกิน 300 ตัวอักษร').optional(),
    description: z.string().trim().max(1000).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.endDate && isValidCalendarDate(value.startDate) && value.endDate < value.startDate) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น' });
    }
    if (!value.startTime && value.endTime) {
      ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'กรุณาระบุเวลาเริ่ม' });
    }
    if (value.endTime && value.startTime && value.startDate === value.endDate && value.endTime <= value.startTime) {
      ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม' });
    }
  });

const TIME_FIELDS = [
  { name: 'startTime', id: 'calendar-event-start-time', label: 'เวลาเริ่ม' },
  { name: 'endTime', id: 'calendar-event-end-time', label: 'เวลาสิ้นสุด' },
] as const;
const DETAIL_FIELDS = [
  { name: 'location', id: 'calendar-event-location', label: 'สถานที่' },
  { name: 'participants', id: 'calendar-event-participants', label: 'ผู้เข้าร่วม' },
] as const;

const CalendarEventDialog = ({ event, initialDate, isSaving, onClose, onSave }: CalendarEventDialogProps) => {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CalendarEventInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      title: event?.title ?? '',
      category: event?.category ?? 'activity',
      startDate: event?.startDate ?? initialDate,
      endDate: event?.endDate ?? initialDate,
      startTime: event?.startTime ?? '',
      endTime: event?.endTime ?? '',
      location: event?.location ?? '',
      participants: event?.participants ?? '',
      description: event?.description ?? '',
    },
  });

  return (
    <Dialog id='calendar-event-dialog' open fullWidth maxWidth='sm' onClose={isSaving ? undefined : ignoreBackdropClose(onClose)}>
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
            {TIME_FIELDS.map(({ name, id, label }) => (
              <Grid key={name} size={{ xs: 12, sm: 6 }}>
                <Controller
                  name={name}
                  control={control}
                  rules={{ deps: TIME_FIELDS.map((field) => field.name) }}
                  render={({ field }) => (
                    <TimeField
                      id={id}
                      label={label}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      error={errors[name]?.message}
                      disabled={isSaving}
                    />
                  )}
                />
              </Grid>
            ))}
            {DETAIL_FIELDS.map(({ name, id, label }) => (
              <Grid key={name} size={{ xs: 12, sm: 6 }}>
                <AppTextField
                  {...register(name)}
                  id={id}
                  label={label}
                  disabled={isSaving}
                  error={Boolean(errors[name])}
                  helperText={errors[name]?.message}
                />
              </Grid>
            ))}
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
