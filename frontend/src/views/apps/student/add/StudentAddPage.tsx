'use client';

import { renderDepartmentGroup } from '@/components/department-options';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { Controller } from 'react-hook-form';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ThailandAddressTypeahead,
  ThailandAddressValue,
  ThailandAddressValueHelper,
} from '@/@core/styles/libs/thailand-address';
import { useCreateStudent } from '@/hooks/queries/useStudents';
import { useClassrooms } from '@/hooks/queries/useClassrooms';
import type { FieldError } from 'react-hook-form';
import { AppTextField } from '@/@core/components/form';
import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import Icon from '@/@core/components/icon';
import Link from 'next/link';
import { handleKeyDown } from '@/utils/event';
import { hexToRGBA } from '@/@core/utils/hex-to-rgba';
import { alpha, useTheme } from '@mui/material/styles';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { useBeforeUnload } from '@/hooks/useBeforeUnload';
import useImageCompression from '@/hooks/useImageCompression';
import { useRouter } from 'next/navigation';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { useStudentAddForm, STUDENT_STATUS_OPTIONS, type StudentAddFormData } from '@/hooks/features/student';
import { FcCalendar } from '@/@core/components/icon/lucide';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface ClassroomOption {
  id: string;
  name: string;
  description?: string | null;
  status?: string | null;
  departmentId?: string | null;
  programId?: string | null;
  levelId?: string | null;
  department?: { id?: string | null; name?: string | null } | null;
  level?: { id?: string | null; levelName?: string | null } | null;
}

const DEFAULT_IMG = '/images/avatars/1.png';

// ─── Sub-components ────────────────────────────────────────────────────────────

interface StudentProfileUploadProps {
  imgSrc: string;
  isCompressing: boolean;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

const StudentProfileUpload = ({ imgSrc, isCompressing, onImageChange, onReset }: StudentProfileUploadProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: { xs: 'flex-start', sm: 'center' },
      flexDirection: { xs: 'column', md: 'row' },
      gap: { xs: 2, sm: 3.5 },
    }}
  >
    <Avatar src={imgSrc} alt='รูปโปรไฟล์' variant='rounded' sx={{ width: 120, height: 120 }} />
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant='h6' component='h2'>
        รูปโปรไฟล์
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2.5 }}>
        <Button
          id='student-add-upload-btn'
          loading={isCompressing}
          startIcon={<Icon icon='uil:image-upload' />}
          variant='outlined'
          component='label'
          htmlFor='student-profile-upload'
        >
          อัปโหลดรูปภาพ
          <input
            hidden
            type='file'
            onChange={onImageChange}
            accept='image/png, image/jpeg, image/webp'
            id='student-profile-upload'
          />
        </Button>
        <Button id='student-add-image-reset-btn' color='secondary' onClick={onReset}>
          ใช้รูปเริ่มต้น
        </Button>
      </Box>
      <Typography variant='body2' sx={{ mt: 2 }}>
        รองรับไฟล์ PNG, JPEG และ WebP
      </Typography>
    </Box>
  </Box>
);

interface StudentPersonalInfoSectionProps {
  control: any;
  errors: any;
  classrooms: ClassroomOption[];
  isClassroomLoading: boolean;
  onStudentIdChange: (value: string, fieldOnChange: (v: string) => void) => void;
}

