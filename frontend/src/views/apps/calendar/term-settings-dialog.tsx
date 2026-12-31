'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Grid,
  Skeleton,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { ContentSaveOutline, Restore } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { fetchCalendarSettingsForYear } from '@/hooks/queries/useAcademicCalendar';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import {
  createEmptyCalendarSettings,
  getAcademicWeeks,
  getLastStudyDay,
  getTermName,
  isValidCalendarDate,
  VOCATIONAL_CERTIFICATE_WEEKS,
  VOCATIONAL_DIPLOMA_WEEKS,
} from '@/utils/academic-calendar';

import { getCalendarErrorMessage } from './calendar-errors';
import DateField from './date-field';

interface TermSettingsDialogProps {
  initialSettings: AcademicCalendarSettings;
  isSaving: boolean;
  onClose: () => void;
  onSave: (settings: AcademicCalendarSettings) => Promise<void>;
}

const validDate = z
  .string()
  .min(1, 'กรุณาระบุวันที่')
  .refine((value) => isValidCalendarDate(value), 'วันที่ไม่ถูกต้อง');

const schema = z
  .object({
    academicYear: z.number().int().min(544).max(9999),
    selectedTerm: z.union([z.literal(1), z.literal(2)]),
    term1Start: validDate,
    term2Start: validDate,
    term1Name: z.string().trim().min(1, 'กรุณาระบุชื่อภาคเรียน').max(100),
    term2Name: z.string().trim().min(1, 'กรุณาระบุชื่อภาคเรียน').max(100),
    startWeekOnMonday: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.term2Start && isValidCalendarDate(value.term1Start) && value.term2Start <= value.term1Start) {
      ctx.addIssue({ code: 'custom', path: ['term2Start'], message: 'วันเปิดเทอม 2 ต้องหลังวันเปิดเทอม 1' });
    }
  });

const useTermSettingsForm = (initialSettings: AcademicCalendarSettings, onSave: TermSettingsDialogProps['onSave']) => {
  const [yearInput, setYearInput] = useState(String(initialSettings.academicYear));
  const [isLoadingYear, setIsLoadingYear] = useState(false);
  const [isNewYear, setIsNewYear] = useState(!initialSettings.term1Start);
  const savedSettings = useRef(initialSettings);
  const form = useForm<AcademicCalendarSettings>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: initialSettings,
  });

  const loadYear = async () => {
    const year = Number(yearInput);
    if (!/^\d{4}$/.test(yearInput) || year < 544) {
      form.setError('academicYear', { message: 'กรุณาระบุปี พ.ศ. 4 หลักที่ถูกต้อง' });
      return;
    }
    form.clearErrors('academicYear');
    if (year === form.getValues('academicYear')) return;

    setIsLoadingYear(true);
    try {
      const settings = await fetchCalendarSettingsForYear(year);
      savedSettings.current = settings ?? createEmptyCalendarSettings(year);
      setIsNewYear(!settings);
      form.reset(savedSettings.current);
    } catch (error) {
      form.setError('academicYear', {
        message: getCalendarErrorMessage(error, 'ไม่สามารถโหลดข้อมูลปีการศึกษานี้ได้'),
      });
    } finally {
      setIsLoadingYear(false);
    }
  };

  const restore = () => {
    form.reset(savedSettings.current);
    setYearInput(String(savedSettings.current.academicYear));
  };

  const submit = form.handleSubmit(async (settings) => {
    if (isLoadingYear || yearInput !== String(settings.academicYear)) {
      form.setError('academicYear', { message: 'กรุณาโหลดข้อมูลปีการศึกษาก่อนบันทึก' });
      return;
    }
    await onSave(settings);
  });

  return { form, yearInput, setYearInput, isLoadingYear, isNewYear, loadYear, restore, submit };
};

const WeeksPreview = ({ settings }: { settings: AcademicCalendarSettings }) => {
  const start = settings.selectedTerm === 1 ? settings.term1Start : settings.term2Start;
  const weeks = isValidCalendarDate(start || '') ? getAcademicWeeks(settings) : [];
  const dates = weeks.length
    ? [
        { label: 'วันเปิดภาคเรียน', date: weeks[0].start },
        { label: 'ปวส. เรียนถึง', date: getLastStudyDay(weeks[VOCATIONAL_DIPLOMA_WEEKS - 1]) },
        { label: 'ปวช. เรียนถึง', date: getLastStudyDay(weeks[VOCATIONAL_CERTIFICATE_WEEKS - 1]) },
      ]
    : [];

  return (
    <Box
      id='term-weeks-preview'
      sx={{ p: 4, border: 1, borderColor: 'divider', borderRadius: 'var(--shape-surface, 8px)' }}
    >
      <Typography variant='subtitle2' sx={{ mb: 2 }}>
        {getTermName(settings)}
      </Typography>
      {dates.length > 0 ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: { xs: 2, sm: 6 } }}>
          {dates.map(({ label, date }) => (
            <Box key={label}>
              <Typography variant='body2' color='text.secondary'>
                {label}
              </Typography>
              <Typography sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatThaiDate(date)}</Typography>
            </Box>
          ))}
        </Stack>
      ) : (
        <Typography variant='body2' color='text.secondary'>
          ระบุวันเปิดภาคเรียนเพื่อดูวันสิ้นสุดของแต่ละระดับ
        </Typography>
      )}
    </Box>
  );
};

