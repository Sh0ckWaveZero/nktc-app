'use client';

import { z } from 'zod';
import Autocomplete from '@mui/material/Autocomplete';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useForm, type DefaultValues } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { useStudent, useUpdateStudent } from '@/hooks/queries/useStudents';
import { useClassrooms, type ClassroomItem } from '@/hooks/queries/useClassrooms';
import useImageCompression from '@/hooks/useImageCompression';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { FcCalendar } from 'react-icons/fc';

interface StudentEditPageProps {
  id: string;
}

const ID_CARD_REGEX = /^\d{13}$/;
const MASKED_ID_CARD_REGEX = /^x-xxxx-xxxxx-x-\d{2}$/i;

const schema = z.object({
  studentId: z.string().min(1, 'กรุณากรอกรหัสนักศึกษา').min(10, 'รหัสนักเรียนต้องมีอย่างน้อย 10 ตัวอักษร'),
  title: z.string().min(1, 'กรุณาเลือกคำนำหน้า'),
  firstName: z.string().min(3, 'ชื่อต้องมีอย่างน้อย 3 ตัวอักษร'),
  lastName: z.string().min(3, 'นามสกุลต้องมีอย่างน้อย 3 ตัวอักษร'),
  classroom: z
    .object({
      id: z.string(),
      name: z.string(),
      department: z.object({ id: z.string(), name: z.string() }).optional(),
      level: z.object({ id: z.string(), levelName: z.string() }).optional(),
    })
    .nullable(),
  idCard: z
    .string()
    .optional()
    .refine(
      (val) => !val || ID_CARD_REGEX.test(val) || MASKED_ID_CARD_REGEX.test(val),
      'เลขประจำตัวประชาชนต้องเป็นตัวเลข 13 หลัก',
    ),
  birthDate: z.date().nullable(),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{10}$/.test(val), 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'),
  addressLine1: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

type FormDataType = z.infer<typeof schema>;

const StudentEditPage = ({ id }: StudentEditPageProps) => {
  const [imgSrc, setImgSrc] = useState<string>('/images/avatars/1.png');
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const { handleInputImageChange, isCompressing } = useImageCompression(setNewAvatar);
  const router = useRouter();
  const searchParams = useSearchParams();
  const classroomParam = searchParams.get('classroom');
  const backHref = classroomParam ? `/apps/student/list?classroom=${classroomParam}` : '/apps/student/list';

  // React Query hooks
  const { data: studentData, isLoading } = useStudent(id);
  const { data: classroomsData = [], isLoading: isClassroomLoading } = useClassrooms();
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();

  const {
    control,
    handleSubmit,
    reset,
    formState: { dirtyFields, errors },
  } = useForm<FormDataType>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      studentId: '',
      title: '',
      firstName: '',
      lastName: '',
      classroom: null,
      idCard: '',
      birthDate: null,
      phone: '',
      addressLine1: '',
      status: 'normal',
    } as DefaultValues<FormDataType>,
  });

  // Populate form when student data loads
  useEffect(() => {
    if (!studentData) return;

    const account = studentData.user?.account;

    reset({
      studentId: studentData.studentId || '',
      title: account?.title || '',
      firstName: account?.firstName || '',
      lastName: account?.lastName || '',
      classroom: studentData.classroom
        ? {
            id: studentData.classroom.id,
            name: studentData.classroom.name,
            department: studentData.classroom.department,
            level: studentData.classroom.level,
          }
        : null,
      idCard: account?.idCard || '',
      birthDate: account?.birthDate ? new Date(account.birthDate) : null,
      phone: account?.phone || '',
      addressLine1: account?.addressLine1 || '',
      status: studentData.status || 'normal',
    });

    // Load existing profile picture if available
    const avatar = account?.avatar;
    if (avatar) {
      setImgSrc(avatar);
    } else {
      setImgSrc('/images/avatars/1.png');
    }
  }, [studentData, reset]);

  const onSubmit = (data: FormDataType) => {
    const accountPayload: {
      title: string;
      firstName: string;
      lastName: string;
      phone?: string;
      birthDate: Date | null;
      addressLine1?: string;
      idCard?: string;
      avatar?: string;
    } = {
      title: data.title,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      birthDate: data.birthDate,
      addressLine1: data.addressLine1,
    };

    if (dirtyFields.idCard && data.idCard && !MASKED_ID_CARD_REGEX.test(data.idCard)) {
      accountPayload.idCard = data.idCard;
    }

    if (dirtyFields.idCard && !data.idCard) {
      accountPayload.idCard = '';
    }

    if (newAvatar) {
      accountPayload.avatar = newAvatar;
    }

    // Structure data for backend update parity
    const updatePayload = {
      studentId: data.studentId,
      status: data.status,
      classroomId: data.classroom?.id,
      account: accountPayload,
    };

    updateStudent(
      { studentId: id, params: updatePayload },
      {
        onSuccess: () => {
          toast.success('ข้อมูลนักเรียนได้รับการแก้ไขแล้ว');
          router.push(backHref);
        },
        onError: (error) => {
          console.error('Error updating student:', error);
          toast.error('ไม่สามารถแก้ไขข้อมูลนักเรียนได้');
        },
      },
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id='student-edit-card'>
      <CardHeader title='แก้ไขข้อมูลนักเรียน' slotProps={{ title: { component: 'h1', variant: 'h5' } }} />
      <CardContent>
        <form id='student-edit-form' onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={{ xs: 3, sm: 4 }}>
            <Grid size={12}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  flexDirection: { xs: 'column', md: 'row' },
                  gap: { xs: 2, sm: 3.5 },
                }}
              >
                <Avatar
                  alt='รูปโปรไฟล์'
                  src={newAvatar ?? imgSrc}
                  variant='rounded'
                  sx={{ width: 120, height: 120 }}
                  slotProps={{
                    img: { onError: () => setImgSrc('/images/avatars/1.png') },
                  }}
                />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant='h6' component='h2'>
                    รูปโปรไฟล์
                  </Typography>
                  <Button
                    id='student-edit-upload-btn'
                    component='label'
                    variant='outlined'
                    htmlFor='account-settings-upload-image'
                    sx={{ mt: 2.5 }}
                  >
                    อัปโหลดรูปใหม่
                    <input
                      hidden
                      type='file'
                      onChange={handleInputImageChange}
                      accept='image/png, image/jpeg'
                      id='account-settings-upload-image'
                    />
                  </Button>
                </Box>
              </Box>
            </Grid>

            <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
              <Typography variant='h6' component='h2'>
                ข้อมูลส่วนตัว
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='studentId'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='student-edit-id-field'
                    fullWidth
                    label='รหัสนักเรียน'
                    placeholder='กรอกรหัสนักเรียน'
                    error={Boolean(errors.studentId)}
                    helperText={errors.studentId?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='title'
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.title)}>
                    <InputLabel id='student-edit-title-label'>คำนำหน้า</InputLabel>
                    <Select
                      {...field}
                      id='student-edit-title-select'
                      labelId='student-edit-title-label'
                      label='คำนำหน้า'
                    >
                      <MenuItem value='นาย'>นาย</MenuItem>
                      <MenuItem value='นางสาว'>นางสาว</MenuItem>
                      <MenuItem value='นาง'>นาง</MenuItem>
                    </Select>
                    {errors.title && <FormHelperText>{errors.title.message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='firstName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='student-edit-first-name-field'
                    fullWidth
                    label='ชื่อ'
                    placeholder='กรอกชื่อ'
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
                  <TextField
                    {...field}
                    id='student-edit-last-name-field'
                    fullWidth
                    label='นามสกุล'
                    placeholder='กรอกนามสกุล'
                    error={Boolean(errors.lastName)}
                    helperText={errors.lastName?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
              <Typography variant='h6' component='h2'>
                ข้อมูลการศึกษา
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='classroom'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    id='student-edit-classroom-autocomplete'
                    value={(value as ClassroomItem) ?? null}
                    options={
                      Array.isArray(classroomsData)
                        ? [...classroomsData].sort((a, b) =>
                            (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'),
                          )
                        : []
                    }
                    loading={isClassroomLoading}
                    onChange={(_, newValue) => onChange(newValue)}
                    getOptionLabel={(option) => option.name || ''}
                    isOptionEqualToValue={(option, val) => option.id === val.id}
                    groupBy={(option: ClassroomItem) => option.department?.name || ''}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label='ชั้นเรียน'
                        error={Boolean(errors.classroom)}
                        helperText={errors.classroom?.message as string}
                      />
                    )}
                    renderOption={(props, option) => (
                      <ListItem {...props} key={option.id}>
                        <ListItemText primary={option.name} secondary={`${option.level?.levelName || ''}`} />
                      </ListItem>
                    )}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={Boolean(errors.status)}>
                    <InputLabel id='student-edit-status-label'>สถานะ</InputLabel>
                    <Select
                      {...field}
                      id='student-edit-status-select'
                      labelId='student-edit-status-label'
                      label='สถานะ'
                    >
                      <MenuItem value='normal'>เรียนอยู่</MenuItem>
                      <MenuItem value='dropout'>ไม่เรียนแล้ว</MenuItem>
                      <MenuItem value='graduated'>จบการศึกษา</MenuItem>
                    </Select>
                    {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={12} sx={{ pt: { xs: 1, sm: 2 } }}>
              <Typography variant='h6' component='h2'>
                ข้อมูลการติดต่อและที่อยู่
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='idCard'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='student-edit-id-card-field'
                    fullWidth
                    label='เลขประจำตัวประชาชน'
                    placeholder='กรอกเลขประจำตัวประชาชน'
                    error={Boolean(errors.idCard)}
                    helperText={errors.idCard?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='birthDate'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <ThaiDatePicker
                    label='วันเกิด'
                    format='dd MMMM yyyy'
                    value={value}
                    onChange={onChange}
                    placeholder='วัน/เดือน/ปี (พ.ศ.)'
                    id='student-edit-birth-date-picker'
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        input: {
                          endAdornment: <FcCalendar fontSize='1.5rem' />,
                        },
                      },
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='phone'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='student-edit-phone-field'
                    fullWidth
                    label='เบอร์โทรศัพท์'
                    placeholder='กรอกเบอร์โทรศัพท์'
                    error={Boolean(errors.phone)}
                    helperText={errors.phone?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={12}>
              <Controller
                name='addressLine1'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id='student-edit-address-field'
                    fullWidth
                    label='ที่อยู่'
                    placeholder='บ้านเลขที่, หมู่, ซอย, ถนน'
                    error={Boolean(errors.addressLine1)}
                    helperText={errors.addressLine1?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={12} sx={{ pt: { xs: 1.5, sm: 2.5 } }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2 }}>
                <Button
                  id='student-edit-submit-btn'
                  variant='contained'
                  type='submit'
                  disabled={isUpdating || isCompressing}
                >
                  {isUpdating ? <CircularProgress size={20} color='inherit' sx={{ mr: 2 }} /> : null}
                  บันทึกข้อมูล
                </Button>
                <Button
                  id='student-edit-cancel-btn'
                  variant='outlined'
                  color='secondary'
                  onClick={() => router.push(backHref)}
                >
                  ยกเลิก
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};

export default StudentEditPage;