const StudentPersonalInfoSection = ({
  control,
  errors,
  classrooms,
  isClassroomLoading,
  onStudentIdChange,
}: StudentPersonalInfoSectionProps) => (
  <>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='studentId'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-id-field'
              required
              label='รหัสนักเรียน'
              placeholder='รหัสนักศึกษา 10-11 หลัก'
              error={!!errors.studentId}
              helperText={errors.studentId?.message as string}
              onChange={(e) => onStudentIdChange(e.target.value, field.onChange)}
              slotProps={{ htmlInput: { maxLength: 11, onKeyDown: (e: KeyboardEvent) => handleKeyDown(e) } }}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='title'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            select
            id='student-add-title-select'
            label='คำนำหน้า'
            required
            error={!!errors.title}
            helperText={errors.title?.message}
          >
            <MenuItem value='นาย'>นาย</MenuItem>
            <MenuItem value='น.ส.'>นางสาว</MenuItem>
          </AppTextField>
        )}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='firstName'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-first-name-field'
              required
              label='ชื่อ'
              placeholder='กรอกชื่อภาษาไทย'
              error={!!errors.firstName}
              helperText={errors.firstName?.message as string}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='lastName'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-last-name-field'
              required
              label='นามสกุล'
              placeholder='กรอกนามสกุลภาษาไทย'
              error={!!errors.lastName}
              helperText={errors.lastName?.message as string}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='classroom'
          control={control}
          render={({ field: { value, onChange } }) => (
            <Autocomplete
              id='student-add-classroom-autocomplete'
              value={value ?? null}
              options={
                Array.isArray(classrooms)
                  ? classrooms.toSorted((a, b) =>
                      (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'),
                    )
                  : []
              }
              loading={isClassroomLoading}
              onChange={(_, newValue) => onChange(newValue)}
              getOptionLabel={(option) => option.name || ''}
              isOptionEqualToValue={(option, val) => option.id === val.id}
              renderGroup={renderDepartmentGroup(classrooms)}
              groupBy={(option) => option.department?.name || ''}
              renderInput={(params) => (
                <AppTextField
                  {...params}
                  required
                  label='ชั้นเรียน'
                  error={!!errors.classroom}
                  helperText={(errors.classroom as FieldError | undefined)?.message}
                />
              )}
              renderOption={(props, option) => (
                <ListItem {...props} key={option.id}>
                  <ListItemText primary={option.name} secondary={option.level?.levelName || ''} />
                </ListItem>
              )}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='idCard'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-id-card-field'
              label='เลขประจำตัวประชาชน'
              placeholder='กรอกเลข 13 หลัก'
              error={!!errors.idCard}
              helperText={errors.idCard?.message as string}
              slotProps={{ htmlInput: { maxLength: 13, onKeyDown: (e: KeyboardEvent) => handleKeyDown(e) } }}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='birthDate'
          control={control}
          render={({ field: { value, onChange } }) => (
            <ThaiDatePicker
              label='วันเกิด'
              format='dd MMMM yyyy'
              value={value}
              onChange={onChange}
              error={!!errors.birthDate}
              helperText={errors.birthDate?.message as string}
              placeholder='วัน/เดือน/ปี (พ.ศ.)'
              id='student-add-birth-date-picker'
              slotProps={{
                textField: {
                  fullWidth: true,
                  input: { endAdornment: <FcCalendar fontSize='1.5rem' /> },
                },
              }}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <FormControl fullWidth>
        <Controller
          name='phone'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-phone-field'
              label='เบอร์โทรศัพท์'
              placeholder='0XXXXXXXXX'
              error={!!errors.phone}
              helperText={errors.phone?.message as string}
              slotProps={{ htmlInput: { maxLength: 10, onKeyDown: (e: KeyboardEvent) => handleKeyDown(e) } }}
            />
          )}
        />
      </FormControl>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Controller
        name='studentStatus'
        control={control}
        render={({ field }) => (
          <AppTextField
            {...field}
            select
            id='student-add-status-select'
            label='สถานะนักเรียน'
            error={!!errors.studentStatus}
            helperText={errors.studentStatus?.message}
          >
            {STUDENT_STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </AppTextField>
        )}
      />
    </Grid>
  </>
);

interface StudentAddressSectionProps {
  control: any;
  errors: any;
  currentAddress: ThailandAddressValue;
  onAddressChange: (val: ThailandAddressValue) => void;
}

const StudentAddressSection = ({ control, errors, currentAddress, onAddressChange }: StudentAddressSectionProps) => {
  const theme = useTheme();

  const addressInputStyle = {
    padding: '15px 14px',
    width: '100%',
    font: 'inherit',
    fontSize: '1rem',
    display: 'block',
    background: 'none',
    boxSizing: 'border-box',
    borderRadius: SHAPE_TOKENS.control,
    lineHeight: '1.4375em',
    color: theme.palette.text.primary,
    border: `1px solid ${alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.45 : 0.6)}`,
  };

  return (
    <>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant='h6' component='h2'>
          ที่อยู่ปัจจุบัน
        </Typography>
      </Box>
      <FormControl fullWidth sx={{ mb: 3 }}>
        <Controller
          name='addressLine1'
          control={control}
          render={({ field }) => (
            <AppTextField
              {...field}
              id='student-add-address-field'
              label='ที่อยู่ (บ้านเลขที่, หมู่, ซอย, ถนน)'
              placeholder='กรอกที่อยู่'
              error={!!errors.addressLine1}
              helperText={errors.addressLine1?.message as string}
            />
          )}
        />
      </FormControl>
      <ThailandAddressTypeahead value={currentAddress} onValueChange={onAddressChange}>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ThailandAddressTypeahead.SubdistrictInput
              id='student-add-subdistrict-input'
              className='sub-district-input'
              style={addressInputStyle as any}
              placeholder='ตำบล / แขวง'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ThailandAddressTypeahead.DistrictInput
              id='student-add-district-input'
              className='district-input'
              style={addressInputStyle as any}
              placeholder='อำเภอ / เขต'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ThailandAddressTypeahead.ProvinceInput
              id='student-add-province-input'
              className='province-input'
              style={addressInputStyle as any}
              placeholder='จังหวัด'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <ThailandAddressTypeahead.PostalCodeInput
              id='student-add-postal-code-input'
              className='postal-code-input'
              style={addressInputStyle as any}
              placeholder='รหัสไปรษณีย์'
            />
          </Grid>
        </Grid>
        <style>{`
          .sub-district-input, .district-input, .province-input, .postal-code-input {
            transition: border-color 0.2s, box-shadow 0.2s;
          }
          .sub-district-input:focus, .district-input:focus, .province-input:focus, .postal-code-input:focus {
            outline: none;
            border-color: ${theme.palette.primary.main} !important;
            box-shadow: 0 0 0 2px ${hexToRGBA(theme.palette.primary.main, 0.2)};
          }
          .sub-district-input::placeholder, .district-input::placeholder, .province-input::placeholder, .postal-code-input::placeholder {
            color: ${theme.palette.text.secondary};
            font-weight: 400;
          }
        `}</style>
        <ThailandAddressTypeahead.Suggestion
          optionItemProps={{ style: { cursor: 'pointer', borderRadius: 'var(--shape-control, 6px)' } }}
        />
      </ThailandAddressTypeahead>
    </>
  );
};

interface StudentFormActionsProps {
  isDirty: boolean;
  isValid: boolean;
  isCheckingStudentId: boolean;
  onReset: () => void;
}

const StudentFormActions = ({ isDirty, isValid, isCheckingStudentId, onReset }: StudentFormActionsProps) => (
  <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2 }}>
    <Button
      id='student-add-submit-btn'
      type='submit'
      variant='contained'
      disabled={!isDirty || !isValid || isCheckingStudentId}
      loading={isCheckingStudentId}
    >
      บันทึกข้อมูลนักเรียน
    </Button>
    <Button id='student-add-reset-btn' type='reset' variant='outlined' color='secondary' onClick={onReset}>
      ล้างข้อมูลทั้งหมด
    </Button>
  </Box>
);

// ─── Main component ────────────────────────────────────────────────────────────

const StudentAddPage = () => {
  const { push } = useRouter();
  const { user } = useAuth();
  const { data: classroomsData = [], isLoading: isClassroomLoading } = useClassrooms();
  const { mutate: createStudent } = useCreateStudent();
  const { reset, control, handleSubmit, errors, isDirty, isValid, setError, clearErrors } = useStudentAddForm();
  useBeforeUnload(isDirty);

  const classroom = useMemo<ClassroomOption[]>(() => {
    if (!classroomsData?.length) return [];
    if (user?.role?.toLowerCase() === 'admin') return classroomsData as ClassroomOption[];
    const advisedClassroomIds = new Set<string>(user?.teacherOnClassroom ?? []);
    return classroomsData.filter((item: ClassroomOption) => advisedClassroomIds.has(item.id));
  }, [classroomsData, user]);

  const [imgSrc, setImgSrc] = useState(DEFAULT_IMG);
  const [currentAddress, setCurrentAddress] = useState<ThailandAddressValue>(() => ThailandAddressValueHelper.empty());
  const [isCheckingStudentId, setIsCheckingStudentId] = useState(false);

  const { handleInputImageChange, isCompressing } = useImageCompression((dataUrl) => setImgSrc(dataUrl));

  const checkDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (checkDebounceRef.current) clearTimeout(checkDebounceRef.current);
    },
    [],
  );

  const handleStudentIdChange = useCallback(
    (value: string, fieldOnChange: (v: string) => void) => {
      fieldOnChange(value);
      if (checkDebounceRef.current) clearTimeout(checkDebounceRef.current);
      if (!value || value.length < 10) {
        clearErrors('studentId');
        return;
      }
      checkDebounceRef.current = setTimeout(async () => {
        setIsCheckingStudentId(true);
        try {
          const { data } = await httpClient.get(`${authConfig.studentEndpoint}/check-id`, {
            params: { studentId: value },
          });
          if (data?.exists) setError('studentId', { type: 'manual', message: 'รหัสนักเรียนนี้มีอยู่ในระบบแล้ว' });
          else clearErrors('studentId');
        } catch {
          /* silently ignore check errors */
        } finally {
          setIsCheckingStudentId(false);
        }
      }, 600);
    },
    [clearErrors, setError],
  );

  const onSubmit = async (data: StudentAddFormData) => {
    if (errors.studentId || !data.classroom) return;

    if (data.studentId && data.studentId.length >= 10) {
      try {
        const { data: checkResult } = await httpClient.get(`${authConfig.studentEndpoint}/check-id`, {
          params: { studentId: data.studentId },
        });
        if (checkResult?.exists) {
          setError('studentId', { type: 'manual', message: 'รหัสนักเรียนนี้มีอยู่ในระบบแล้ว' });
          return;
        }
      } catch {
        /* proceed — backend will validate */
      }
    }

    const { classroom: c, ...rest } = data;
    const classroomFull = c as ClassroomOption;
    const { postalCode, ...addressRest } = currentAddress;
    const student = {
      ...rest,
      ...addressRest,
      postcode: postalCode,
      classroomId: c.id,
      levelId: c.level?.id,
      departmentId: c.department?.id,
      programId: classroomFull.programId ?? undefined,
      avatar: imgSrc === DEFAULT_IMG ? null : imgSrc,
    };

    const toastId = toast.info('กำลังบันทึกข้อมูล...', { autoClose: false, hideProgressBar: true });
    createStudent(
      { userId: user?.id || '', params: student },
      {
        onSuccess: () => {
          toast.dismiss(toastId);
          toast.success('บันทึกข้อมูลสำเร็จ');
          push(`/apps/student/list?classroom=${c.id}`);
        },
        onError: (error: unknown) => {
          const err = error as { response?: { data?: { message?: string; error?: string } } };
          toast.dismiss(toastId);
          toast.error(err?.response?.data?.message || err?.response?.data?.error || 'เกิดข้อผิดพลาด');
        },
      },
    );
  };

  const handleFormReset = () => {
    reset();
    setCurrentAddress(ThailandAddressValueHelper.empty());
  };

  return (
    <Grid id='student-add-container' container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <Button
          id='student-add-back-btn'
          variant='text'
          startIcon={<Icon icon='mdi:arrow-left' fontSize={18} />}
          component={Link}
          href='/apps/student/list'
          sx={{ color: 'text.secondary' }}
        >
          ย้อนกลับ
        </Button>
        <PageSummaryBar screenReaderTitle='เพิ่มนักเรียน' />
      </Grid>
      <Grid size={12}>
        <Card id='student-add-card'>
          <CardContent>
            <form id='student-add-form' onSubmit={handleSubmit(onSubmit)} noValidate>
              <Grid container spacing={{ xs: 3, sm: 4 }}>
                <Grid size={12}>
                  <StudentProfileUpload
                    imgSrc={imgSrc}
                    isCompressing={isCompressing}
                    onImageChange={handleInputImageChange}
                    onReset={() => setImgSrc(DEFAULT_IMG)}
                  />
                </Grid>

                <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
                  <Typography variant='h6' component='h2'>
                    ข้อมูลส่วนตัว
                  </Typography>
                </Grid>

                <StudentPersonalInfoSection
                  control={control}
                  errors={errors}
                  classrooms={classroom}
                  isClassroomLoading={isClassroomLoading}
                  onStudentIdChange={handleStudentIdChange}
                />

                <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
                  <StudentAddressSection
                    control={control}
                    errors={errors}
                    currentAddress={currentAddress}
                    onAddressChange={setCurrentAddress}
                  />
                </Grid>

                <Grid size={12} sx={{ pt: { xs: 1.5, sm: 2.5 } }}>
                  <StudentFormActions
                    isDirty={isDirty}
                    isValid={isValid}
                    isCheckingStudentId={isCheckingStudentId}
                    onReset={handleFormReset}
                  />
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

StudentAddPage.acl = {
  action: 'create',
  subject: 'add-student-page',
};

export default StudentAddPage;
