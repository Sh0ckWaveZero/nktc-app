'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Dialog, DialogActions, DialogContent, Stack } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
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

const validDate = yup
  .string()
  .required('กรุณาระบุวันเปิดภาคเรียน')
  .test('date', 'วันที่ไม่ถูกต้อง', (value) => isValidCalendarDate(value || ''));

const CreateAcademicYearDialog = ({
  activeAcademicYear,
  suggestedYear,
  isSaving,
  onClose,
  onSave,
}: CreateAcademicYearDialogProps) => {
  const schema: yup.ObjectSchema<NewYearInput> = yup.object({
    academicYear: yup
      .number()
      .typeError('กรุณากรอกปี พ.ศ.')
      .integer()
      .min(activeAcademicYear + 1, 'ต้องมากกว่าปีที่ใช้งาน')
      .max(9999)
      .required(),
    term1Start: validDate.test('year', 'วันเปิดเทอม 1 ต้องอยู่ในปี พ.ศ. ที่ระบุ', function (value) {
      const year: number = this.parent.academicYear;
      return !value || Number(value.slice(0, 4)) === year - 543;
    }),
    term2Start: validDate.test('order', 'วันเปิดเทอม 2 ต้องหลังเทอม 1 และไม่เกินปีถัดไป', function (value) {
      const input: NewYearInput = this.parent;
      return (
        !value ||
        !input.term1Start ||
        (value > input.term1Start && Number(value.slice(0, 4)) <= input.academicYear - 542)
      );
    }),
  });
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewYearInput>({
    resolver: yupResolver(schema),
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
    <Dialog id='create-academic-year-dialog' open fullWidth maxWidth='xs' onClose={isSaving ? undefined : onClose}>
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
            <AppTextField
              {...register('academicYear', { valueAsNumber: true })}
              id='new-academic-year'
              label='ปีการศึกษา (พ.ศ.)'
              type='number'
              required
              disabled={isSaving}
              error={Boolean(errors.academicYear)}
              helperText={errors.academicYear?.message}
              slotProps={{ htmlInput: { min: activeAcademicYear + 1, max: 9999 } }}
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
