'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Eye, EyeOff } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { useCreateUser, useUpdateUser } from '@/hooks/queries/useUsers';
import type { UserDirectoryRow } from './user-row-actions';

type UserRoleValue = 'Admin' | 'Teacher' | 'Student' | 'Parent' | 'User';

const ROLE_OPTIONS: { value: UserRoleValue; label: string }[] = [
  { value: 'Admin', label: 'ผู้ดูแลระบบ' },
  { value: 'Teacher', label: 'ครู' },
  { value: 'Student', label: 'นักเรียน' },
  { value: 'Parent', label: 'ผู้ปกครอง' },
  { value: 'User', label: 'ผู้ใช้งาน' },
];

const createUserSchema = z.object({
  username: z.string().trim().min(1, 'กรุณากรอกชื่อผู้ใช้งาน').max(64, 'ชื่อผู้ใช้งานยาวเกินไป'),
  password: z.string().min(8, 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร').max(128),
  role: z.enum(['Admin', 'Teacher', 'Student', 'Parent', 'User']),
  email: z.string().trim().max(128).refine((v) => v === '' || z.email().safeParse(v).success, 'รูปแบบอีเมลไม่ถูกต้อง'),
  title: z.string().trim().max(32),
  firstName: z.string().trim().max(100),
  lastName: z.string().trim().max(100),
});

const editUserSchema = createUserSchema.omit({ username: true, password: true });

interface FormValues {
  username: string;
  password: string;
  role: UserRoleValue;
  email: string;
  title: string;
  firstName: string;
  lastName: string;
}

interface UserFormDialogProps {
  open: boolean;
  editingUser: UserDirectoryRow | null;
  onClose: () => void;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }
  return (error as { message?: string } | null)?.message || fallback;
};

const toDefaults = (editingUser: UserDirectoryRow | null): FormValues => ({
  username: editingUser?.username ?? '',
  password: '',
  role: (ROLE_OPTIONS.some((opt) => opt.value === editingUser?.role) ? editingUser?.role : 'User') as UserRoleValue,
  email: editingUser?.email ?? '',
  title: editingUser?.account?.title ?? '',
  firstName: editingUser?.account?.firstName ?? '',
  lastName: editingUser?.account?.lastName ?? '',
});

/** หน้าต่างสร้างหรือแก้ไขบัญชีผู้ใช้งาน */
const UserFormDialog = ({ open, editingUser, onClose }: UserFormDialogProps) => {
  const isEditing = Boolean(editingUser);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const isPending = createUser.isPending || updateUser.isPending;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: toDefaults(editingUser),
    resolver: zodResolver((isEditing ? editUserSchema : createUserSchema) as typeof createUserSchema),
    mode: 'onChange',
  });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleFormSubmit = async (values: FormValues) => {
    try {
      if (editingUser) {
        await updateUser.mutateAsync({
          id: editingUser.id,
          role: values.role,
          email: values.email.trim() || null,
          title: values.title.trim() || null,
          firstName: values.firstName.trim() || null,
          lastName: values.lastName.trim() || null,
        });
        toast.success('แก้ไขบัญชีผู้ใช้งานสำเร็จ');
      } else {
        await createUser.mutateAsync({
          username: values.username.trim(),
          password: values.password,
          role: values.role,
          email: values.email.trim() || null,
          title: values.title.trim() || null,
          firstName: values.firstName.trim() || null,
          lastName: values.lastName.trim() || null,
        });
        toast.success('สร้างบัญชีผู้ใช้งานสำเร็จ');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, isEditing ? 'แก้ไขบัญชีผู้ใช้งานไม่สำเร็จ' : 'สร้างบัญชีผู้ใช้งานไม่สำเร็จ'));
    }
  };

  return (
    <Dialog fullWidth maxWidth='sm' open={open} onClose={handleClose} aria-labelledby='user-form-dialog-title'>
      <form noValidate onSubmit={handleSubmit(handleFormSubmit)}>
        <AppDialogTitle
          id='user-form-dialog-title'
          title={isEditing ? `แก้ไขบัญชี ${editingUser?.username}` : 'เพิ่มผู้ใช้งาน'}
          description={isEditing ? 'แก้ไขบทบาท อีเมล หรือชื่อที่แสดงของบัญชี' : 'สร้างบัญชีผู้ใช้งานใหม่ในระบบ'}
          onClose={handleClose}
          closeId='user-form-close-btn'
          isCloseDisabled={isPending}
        />
        <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 4 }}>
          <Stack spacing={3.5}>
            {!isEditing && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <Controller
                  name='username'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id='user-form-username'
                      label='ชื่อผู้ใช้งาน'
                      placeholder='เช่น Admin02'
                      autoFocus
                      fullWidth
                      size='small'
                      disabled={isPending}
                      error={Boolean(errors.username)}
                      helperText={errors.username?.message}
                    />
                  )}
                />
                <Controller
                  name='password'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id='user-form-password'
                      label='รหัสผ่านเริ่มต้น'
                      placeholder='อย่างน้อย 8 ตัวอักษร'
                      type={isPasswordVisible ? 'text' : 'password'}
                      autoComplete='new-password'
                      fullWidth
                      size='small'
                      disabled={isPending}
                      error={Boolean(errors.password)}
                      helperText={errors.password?.message}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton
                                size='small'
                                edge='end'
                                aria-label={isPasswordVisible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                                onClick={() => setIsPasswordVisible((prev) => !prev)}
                              >
                                {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  )}
                />
              </Stack>
            )}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <Controller
                name='role'
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth size='small' error={Boolean(errors.role)} disabled={isPending}>
                    <InputLabel id='user-form-role-label'>บทบาท</InputLabel>
                    <Select {...field} id='user-form-role' labelId='user-form-role-label' label='บทบาท'>
                      {ROLE_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
                  </FormControl>
                )}
              />
              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='user-form-email'
                    label='อีเมล'
                    placeholder='name@example.ac.th (ไม่บังคับ)'
                    fullWidth
                    size='small'
                    disabled={isPending}
                    error={Boolean(errors.email)}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <Controller
                name='title'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='user-form-title'
                    label='คำนำหน้า'
                    placeholder='เช่น นาย'
                    size='small'
                    sx={{ width: { xs: '100%', sm: 140 }, flexShrink: 0 }}
                    disabled={isPending}
                  />
                )}
              />
              <Controller
                name='firstName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='user-form-first-name'
                    label='ชื่อ'
                    fullWidth
                    size='small'
                    disabled={isPending}
                  />
                )}
              />
              <Controller
                name='lastName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='user-form-last-name'
                    label='นามสกุล'
                    fullWidth
                    size='small'
                    disabled={isPending}
                  />
                )}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            id='user-form-cancel-btn'
            variant='outlined'
            color='inherit'
            disabled={isPending}
            onClick={handleClose}
          >
            ยกเลิก
          </Button>
          <Button
            id='user-form-submit-btn'
            type='submit'
            variant='contained'
            disabled={isPending}
            startIcon={isPending ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {isEditing ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้งาน'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default UserFormDialog;
