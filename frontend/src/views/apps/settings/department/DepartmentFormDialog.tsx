'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, DialogActions, DialogContent, Grid, MenuItem } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { z } from 'zod';

import { AppTextField } from '@/@core/components/form';
import type { DepartmentItem, DepartmentPayload } from '@/hooks/queries/useDepartments';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ContentSaveOutline, Plus } from '@/@core/components/icon/lucide';

interface DepartmentFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData: DepartmentItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: DepartmentPayload) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const schema = z.object({
  departmentId: z.string().trim().min(1, 'กรุณากรอกรหัสแผนก'),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อแผนก'),
  description: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

type DepartmentFormValues = z.infer<typeof schema>;

const DepartmentFormDialog = ({
  open,
  mode,
  initialData,
  isSubmitting,
  onClose,
  onSubmit,
}: DepartmentFormDialogProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      departmentId: '',
      name: '',
      description: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (!open) return;

    reset({
      departmentId: initialData?.departmentId ?? '',
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      status: initialData?.status ?? 'active',
    });
  }, [initialData, open, reset]);

  const handleFormSubmit = (values: DepartmentFormValues) => {
    onSubmit({
      departmentId: mode === 'create' ? values.departmentId?.trim() || undefined : undefined,
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      status: values.status,
    });
  };

  return (
    <Dialog open={open} fullWidth maxWidth='sm' onClose={isSubmitting ? undefined : onClose}>
      <AppDialogTitle
        title={mode === 'create' ? 'เพิ่มแผนกวิชา' : 'แก้ไขข้อมูลแผนกวิชา'}
        isCloseDisabled={isSubmitting}
        onClose={onClose}
        closeId='close-department-form-button'
      />
      <DialogContent>
        <Box
          component='form'
          id='department-form'
          aria-label='แบบฟอร์มแผนกวิชา'
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <Grid container spacing={4}>
            <Controller
              name='departmentId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='department-form-code'
                    label='รหัสแผนก'
                    placeholder='เช่น D011'
                    disabled={mode === 'edit'}
                    error={Boolean(errors.departmentId)}
                    helperText={
                      errors.departmentId?.message || (mode === 'create' ? 'รหัสแผนกแก้ไขไม่ได้หลังสร้างแล้ว' : undefined)
                    }
                  />
                </Grid>
              )}
            />

            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='department-form-name'
                    label='ชื่อแผนก'
                    placeholder='เช่น แผนกวิชาเทคโนโลยีสารสนเทศ'
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                  />
                </Grid>
              )}
            />

            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <Grid size={12}>
                  <AppTextField
                    {...field}
                    id='department-form-description'
                    multiline
                    minRows={3}
                    label='คำอธิบาย'
                    placeholder='อธิบายขอบเขตหรือรายละเอียดของแผนกวิชา'
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                  />
                </Grid>
              )}
            />

            <Controller
              name='status'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <AppTextField
                    {...field}
                    id='department-form-status'
                    select
                    label='สถานะ'
                    error={Boolean(errors.status)}
                    helperText={errors.status?.message}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </AppTextField>
                </Grid>
              )}
            />
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          variant='outlined'
          color='inherit'
          id='cancel-department-form-button'
          onClick={onClose}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button
          startIcon={mode === 'create' ? <Plus /> : <ContentSaveOutline />}
          id='submit-department-form-button'
          type='submit'
          form='department-form'
          variant='contained'
          disabled={isSubmitting}
        >
          {mode === 'create' ? 'เพิ่มแผนกวิชา' : 'บันทึกการแก้ไข'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DepartmentFormDialog;
