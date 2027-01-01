'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-toastify';
import { isAxiosError } from 'axios';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import { Eye, EyeOff, KeyRound } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import { useResetPasswordForAdmin } from '@/hooks/queries';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, 'กรุณากรอกรหัสผ่านใหม่')
      .min(MIN_PASSWORD_LENGTH, `รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`)
      .max(MAX_PASSWORD_LENGTH, `รหัสผ่านใหม่ต้องไม่เกิน ${MAX_PASSWORD_LENGTH} ตัวอักษร`),
    confirmPassword: z.string().min(1, 'กรุณายืนยันรหัสผ่านใหม่'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน',
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

interface ResetPasswordDialogProps {
  open: boolean;
  userId: string;
  username?: string;
  onClose: () => void;
}

const getErrorMessage = (error: unknown): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน';
  }
  return (error as { message?: string } | null)?.message || 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน';
};

/** หน้าต่างรีเซ็ตรหัสผ่านผู้ใช้งานโดยผู้ดูแลระบบ */
const ResetPasswordDialog = ({ open, userId, username, onClose }: ResetPasswordDialogProps) => {
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const resetPasswordMutation = useResetPasswordForAdmin();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<ResetPasswordFormValues>({
    defaultValues: { newPassword: '', confirmPassword: '' },
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onChange',
  });

  const handleClose = () => {
    if (resetPasswordMutation.isPending) return;
    reset();
    setIsNewPasswordVisible(false);
    setIsConfirmVisible(false);
    onClose();
  };

  const handleFormSubmit = async (values: ResetPasswordFormValues) => {
    try {
      await resetPasswordMutation.mutateAsync({
        id: userId,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      toast.success('รีเซ็ตรหัสผ่านสำเร็จ ผู้ใช้จะต้องเข้าสู่ระบบใหม่');
      reset();
      setIsNewPasswordVisible(false);
      setIsConfirmVisible(false);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Dialog
      fullWidth
      maxWidth='xs'
      open={open}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='user-reset-password-dialog-title'
    >
      <form noValidate onSubmit={handleSubmit(handleFormSubmit)}>
        <AppDialogTitle
          id='user-reset-password-dialog-title'
          title='รีเซ็ตรหัสผ่าน'
          description={username ? `ตั้งรหัสผ่านใหม่สำหรับบัญชี ${username}` : 'ตั้งรหัสผ่านใหม่สำหรับบัญชีผู้ใช้งานนี้'}
          onClose={handleClose}
          closeId='user-reset-password-close-btn'
          isCloseDisabled={resetPasswordMutation.isPending}
        />
        <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 4 }}>
          <Stack spacing={4}>
            <Alert severity='warning'>
              ผู้ใช้จะถูกออกจากระบบทันที ต้องเข้าสู่ระบบใหม่ด้วยรหัสผ่านนี้ และจะถูกบังคับให้เปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งแรก
            </Alert>
            <Controller
              name='newPassword'
              control={control}
              render={({ field }) => (
                <AppTextField
                  {...field}
                  id='user-reset-new-password'
                  label='รหัสผ่านใหม่'
                  placeholder={`อย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`}
                  required
                  type={isNewPasswordVisible ? 'text' : 'password'}
                  autoComplete='new-password'
                  autoFocus
                  size='small'
                  disabled={resetPasswordMutation.isPending}
                  error={Boolean(errors.newPassword)}
                  helperText={errors.newPassword?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            size='small'
                            edge='end'
                            aria-label={isNewPasswordVisible ? 'ซ่อนรหัสผ่านใหม่' : 'แสดงรหัสผ่านใหม่'}
                            onClick={() => setIsNewPasswordVisible((prev) => !prev)}
                          >
                            {isNewPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
            <Controller
              name='confirmPassword'
              control={control}
              render={({ field }) => (
                <AppTextField
                  {...field}
                  id='user-reset-confirm-password'
                  label='ยืนยันรหัสผ่านใหม่'
                  placeholder='กรอกรหัสผ่านใหม่อีกครั้ง'
                  required
                  type={isConfirmVisible ? 'text' : 'password'}
                  autoComplete='new-password'
                  size='small'
                  disabled={resetPasswordMutation.isPending}
                  error={Boolean(errors.confirmPassword)}
                  helperText={errors.confirmPassword?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            size='small'
                            edge='end'
                            aria-label={isConfirmVisible ? 'ซ่อนยืนยันรหัสผ่านใหม่' : 'แสดงยืนยันรหัสผ่านใหม่'}
                            onClick={() => setIsConfirmVisible((prev) => !prev)}
                          >
                            {isConfirmVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            id='user-reset-password-cancel-btn'
            variant='outlined'
            color='inherit'
            disabled={resetPasswordMutation.isPending}
            onClick={handleClose}
          >
            ยกเลิก
          </Button>
          <Button
            id='user-reset-password-confirm-btn'
            type='submit'
            variant='contained'
            color='primary'
            disabled={resetPasswordMutation.isPending || !isValid}
            startIcon={
              resetPasswordMutation.isPending ? (
                <CircularProgress size={16} color='inherit' />
              ) : (
                <KeyRound size={16} />
              )
            }
          >
            บันทึกรหัสผ่านใหม่
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ResetPasswordDialog;
