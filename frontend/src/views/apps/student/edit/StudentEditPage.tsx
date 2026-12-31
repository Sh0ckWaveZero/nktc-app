'use client';

import FormSkeleton from '@/@core/components/skeleton/form-skeleton';
import PageHeader from '@/@core/components/page-header';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import { useForm, type DefaultValues } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { useStudent, useUpdateStudent } from '@/hooks/queries/useStudents';
import useImageCompression from '@/hooks/useImageCompression';
import StudentAvatarField from './components/StudentAvatarField';
import StudentContactFields from './components/StudentContactFields';
import StudentEducationFields from './components/StudentEducationFields';
import StudentPersonalFields from './components/StudentPersonalFields';
import { MASKED_ID_CARD_REGEX, studentEditSchema, type StudentEditFormData } from './utils/studentEditForm';
import Stack from '@mui/material/Stack';
import { AccountEdit } from '@/@core/components/icon/lucide';

interface StudentEditPageProps {
  id: string;
}

const StudentEditPage = ({ id }: StudentEditPageProps) => {
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const { handleInputImageChange, isCompressing } = useImageCompression(setNewAvatar);
  const router = useRouter();
  const searchParams = useSearchParams();
  const classroomParam = searchParams.get('classroom');
  const backHref = classroomParam ? `/apps/student/list?classroom=${classroomParam}` : '/apps/student/list';

  // React Query hooks
  const { data: studentData, isLoading } = useStudent(id);
  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();

  const {
    control,
    handleSubmit,
    reset,
    formState: { dirtyFields, errors, isValid, isDirty },
  } = useForm<StudentEditFormData>({
    resolver: zodResolver(studentEditSchema),
    mode: 'onChange',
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
    } as DefaultValues<StudentEditFormData>,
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
  }, [studentData, reset]);

  const onSubmit = (data: StudentEditFormData) => {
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
      <Stack sx={{ gap: { xs: 4, md: 6 } }}>
        <PageHeader title='แก้ไขข้อมูลนักเรียน' icon={<AccountEdit />} />
        <Card>
          <CardContent>
            <FormSkeleton id='student-edit-skeleton' label='กำลังโหลดข้อมูลนักเรียน' fieldCount={10} hasPhoto />
          </CardContent>
        </Card>
      </Stack>
    );
  }

  return (
    <Stack sx={{ gap: { xs: 4, md: 6 } }}>
      <PageHeader title='แก้ไขข้อมูลนักเรียน' icon={<AccountEdit />} />
      <Card id='student-edit-card'>
        <CardContent>
          <form id='student-edit-form' noValidate onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={{ xs: 3, sm: 4 }}>
              <Grid size={12}>
                <StudentAvatarField
                  savedAvatar={studentData?.user?.account?.avatar}
                  newAvatar={newAvatar}
                  onFileChange={handleInputImageChange}
                />
              </Grid>

              <StudentPersonalFields control={control} errors={errors} />
              <StudentEducationFields control={control} errors={errors} />
              <StudentContactFields control={control} errors={errors} />

              <Grid size={12} sx={{ pt: { xs: 1.5, sm: 2.5 } }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2 }}>
                  <Button
                    id='student-edit-submit-btn'
                    variant='contained'
                    type='submit'
                    disabled={isUpdating || isCompressing || !isValid || (!isDirty && !newAvatar)}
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
    </Stack>
  );
};

export default StudentEditPage;
