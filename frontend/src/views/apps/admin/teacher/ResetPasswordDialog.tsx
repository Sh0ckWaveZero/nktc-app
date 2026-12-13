import { z } from 'zod';

// ** MUI Imports
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  Grid,
  IconButton,
  TextField,
  Typography,
  styled,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import Fade, { FadeProps } from '@mui/material/Fade';
// ** React Imports
import React, { Fragment, ReactElement, Ref, forwardRef, useState } from 'react';

import IconifyIcon from '@/@core/components/icon';
import PasswordVisibilityAdornment from '@/@core/components/form/PasswordVisibilityAdornment';
import PasswordStrengthBar from 'react-password-strength-bar';
import { zodResolver } from '@hookform/resolvers/zod';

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

const CustomTextField = styled(TextField)(({ theme }) => ({
  '& .MuiFormLabel-asterisk': {
    color: theme.palette.error.main,
  },
  // when disable background color grey
  '& .Mui-disabled': {
    backgroundColor: theme.palette.background.default,
  },
}));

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
    formState: { errors },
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
      scroll='body'
      onClose={onClose}
      slots={{ transition: Transition }}
      aria-labelledby='dialog-reset-password-title'
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent
          sx={{
            position: 'relative',
            pb: (theme) => `${theme.spacing(8)} !important`,
            px: (theme) => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: (theme) => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`],
          }}
        >
          <IconButton
            size='small'
            onClick={onClose}
            aria-label='ปิด'
            sx={{ position: 'absolute', right: '1rem', top: '1rem' }}
          >
            <IconifyIcon icon='mdi:close' />
          </IconButton>
          <Box sx={{ mb: 8, textAlign: 'center' }}>
            <Typography id='dialog-reset-password-title' variant='h5' sx={{ mb: 3 }}>
              เปลี่ยนรหัสผ่านของครู/อาจารย์
            </Typography>
            <Typography variant='body2'>
              การเปลี่ยนรหัสผ่านนี้จะมีผลทันที และจำทำให้เจ้าของบัญชีจะไม่สามารถใช้งานได้ จนกว่าจะทำการลงชื่อเข้าใจงานด้วย รหัสใหม่อีกครั้ง
            </Typography>
          </Box>

          <Grid container spacing={6}>
            <Grid size={12}>
              <FormControl fullWidth>
                <Controller
                  name='password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange } }) => (
                    <>
                      <CustomTextField
                        value={value}
                        type={showPassword ? 'text' : 'password'}
                        onChange={onChange}
                        id='password'
                        label='รหัสผ่าน'
                        placeholder='รหัสผ่าน'
                        error={Boolean(errors.password)}
                        helperText={errors.password?.message as string}
                        slotProps={{
                          inputLabel: {
                            required: true,
                          },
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
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'center',
            px: (theme) => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pb: (theme) => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`],
          }}
        >
          <Button variant='contained' sx={{ mr: 1 }} type='submit'>
            บันทึกการเปลี่ยนแปลง
          </Button>
          <Button variant='outlined' color='secondary' onClick={onClose}>
            ยกเลิก
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ResetPasswordDialog;
