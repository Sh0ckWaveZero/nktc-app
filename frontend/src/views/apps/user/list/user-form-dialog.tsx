'use client';

import { useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import PasswordStrengthBar from 'react-password-strength-bar';
import * as z from 'zod';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Info, KeyRound, UserRound } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import PasswordVisibilityAdornment from '@/@core/components/form/PasswordVisibilityAdornment';
import { AccountPlus, ContentSaveOutline } from '@/@core/components/icon/lucide';
import { useCreateUser, useUpdateUser } from '@/hooks/queries/useUsers';
import type { UserDirectoryRow } from './user-row-actions';

type UserRoleValue = 'Admin' | 'Executive' | 'Teacher' | 'Student' | 'Parent' | 'User';

interface RoleOption {
  value: UserRoleValue;
  label: string;
  description: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  { value: 'Admin', label: 'ผู้ดูแลระบบ', description: 'จัดการบัญชี สิทธิ์ และการตั้งค่าทั้งหมด' },
  { value: 'Executive', label: 'ผู้บริหาร', description: 'ดูภาพรวมและรายงานสรุปของวิทยาลัย' },
  { value: 'Teacher', label: 'ครู', description: 'บันทึกข้อมูลและดูแลนักเรียนในที่ปรึกษา' },
  { value: 'Student', label: 'นักเรียน', description: 'เข้าดูข้อมูลและประวัติของตนเอง' },
  { value: 'Parent', label: 'ผู้ปกครอง', description: 'ติดตามข้อมูลนักเรียนในความดูแล' },
  { value: 'User', label: 'ผู้ใช้งาน', description: 'สิทธิ์พื้นฐานทั่วไป' },
];

const ROLE_LABEL_MAP = new Map<string, string>(ROLE_OPTIONS.map((opt) => [opt.value, opt.label]));
const SCORE_WORDS = ['สั้นเกินไป', 'ง่าย', 'พอใช้ได้', 'ดี', 'ยอดเยี่ยม'];
const MIN_PASSWORD_LENGTH = 8;

const createUserSchema = z.object({
  username: z.string().trim().min(1, 'กรุณากรอกชื่อผู้ใช้งาน').max(64, 'ชื่อผู้ใช้งานยาวเกินไป'),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร')
    .max(128, 'รหัสผ่านยาวเกินไป'),
  role: z.enum(['Admin', 'Executive', 'Teacher', 'Student', 'Parent', 'User']),
  email: z
    .string()
    .trim()
    .max(128, 'อีเมลยาวเกินไป')
    .refine((v) => v === '' || z.email().safeParse(v).success, 'รูปแบบอีเมลไม่ถูกต้อง'),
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

const SectionHeading = ({ icon, title }: { icon: ReactNode; title: string }) => (
  <Stack direction='row' spacing={1.25} sx={{ alignItems: 'center', color: 'text.primary' }}>
    <Box aria-hidden='true' sx={{ display: 'inline-flex', color: 'text.secondary', '& svg': { width: 16, height: 16 } }}>
      {icon}
    </Box>
    <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600 }}>
      {title}
    </Typography>
  </Stack>
);

const getSubmitIcon = (isPending: boolean, isEditing: boolean) => {
  if (isPending) return <CircularProgress size={16} color='inherit' />;
  return isEditing ? <ContentSaveOutline /> : <AccountPlus />;
};

interface SectionProps {
  control: ReturnType<typeof useForm<FormValues>>['control'];
  errors: ReturnType<typeof useForm<FormValues>>['formState']['errors'];
  isPending: boolean;
}

