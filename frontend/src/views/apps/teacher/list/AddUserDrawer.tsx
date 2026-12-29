import { z } from 'zod';
import { Box, Button, Drawer, FormControl, DialogActions, DialogContent, Stack } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import React, { useState } from 'react';
import PasswordStrengthBar from 'react-password-strength-bar';
import { PatternFormat } from 'react-number-format';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppTextField } from '@/@core/components/form';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import JobTitleSelect from './components/JobTitleSelect';
import PasswordVisibilityAdornment from '@/@core/components/form/PasswordVisibilityAdornment';
import { AccountPlus, FcCalendar } from '@/@core/components/icon/lucide';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface SidebarAddTeacherType {
  open: boolean;
  toggle: () => void;
  data: any;
  onSubmitForm: (data: any) => void;
}

const MAX_BIRTH_DATE = new Date();

interface UserData {
  fullName: string;
  username: string;
  password: string;
  idCard: string;
  birthDate: Date | null;
  jobTitle: string;
}

const AddTeacherDrawer = (props: SidebarAddTeacherType) => {
  // ** Props
  const { open, toggle, onSubmitForm } = props;

  const schema = z
    .object({
      fullName: z
        .string()
        .min(3, 'ชื่อ-นามสกุลต้องมีอย่างน้อย 3 ตัวอักษร')
        .refine((value) => value.split(' ').length > 1, 'ต้องมีเว้นวรรคระหว่าง ชื่อและนามสกุล')
        .regex(/^[\u0E00-\u0E7F\s]+$/, 'กรุณากรอกเฉพาะภาษาไทยเท่านั้น'),
      username: z
        .string()
        .min(3, 'ชื่อผู้ใช้งานระบบต้องมีอย่างน้อย 3 ตัวอักษร')
        .regex(/^[A-Za-z0-9]+$/, 'กรุณากรอกเฉพาะภาษาอังกฤษและตัวเลขเท่านั้น'),
      password: z
        .string()
        .min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
        .regex(/^[A-Za-z0-9!@#\$%\^&\*\(\)-_+=\[\]\{\}\\\|;:'",<.>\/?`~]+$/, 'กรุณากรอกเฉพาะภาษาอังกฤษและตัวเลขเท่านั้น'),
      birthDate: z.date().nullable(),
      idCard: z.string().optional(),
      jobTitle: z.string().optional(),
    })
    .refine(
      async (data) => {
        if (data.username) {
          return !props.data.find((item: any) => item.username === data.username);
        }
        return true;
      },
      {
        message: 'ชื่อผู้ใช้งานนี้มีอยู่แล้ว',
        path: ['username'],
      },
    );

  const defaultValues = {
    fullName: '',
    username: '',
    password: '',
    idCard: '',
    birthDate: null,
    jobTitle: '',
  };

  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues,
    mode: 'onSubmit',
    resolver: zodResolver(schema),
  });

  const onSubmit: any = (info: UserData) => {
    toggle();
    reset();
    onSubmitForm(info);
  };

  const handleClose = () => {
    toggle();
    reset();
  };

  const scoreWords = ['สั้นเกินไป', 'ง่าย', 'พอใช้ได้', 'ดี', 'ยอดเยี่ยม'];
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      slotProps={{ paper: { 'aria-labelledby': 'add-teacher-drawer-title' } }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 'min(100vw, 400px)', sm: 400 } } }}
    >
      <AppDialogTitle
        id='add-teacher-drawer-title'
        title='เพิ่มรายชื่อครู/อาจารย์'
        onClose={handleClose}
        closeId='add-teacher-drawer-close'
      />
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={4}>
            <FormControl fullWidth>
              <Controller
                name='fullName'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <AppTextField
                    id='fullName'
                    value={value}
                    label='ชื่อ-นามสกุล'
                    onChange={onChange}
                    placeholder='ชื่อ นามสกุล'
                    required
                    error={Boolean(errors.fullName)}
                    helperText={errors.fullName ? errors.fullName.message : ''}
                  />
                )}
              />
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='username'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <AppTextField
                    id='username'
                    value={value}
                    label='ชื่อเข้าใช้งานระบบ'
                    onChange={onChange}
                    placeholder='nkxxx'
                    error={Boolean(errors.username)}
                    helperText={errors.username ? errors.username.message : ''}
                    required
                  />
                )}
              />
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='password'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <React.Fragment>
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
                  </React.Fragment>
                )}
              />
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='idCard'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <PatternFormat
                    value={value}
                    onChange={onChange}
                    id='idCard'
                    label='เลขที่บัตรประจำตัวประชาชน'
                    format='# #### ##### ## #'
                    allowEmptyFormatting
                    mask='x'
                    customInput={AppTextField}
                  />
                )}
              />
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='birthDate'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <ThaiDatePicker
                    id='birthDate'
                    label='วันเกิด'
                    value={value ? new Date(value) : null}
                    onChange={onChange}
                    format='d MMMM yyyy'
                    maxDate={MAX_BIRTH_DATE}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                      },
                      htmlInput: {
                        placeholder: 'วัน/เดือน/ปี (พ.ศ.)',
                      },
                      input: {
                        endAdornment: <FcCalendar />,
                      },
                    }}
                  />
                )}
              />
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='jobTitle'
                control={control}
                render={({ field: { value, onChange } }) => <JobTitleSelect value={value ?? ''} onChange={onChange} />}
              />
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button id='add-teacher-cancel-button' variant='outlined' color='inherit' onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button id='add-teacher-submit-button' type='submit' variant='contained' startIcon={<AccountPlus />}>
            เพิ่มรายชื่อ
          </Button>
        </DialogActions>
      </form>
    </Drawer>
  );
};

export default AddTeacherDrawer;
