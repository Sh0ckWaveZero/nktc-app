import { useMemo, useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { PatternFormat } from 'react-number-format';
import PasswordStrengthBar from 'react-password-strength-bar';
import { z } from 'zod';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { KeyRound, UserRound } from 'lucide-react';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { AppTextField } from '@/@core/components/form';
import PasswordVisibilityAdornment from '@/@core/components/form/PasswordVisibilityAdornment';
import { AccountPlus, FcCalendar } from '@/@core/components/icon/lucide';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import useImageCompression from '@/hooks/useImageCompression';
import JobTitleSelect from './components/JobTitleSelect';
import TeacherAvatarField from './components/TeacherAvatarField';
import type { AddTeacherInfo } from './utils/teacherUtils';

interface ExistingTeacherEntry {
  username?: string | null;
  user?: { username?: string | null } | null;
}

interface SidebarAddTeacherProps {
  open: boolean;
  toggle: () => void;
  data: ReadonlyArray<ExistingTeacherEntry>;
  onSubmitForm: (data: AddTeacherInfo) => void;
}

const MAX_BIRTH_DATE = new Date();
const MIN_NAME_LENGTH = 3;
const MIN_USERNAME_LENGTH = 3;
const MIN_PASSWORD_LENGTH = 8;
const SCORE_WORDS = ['สั้นเกินไป', 'ง่าย', 'พอใช้ได้', 'ดี', 'ยอดเยี่ยม'];
const THAI_NAME_REGEX = /^[\u0E00-\u0E7F\s]+$/;
const USERNAME_REGEX = /^[A-Za-z0-9]+$/;
const PASSWORD_REGEX = /^[A-Za-z0-9!@#$%^&*()\-_+=[\]{}\\|;:'",<.>/?`~]+$/;

const buildAddTeacherSchema = (existingUsernames: Set<string>) =>
  z.object({
    firstName: z
      .string()
      .trim()
      .min(MIN_NAME_LENGTH, 'ชื่อต้องมีอย่างน้อย 3 ตัวอักษร')
      .regex(THAI_NAME_REGEX, 'กรุณากรอกเฉพาะภาษาไทยเท่านั้น'),
    lastName: z
      .string()
      .trim()
      .min(MIN_NAME_LENGTH, 'นามสกุลต้องมีอย่างน้อย 3 ตัวอักษร')
      .regex(THAI_NAME_REGEX, 'กรุณากรอกเฉพาะภาษาไทยเท่านั้น'),
    username: z
      .string()
      .trim()
      .min(MIN_USERNAME_LENGTH, 'ชื่อผู้ใช้งานต้องมีอย่างน้อย 3 ตัวอักษร')
      .regex(USERNAME_REGEX, 'กรุณากรอกเฉพาะภาษาอังกฤษและตัวเลขเท่านั้น')
      .refine((value) => !existingUsernames.has(value), 'ชื่อผู้ใช้งานนี้มีอยู่แล้ว'),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
      .regex(PASSWORD_REGEX, 'กรุณากรอกเฉพาะภาษาอังกฤษ ตัวเลข และสัญลักษณ์พื้นฐานเท่านั้น'),
    birthDate: z.date().nullable(),
    idCard: z.string().optional(),
    jobTitle: z.string().optional(),
  });

type AddTeacherFormValues = z.infer<ReturnType<typeof buildAddTeacherSchema>>;

const DEFAULT_VALUES: AddTeacherFormValues = {
  firstName: '',
  lastName: '',
  username: '',
  password: '',
  idCard: '',
  birthDate: null,
  jobTitle: '',
};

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

/** หน้าต่างเพิ่มครูหรืออาจารย์ใหม่ ใช้โครงและฟิลด์เดียวกับหน้าแก้ไข */
const AddTeacherDrawer = ({ open, toggle, data, onSubmitForm }: SidebarAddTeacherProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [pendingAvatar, setPendingAvatar] = useState<string | null | undefined>(undefined);
  const { handleInputImageChange, isCompressing } = useImageCompression((compressed) => setPendingAvatar(compressed));

  const schema = useMemo(() => {
    const existingUsernames = new Set(
      (data ?? [])
        .map((item) => item.username ?? item.user?.username)
        .filter((username): username is string => Boolean(username)),
    );
    return buildAddTeacherSchema(existingUsernames);
  }, [data]);

  const {
    reset,
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<AddTeacherFormValues>({
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
    resolver: zodResolver(schema),
  });
  const [firstName, lastName] = useWatch({ control, name: ['firstName', 'lastName'] });

  const handleClose = () => {
    reset();
    setShowPassword(false);
    setPendingAvatar(undefined);
    toggle();
  };

  const handleFormSubmit = (info: AddTeacherFormValues) => {
    const payload: AddTeacherInfo = {
      fullName: `${info.firstName.trim()} ${info.lastName.trim()}`,
      username: info.username.trim(),
      password: info.password,
      idCard: info.idCard ?? '',
      birthDate: info.birthDate,
      jobTitle: info.jobTitle ?? '',
      ...(pendingAvatar ? { avatar: pendingAvatar } : {}),
    };
    reset();
    setShowPassword(false);
    setPendingAvatar(undefined);
    toggle();
    onSubmitForm(payload);
  };

  return (
    <Dialog
      id='add-teacher-drawer'
      fullWidth
      maxWidth='sm'
      open={open}
      onClose={ignoreBackdropClose(handleClose)}
      aria-labelledby='add-teacher-drawer-title'
    >
      <form noValidate onSubmit={handleSubmit(handleFormSubmit)}>
        <AppDialogTitle
          id='add-teacher-drawer-title'
          title='เพิ่มครู/อาจารย์'
          onClose={handleClose}
          closeId='add-teacher-drawer-close'
        />
        <DialogContent sx={{ borderTop: 1, borderColor: 'divider', pt: 4, pb: 5 }}>
          <Stack spacing={5}>
            <TeacherAvatarField
              pendingAvatar={pendingAvatar}
              displayName={`${firstName ?? ''} ${lastName ?? ''}`}
              isCompressing={isCompressing}
              disabled={isSubmitting}
              onFileChange={handleInputImageChange}
              onRemove={() => setPendingAvatar(null)}
            />
            <Stack spacing={3.5}>
              <SectionHeading icon={<KeyRound />} title='ข้อมูลบัญชีเข้าสู่ระบบ' />
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='firstName'
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='firstName'
                        label='ชื่อ'
                        placeholder='เช่น สมชาย'
                        required
                        autoFocus
                        error={Boolean(errors.firstName)}
                        helperText={errors.firstName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='lastName'
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='lastName'
                        label='นามสกุล'
                        placeholder='เช่น ใจดี'
                        required
                        error={Boolean(errors.lastName)}
                        helperText={errors.lastName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='username'
                    control={control}
                    render={({ field }) => (
                      <AppTextField
                        {...field}
                        id='username'
                        label='ชื่อผู้ใช้งาน'
                        placeholder='เช่น nk001'
                        required
                        autoComplete='off'
                        error={Boolean(errors.username)}
                        helperText={errors.username?.message || 'ภาษาอังกฤษหรือตัวเลข อย่างน้อย 3 ตัว'}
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
                          id='password'
                          type={showPassword ? 'text' : 'password'}
                          label='รหัสผ่าน'
                          placeholder='อย่างน้อย 8 ตัวอักษร'
                          required
                          autoComplete='new-password'
                          error={Boolean(errors.password)}
                          helperText={errors.password?.message}
                          slotProps={{
                            input: {
                              endAdornment: (
                                <PasswordVisibilityAdornment
                                  showPassword={showPassword}
                                  onToggle={() => setShowPassword((prev) => !prev)}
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
              </Grid>
            </Stack>

            <Stack spacing={3.5} sx={{ borderTop: 1, borderColor: 'divider', pt: 4 }}>
              <SectionHeading icon={<UserRound />} title='ข้อมูลเพิ่มเติม' />
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='jobTitle'
                    control={control}
                    render={({ field }) => <JobTitleSelect value={field.value ?? ''} onChange={field.onChange} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='birthDate'
                    control={control}
                    render={({ field }) => (
                      <ThaiDatePicker
                        id='birthDate'
                        label='วันเกิด'
                        value={field.value ? new Date(field.value) : null}
                        onChange={field.onChange}
                        format='d MMMM yyyy'
                        maxDate={MAX_BIRTH_DATE}
                        slotProps={{
                          textField: { fullWidth: true },
                          htmlInput: { placeholder: 'วัน/เดือน/ปี (พ.ศ.)' },
                          input: { endAdornment: <FcCalendar /> },
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <Controller
                    name='idCard'
                    control={control}
                    render={({ field }) => (
                      <PatternFormat
                        {...field}
                        id='idCard'
                        label='เลขที่บัตรประจำตัวประชาชน'
                        placeholder='1 2345 67890 12 3'
                        format='# #### ##### ## #'
                        customInput={AppTextField}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button id='add-teacher-cancel-button' variant='outlined' color='inherit' onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button
            id='add-teacher-submit-button'
            type='submit'
            variant='contained'
            disableElevation
            startIcon={<AccountPlus />}
            disabled={!isValid || isSubmitting || isCompressing}
          >
            เพิ่มครู/อาจารย์
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddTeacherDrawer;