const AccountSection = ({
  control,
  errors,
  isPending,
  isEditing,
  editingUsername,
  isPasswordVisible,
  onTogglePassword,
}: SectionProps & {
  isEditing: boolean;
  editingUsername?: string;
  isPasswordVisible: boolean;
  onTogglePassword: () => void;
}) => (
  <Stack spacing={3.5}>
    <SectionHeading icon={<KeyRound />} title='ข้อมูลบัญชีเข้าสู่ระบบ' />
    <Grid container spacing={4}>
      {isEditing ? (
        <Grid size={{ xs: 12, sm: 6 }}>
          <AppTextField
            id='user-form-username'
            label='ชื่อผู้ใช้งาน'
            value={editingUsername ?? ''}
            disabled
            helperText='แก้ไขไม่ได้หลังสร้างแล้ว'
          />
        </Grid>
      ) : (
        <>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='username'
              control={control}
              render={({ field }) => (
                <AppTextField
                  {...field}
                  id='user-form-username'
                  label='ชื่อผู้ใช้งาน'
                  placeholder='เช่น admin02'
                  required
                  autoFocus
                  autoComplete='off'
                  disabled={isPending}
                  error={Boolean(errors.username)}
                  helperText={errors.username?.message}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='password'
              control={control}
              render={({ field }) => (
                <Box>
                  <AppTextField
                    {...field}
                    id='user-form-password'
                    label='รหัสผ่านเริ่มต้น'
                    placeholder='อย่างน้อย 8 ตัวอักษร'
                    required
                    type={isPasswordVisible ? 'text' : 'password'}
                    autoComplete='new-password'
                    disabled={isPending}
                    error={Boolean(errors.password)}
                    helperText={errors.password?.message}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <PasswordVisibilityAdornment
                            showPassword={isPasswordVisible}
                            onToggle={onTogglePassword}
                          />
                        ),
                      },
                    }}
                  />
                  {field.value.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                      <PasswordStrengthBar
                        scoreWords={SCORE_WORDS}
                        shortScoreWord={SCORE_WORDS[0]}
                        password={field.value}
                      />
                    </Box>
                  )}
                </Box>
              )}
            />
          </Grid>
        </>
      )}
      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name='role'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='user-form-role'
              select
              label='บทบาท'
              required
              disabled={isPending}
              error={Boolean(errors.role)}
              helperText={errors.role?.message}
              slotProps={{
                select: {
                  renderValue: (selected) => ROLE_LABEL_MAP.get(String(selected)) ?? String(selected),
                },
              }}
            >
              {ROLE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={{ py: 1.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant='body2' sx={{ fontWeight: 500, lineHeight: 1.35 }}>
                      {option.label}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                      {option.description}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </AppTextField>
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: isEditing ? 12 : 6 }}>
        <Controller
          name='email'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='user-form-email'
              type='email'
              label='อีเมล'
              placeholder='name@example.ac.th'
              disabled={isPending}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
          )}
        />
      </Grid>
    </Grid>
    {!isEditing && (
      <Stack
        direction='row'
        spacing={1.5}
        sx={{
          alignItems: 'center',
          px: 2.5,
          py: 1.75,
          borderRadius: 'var(--shape-surface, 8px)',
          border: 1,
          borderColor: 'divider',
          bgcolor: 'customColors.tableHeaderBg',
          color: 'text.secondary',
        }}
      >
        <Box aria-hidden='true' sx={{ display: 'inline-flex', flexShrink: 0 }}>
          <Info size={16} />
        </Box>
        <Typography variant='caption'>ผู้ใช้ใหม่ต้องเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งแรก</Typography>
      </Stack>
    )}
  </Stack>
);

const PersonalSection = ({ control, isPending }: Pick<SectionProps, 'control' | 'isPending'>) => (
  <Stack spacing={3.5} sx={{ borderTop: 1, borderColor: 'divider', pt: 4 }}>
    <SectionHeading icon={<UserRound />} title='ข้อมูลส่วนบุคคล' />
    <Box
      sx={{
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '120px minmax(0, 1fr) minmax(0, 1fr)' },
      }}
    >
      <Controller
        name='title'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='user-form-title'
            label='คำนำหน้า'
            placeholder='เช่น นาย'
            disabled={isPending}
          />
        )}
      />
      <Controller
        name='firstName'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='user-form-first-name'
            label='ชื่อ'
            placeholder='เช่น สมชาย'
            disabled={isPending}
          />
        )}
      />
      <Controller
        name='lastName'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            id='user-form-last-name'
            label='นามสกุล'
            placeholder='เช่น ใจดี'
            disabled={isPending}
          />
        )}
      />
    </Box>
  </Stack>
);

/** หน้าต่างสร้างหรือแก้ไขบัญชีผู้ใช้งาน ใช้โครงและกลุ่มฟิลด์เดียวกับหน้าต่างจัดการครู */
const UserFormDialog = ({ open, editingUser, onClose }: UserFormDialogProps) => {
  const isEditing = Boolean(editingUser);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const isPending = createUser.isPending || updateUser.isPending;

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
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
    const profilePayload = {
      role: values.role,
      email: values.email.trim() || null,
      title: values.title.trim() || null,
      firstName: values.firstName.trim() || null,
      lastName: values.lastName.trim() || null,
    };

    try {
      if (editingUser) {
        await updateUser.mutateAsync({ id: editingUser.id, ...profilePayload });
        toast.success('แก้ไขบัญชีผู้ใช้งานสำเร็จ');
      } else {
        await createUser.mutateAsync({
          username: values.username.trim(),
          password: values.password,
          ...profilePayload,
        });
        toast.success('สร้างบัญชีผู้ใช้งานสำเร็จ');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, isEditing ? 'แก้ไขบัญชีผู้ใช้งานไม่สำเร็จ' : 'สร้างบัญชีผู้ใช้งานไม่สำเร็จ'));
    }
  };

  return (
    <Dialog
      fullWidth
      maxWidth='sm'
      open={open}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='user-form-dialog-title'
    >
      <form noValidate onSubmit={handleSubmit(handleFormSubmit)}>
        <AppDialogTitle
          id='user-form-dialog-title'
          title={isEditing ? `แก้ไขบัญชี ${editingUser?.username}` : 'เพิ่มผู้ใช้งาน'}
          onClose={handleClose}
          closeId='user-form-close-btn'
          isCloseDisabled={isPending}
        />
        <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 5 }}>
          <Stack spacing={5}>
            <AccountSection
              control={control}
              errors={errors}
              isPending={isPending}
              isEditing={isEditing}
              editingUsername={editingUser?.username}
              isPasswordVisible={isPasswordVisible}
              onTogglePassword={() => setIsPasswordVisible((prev) => !prev)}
            />
            <PersonalSection control={control} isPending={isPending} />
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
            disableElevation
            disabled={isPending || !isValid || (isEditing && !isDirty)}
            startIcon={getSubmitIcon(isPending, isEditing)}
          >
            {isEditing ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้งาน'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default UserFormDialog;
