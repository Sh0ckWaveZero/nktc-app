'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { z } from 'zod';

import type { ClassroomItem, ClassroomPayload } from '@/hooks/queries/useClassrooms';
import type { DepartmentItem, LevelItem, ProgramItem } from '@/hooks/queries/useDepartments';

interface ClassroomFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData: ClassroomItem | null;
  departments: DepartmentItem[];
  programs: ProgramItem[];
  levels: LevelItem[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ClassroomPayload) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'เปิดใช้งาน' },
  { value: 'inactive', label: 'ปิดใช้งาน' },
] as const;

const schema = z.object({
  classroomId: z.string().trim().min(1, 'กรุณากรอกรหัสห้องเรียน'),
  name: z.string().trim().min(1, 'กรุณากรอกชื่อห้องเรียน'),
  description: z.string().optional(),
  departmentId: z.string().optional(),
  programId: z.string().optional(),
  levelId: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

type ClassroomFormValues = z.infer<typeof schema>;

const ClassroomFormDialog = ({
  open,
  mode,
  initialData,
  departments,
  programs,
  levels,
  isSubmitting,
  onClose,
  onSubmit,
}: ClassroomFormDialogProps) => {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ClassroomFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      classroomId: '',
      name: '',
      description: '',
      departmentId: '',
      programId: '',
      levelId: '',
      status: 'active',
    },
  });

  const selectedDepartmentId = watch('departmentId');
  const filteredPrograms = selectedDepartmentId
    ? programs.filter((program) => !program.departmentId || program.departmentId === selectedDepartmentId)
    : programs;

  useEffect(() => {
    if (!open) return;

    reset({
      classroomId: initialData?.classroomId ?? '',
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      departmentId: initialData?.departmentId ?? '',
      programId: initialData?.programId ?? '',
      levelId: initialData?.levelId ?? '',
      status: initialData?.status ?? 'active',
    });
  }, [initialData, open, reset]);

  const handleFormSubmit = (values: ClassroomFormValues) => {
    onSubmit({
      classroomId: mode === 'create' ? values.classroomId.trim() : undefined,
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      departmentId: values.departmentId || undefined,
      programId: values.programId || undefined,
      levelId: values.levelId || undefined,
      status: values.status,
    });
  };

  return (
    <Dialog open={open} fullWidth maxWidth='sm' onClose={isSubmitting ? undefined : onClose}>
      <DialogTitle>{mode === 'create' ? 'เพิ่มห้องเรียน' : 'แก้ไขข้อมูลห้องเรียน'}</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Box component='form' id='classroom-form' aria-label='แบบฟอร์มห้องเรียน' onSubmit={handleSubmit(handleFormSubmit)}>
          <Grid container spacing={{ xs: 2, sm: 3 }}>
            <Controller
              name='classroomId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    {...field}
                    id='classroom-form-code'
                    fullWidth
                    label='รหัสห้องเรียน'
                    placeholder='เช่น CR001'
                    disabled={mode === 'edit'}
                    error={Boolean(errors.classroomId)}
                    helperText={
                      errors.classroomId?.message || (mode === 'create' ? 'รหัสห้องเรียนแก้ไขไม่ได้หลังสร้างแล้ว' : undefined)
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
                  <TextField
                    {...field}
                    id='classroom-form-name'
                    fullWidth
                    label='ชื่อห้องเรียน'
                    placeholder='เช่น ปวช.1/1-เทคโนโลยีสารสนเทศ'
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
                  <TextField
                    {...field}
                    id='classroom-form-description'
                    fullWidth
                    multiline
                    minRows={3}
                    label='คำอธิบาย'
                    placeholder='อธิบายรายละเอียดของห้องเรียน'
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                  />
                </Grid>
              )}
            />

            <Controller
              name='departmentId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth error={Boolean(errors.departmentId)}>
                    <InputLabel id='classroom-department-label'>แผนก</InputLabel>
                    <Select
                      {...field}
                      id='classroom-form-department-id'
                      labelId='classroom-department-label'
                      label='แผนก'
                    >
                      <MenuItem value=''>ไม่ระบุแผนก</MenuItem>
                      {departments.map((department) => (
                        <MenuItem key={department.id} value={department.id}>
                          {department.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.departmentId && <FormHelperText>{errors.departmentId.message}</FormHelperText>}
                  </FormControl>
                </Grid>
              )}
            />

            <Controller
              name='programId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth error={Boolean(errors.programId)}>
                    <InputLabel id='classroom-program-label'>สาขาวิชา</InputLabel>
                    <Select {...field} id='classroom-form-program-id' labelId='classroom-program-label' label='สาขาวิชา'>
                      <MenuItem value=''>ไม่ระบุสาขา</MenuItem>
                      {filteredPrograms.map((program) => (
                        <MenuItem key={program.id} value={program.id}>
                          {program.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.programId && <FormHelperText>{errors.programId.message}</FormHelperText>}
                  </FormControl>
                </Grid>
              )}
            />

            <Controller
              name='levelId'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth error={Boolean(errors.levelId)}>
                    <InputLabel id='classroom-level-label'>ระดับชั้น</InputLabel>
                    <Select {...field} id='classroom-form-level-id' labelId='classroom-level-label' label='ระดับชั้น'>
                      <MenuItem value=''>ไม่ระบุระดับชั้น</MenuItem>
                      {levels.map((level) => (
                        <MenuItem key={level.id} value={level.id}>
                          {level.levelName}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.levelId && <FormHelperText>{errors.levelId.message}</FormHelperText>}
                  </FormControl>
                </Grid>
              )}
            />

            <Controller
              name='status'
              control={control}
              render={({ field }) => (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth error={Boolean(errors.status)}>
                    <InputLabel id='classroom-status-label'>สถานะ</InputLabel>
                    <Select {...field} id='classroom-form-status' labelId='classroom-status-label' label='สถานะ'>
                      {STATUS_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
                  </FormControl>
                </Grid>
              )}
            />
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: { xs: 3, sm: 6 }, pb: { xs: 3, sm: 5 }, pt: 1, flexWrap: 'wrap', gap: 1 }}>
        <Button
          color='secondary'
          variant='outlined'
          id='cancel-classroom-form-button'
          onClick={onClose}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button
          id='submit-classroom-form-button'
          type='submit'
          form='classroom-form'
          variant='contained'
          disabled={isSubmitting}
        >
          {mode === 'create' ? 'เพิ่มห้องเรียน' : 'บันทึกการแก้ไข'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ClassroomFormDialog;