const TermSettingsDialog = ({ initialSettings, isSaving, onClose, onSave }: TermSettingsDialogProps) => {
  const { form, yearInput, setYearInput, isLoadingYear, isNewYear, loadYear, restore, submit } = useTermSettingsForm(
    initialSettings,
    onSave,
  );
  const {
    control,
    setValue,
    formState: { errors },
  } = form;
  const values = useWatch({ control }) as AcademicCalendarSettings;
  const nameField = values.selectedTerm === 2 ? 'term2Name' : 'term1Name';
  const disabled = isSaving || isLoadingYear;

  return (
    <Dialog id='term-settings-dialog' open fullWidth maxWidth='sm' onClose={disabled ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title='กำหนดวันเปิดภาคเรียน'
        description={`ระบบนับสัปดาห์ให้จากวันเปิดเทอม ปวส. ${VOCATIONAL_DIPLOMA_WEEKS} สัปดาห์ และ ปวช. ${VOCATIONAL_CERTIFICATE_WEEKS} สัปดาห์`}
        onClose={onClose}
        closeId='close-term-settings'
        isCloseDisabled={disabled}
      />
      <DialogContent>
        <Box component='form' id='term-settings-form' onSubmit={submit} noValidate>
          <Grid container spacing={4}>
            <Grid size={12}>
              <AppTextField
                id='academic-year-input'
                label='ปีการศึกษา (พ.ศ.)'
                value={yearInput}
                onChange={(event) => setYearInput(event.target.value)}
                onBlur={loadYear}
                error={Boolean(errors.academicYear)}
                helperText={
                  errors.academicYear?.message ||
                  (isNewYear ? 'ปีนี้ยังไม่มีข้อมูล กรุณากำหนดวันเปิดทั้งสองเทอม' : 'เปลี่ยนปีเพื่อโหลดข้อมูลที่บันทึกไว้')
                }
                disabled={disabled}
                slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 4 } }}
              />
            </Grid>
            {isLoadingYear ? (
              <Grid size={12}>
                <Skeleton variant='rounded' height={280} aria-label='กำลังโหลดปีการศึกษา' />
              </Grid>
            ) : (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='term1Start'
                    control={control}
                    render={({ field }) => (
                      <DateField
                        id='term-1-start-date'
                        label='วันเปิดภาคเรียนที่ 1'
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.term1Start?.message}
                        disabled={disabled}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='term2Start'
                    control={control}
                    render={({ field }) => (
                      <DateField
                        id='term-2-start-date'
                        label='วันเปิดภาคเรียนที่ 2'
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.term2Start?.message}
                        disabled={disabled}
                      />
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <Typography variant='body2' sx={{ mb: 2 }}>
                    ภาคเรียนที่แสดงในปฏิทิน
                  </Typography>
                  <SegmentedControl
                    value={values.selectedTerm === 2 ? '2' : '1'}
                    onChange={(term) => setValue('selectedTerm', term === '2' ? 2 : 1, { shouldDirty: true })}
                    aria-label='ภาคเรียนที่แสดงในปฏิทิน'
                    options={[
                      { value: '1', label: `เทอม 1/${values.academicYear}`, id: 'settings-select-term-1' },
                      { value: '2', label: `เทอม 2/${values.academicYear}`, id: 'settings-select-term-2' },
                    ]}
                  />
                </Grid>
                <Grid size={12}>
                  <Controller
                    key={nameField}
                    name={nameField}
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='current-term-name'
                        label='ชื่อเรียกภาคเรียนนี้'
                        required
                        disabled={disabled}
                        error={Boolean(errors[nameField])}
                        helperText={errors[nameField]?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <Controller
                    name='startWeekOnMonday'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            id='start-week-on-monday'
                            checked={field.value}
                            onChange={field.onChange}
                            disabled={disabled}
                          />
                        }
                        label='เริ่มนับสัปดาห์ใหม่ทุกวันจันทร์'
                      />
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <WeeksPreview settings={values} />
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          id='restore-term-settings'
          color='inherit'
          startIcon={<Restore />}
          disabled={disabled}
          onClick={restore}
          sx={{ mr: 'auto' }}
        >
          คืนค่าเดิม
        </Button>
        <Button id='cancel-term-settings' variant='outlined' color='inherit' onClick={onClose} disabled={disabled}>
          ยกเลิก
        </Button>
        <Button
          id='save-term-settings'
          type='submit'
          form='term-settings-form'
          variant='contained'
          startIcon={<ContentSaveOutline />}
          disabled={disabled}
        >
          บันทึก
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TermSettingsDialog;
