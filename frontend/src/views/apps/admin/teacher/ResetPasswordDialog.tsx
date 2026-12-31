import { z } from 'zod';

// ** MUI Imports
import { Button, Dialog, DialogActions, DialogContent, Grid } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import Fade, { FadeProps } from '@mui/material/Fade';
// ** React Imports
import { ReactElement, Ref, forwardRef, useState } from 'react';

import { AppTextField } from '@/@core/components/form';
import PasswordVisibilityAdornment from '@/@core/components/form/PasswordVisibilityAdornment';
import PasswordStrengthBar from 'react-password-strength-bar';
import { zodResolver } from '@hookform/resolvers/zod';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { LockReset } from '@/@core/components/icon/lucide';

const Transition = forwardRef(function Transition(
  props: FadeProps & { children?: ReactElement<any, any> },
  ref: Ref<unknown>,
) {
  return <Fade ref={ref} {...props} />;
});

interface DialogEditUserInfoType {
  show: boolean;
  data: any;
  onClose: () => void;
  onSubmitForm: (data: any) => void;
}

interface FormData {
  password: string;
}

const ResetPasswordDialog = ({ show, data, onClose, onSubmitForm }: DialogEditUserInfoType) => {
  const defaultValues = {
    password: '',
  };

  const schema = z.object({
    password: z
      .string()
      .min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
      .regex(/^[A-Za-z0-9!@#\$%\^&\*\(\)-_+=\[\]\{\}\\\|;:'",<.>\/?`~]+$/, 'กรุณากรอกเฉพาะภาษาอังกฤษและตัวเลขเท่านั้น'),
  });

  const scoreWords = ['สั้นเกินไป', 'ง่าย', 'พอใช้ได้', 'ดี', 'ยอดเยี่ยม'];
  const [showPassword, setShowPassword] = useState(false);

  // ** Hook
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: zodResolver(schema),
  });

  const onSubmit = (info: FormData) => {
    onSubmitForm({
      ...info,
      id: data?.id,
    });
  };

  return (
    <Dialog
      fullWidth
      open={show}
      maxWidth='sm'
      onClose={ignoreBackdropClose(onClose)}
      slots={{ transition: Transition }}
      aria-labelledby='dialog-reset-password-title'
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <AppDialogTitle
          id='dialog-reset-password-title'
          title='เปลี่ยนรหัสผ่านของครู/อาจารย์'
          description='มีผลทันที เจ้าของบัญชีต้องเข้าสู่ระบบใหม่ด้วยรหัสผ่านใหม่'
          onClose={onClose}
          closeId='dialog-reset-password-close-button'
        />
        <DialogContent>
          <Grid container spacing={4}>
            <Grid size={12}>
              <Controller
                name='password'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <>
                    <AppTextField
                      value={value}
                      type={showPassword ? 'text' : 'password'}
                      onChange={onChange}
                      id='password'
                      label='รหัสผ่าน'
                      placeholder='รหัสผ่าน'
                      error={Boolean(errors.password)}
                      helperText={errors.password?.message as string}
                      required
                      slotProps={{
                        input: {
                          endAdornment: (
                            <PasswordVisibilityAdornment
                              showPassword={showPassword}
                              onToggle={() => setShowPassword(!showPassword)}
                            />
                          ),
                        },
                      }}
                    />
                    <PasswordStrengthBar scoreWords={scoreWords} shortScoreWord={scoreWords[0]} password={value} />
                  </>
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' color='inherit' onClick={onClose}>
            ยกเลิก
          </Button>
          <Button
            startIcon={<LockReset />}
            id='reset-password-submit-button'
            variant='contained'
            type='submit'
            disabled={!isValid || isSubmitting}
          >
            เปลี่ยนรหัสผ่าน
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ResetPasswordDialog;
