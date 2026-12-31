'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Stack } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { Plus } from '@/@core/components/icon/lucide';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import { isValidCalendarDate } from '@/utils/academic-calendar';
import DateField from '@/views/apps/calendar/date-field';

interface CreateAcademicYearDialogProps {
  activeAcademicYear: number;
  suggestedYear: number;
  isSaving: boolean;
  onClose: () => void;
  onSave: (input: AcademicCalendarSettings) => Promise<void>;
}

interface NewYearInput {
  academicYear: number;
  term1Start: string;
  term2Start: string;
}

const validDate = z
  .string()
  .min(1, 'กรุณาระบุวันเปิดภาคเรียน')
  .refine((value) => isValidCalendarDate(value), 'วันที่ไม่ถูกต้อง');

const CreateAcademicYearDialog = ({
  activeAcademicYear,
  suggestedYear,
  isSaving,
  onClose,
  onSave,
}: CreateAcademicYearDialogProps) => {
  const schema = z
    .object({
      academicYear: z
        .number({ message: 'กรุณากรอกปี พ.ศ.' })
        .int()
        .min(activeAcademicYear + 1, 'ต้องมากกว่าปีที่ใช้งาน')
        .max(9999),
      term1Start: validDate,
      term2Start: validDate,
    })
    .superRefine((input, ctx) => {
      if (input.term1Start && Number(input.term1Start.slice(0, 4)) !== input.academicYear - 543) {
        ctx.addIssue({ code: 'custom', path: ['term1Start'], message: 'วันเปิดเทอม 1 ต้องอยู่ในปี พ.ศ. ที่ระบุ' });
      }
      if (
        input.term2Start &&
        input.term1Start &&
        !(input.term2Start > input.term1Start && Number(input.term2Start.slice(0, 4)) <= input.academicYear - 542)
      ) {
        ctx.addIssue({ code: 'custom', path: ['term2Start'], message: 'วันเปิดเทอม 2 ต้องหลังเทอม 1 และไม่เกินปีถัดไป' });
      }
    });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NewYearInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: { academicYear: suggestedYear, term1Start: '', term2Start: '' },
  });
  const handleSave = async (input: NewYearInput): Promise<void> =>
    onSave({
      ...input,
      selectedTerm: 1,
      term1Name: `ภาคเรียนที่ 1/${input.academicYear}`,
      term2Name: `ภาคเรียนที่ 2/${input.academicYear}`,
      startWeekOnMonday: true,
    });
  return (
    <Dialog id='create-academic-year-dialog' open fullWidth maxWidth='xs' onClose={isSaving ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title='เพิ่มปีการศึกษา'
        description='ปีใหม่จะรอเปิดใช้จนกว่าจะกดเปิดใช้ปีนี้ ระหว่างนี้ทุกคนยังใช้ปีเดิม'
        onClose={onClose}
        closeId='close-create-academic-year'
        isCloseDisabled={isSaving}
      />
      <DialogContent>
        <Box component='form' id='create-academic-year-form' onSubmit={handleSubmit(handleSave)} noValidate>
          <Stack sx={{ gap: 4 }}>
            <Controller
              name='academicYear'
              control={control}
              render={({ field }) => (
                <AppTextField
                  id='new-academic-year'
                  label='ปีการศึกษา (พ.ศ.)'
                  type='text'
                  required
                  disabled={isSaving}
                  value={Number.isNaN(field.value) ? '' : String(field.value)}
                  error={Boolean(errors.academicYear)}
                  helperText={errors.academicYear?.message}
                  slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*', maxLength: 4 } }}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
                    field.onChange(digits ? Number(digits) : Number.NaN);
                  }}
                />
              )}
            />
            <Controller
              name='term1Start'
              control={control}
              render={({ field }) => (
                <DateField
                  id='new-year-term-1'
                  label='วันเปิดภาคเรียนที่ 1'
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.term1Start?.message}
                  disabled={isSaving}
                />
              )}
            />
            <Controller
              name='term2Start'
              control={control}
              render={({ field }) => (
                <DateField
                  id='new-year-term-2'
                  label='วันเปิดภาคเรียนที่ 2'
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.term2Start?.message}
                  disabled={isSaving}
                />
              )}
            />
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          id='cancel-create-academic-year'
          variant='outlined'
          color='inherit'
          onClick={onClose}
          disabled={isSaving}
        >
          ยกเลิก
        </Button>
        <Button
          id='submit-create-academic-year'
          type='submit'
          form='create-academic-year-form'
          variant='contained'
          startIcon={<Plus />}
          disabled={isSaving}
        >
          เพิ่มปีการศึกษา
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateAcademicYearDialog;
