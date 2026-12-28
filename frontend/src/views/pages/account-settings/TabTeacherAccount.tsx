import { useQueryClient } from '@tanstack/react-query';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import { Controller } from 'react-hook-form';

import { AppTextField } from '@/@core/components/form';
import { useAuth } from '@/hooks/useAuth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import EmploymentFields from './components/EmploymentFields';
import PersonalDetailFields from './components/PersonalDetailFields';
import ProfileFormActions from './components/ProfileFormActions';
import ProfilePhotoField from './components/ProfilePhotoField';
import { TITLE_OPTIONS } from './constants';
import { useProfileForm } from './hooks/useProfileForm';

const TabTeacherAccount = () => {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const teacherId = auth?.user?.teacher?.id;

  const refreshTeacherData = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.teachers.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.all }),
      teacherId
        ? queryClient.invalidateQueries({ queryKey: [teacherId, 'teacher-classrooms-students'] })
        : Promise.resolve(),
    ]);

  const {
    control,
    errors,
    submitForm,
    resetForm,
    imgSrc,
    isCompressing,
    handleInputImageChange,
    resetPhoto,
    departments,
    classroomOptions,
    selectedClassrooms,
    isLoadingClassrooms,
    handleClassroomChange,
  } = useProfileForm({ onSaved: refreshTeacherData });

  return (
    <form id='account-settings-form' onSubmit={submitForm} noValidate>
      <CardContent>
        <Grid container spacing={5}>
          <Grid sx={{ mt: 4.8, mb: 3 }} size={12}>
            <ProfilePhotoField
              src={imgSrc}
              isCompressing={isCompressing}
              onFileChange={handleInputImageChange}
              onReset={resetPhoto}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }}>
            <Controller
              name='title'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppTextField
                  select
                  id='title'
                  label='คำนำหน้า'
                  onChange={onChange}
                  value={value}
                  required
                  error={!!errors.title}
                  helperText={errors.title?.message}
                >
                  <MenuItem value=''>
                    <em>เลือกคำนำหน้า</em>
                  </MenuItem>
                  {TITLE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </AppTextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Controller
              name='firstName'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppTextField
                  id='ชื่อ'
                  label='ชื่อ'
                  placeholder='ชื่อ'
                  value={value}
                  onChange={onChange}
                  error={!!errors.firstName}
                  helperText={errors.firstName?.message ?? ''}
                  required
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='lastName'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppTextField
                  id='นามสกุล'
                  label='นามสกุล'
                  placeholder='นามสกุล'
                  value={value}
                  onChange={onChange}
                  error={!!errors.lastName}
                  helperText={errors.lastName?.message ?? ''}
                  required
                />
              )}
            />
          </Grid>
          <EmploymentFields control={control} />
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='department'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppTextField
                  select
                  id='department'
                  label='แผนกวิชา'
                  value={value}
                  onChange={onChange}
                  required
                  error={!!errors.department}
                  helperText={errors.department?.message}
                >
                  <MenuItem value=''>
                    <em>เลือกแผนกวิชา</em>
                  </MenuItem>
                  {departments.map((department) => (
                    <MenuItem key={department.id} value={department.id}>
                      {department.name}
                    </MenuItem>
                  ))}
                </AppTextField>
              )}
            />
          </Grid>
          <PersonalDetailFields
            control={control}
            classroomFieldId='checkboxes-tags-teacher-classroom'
            classroomOptions={classroomOptions}
            selectedClassrooms={selectedClassrooms}
            isLoadingClassrooms={isLoadingClassrooms}
            onClassroomChange={handleClassroomChange}
          />
          <Grid size={12}>
            <ProfileFormActions onReset={resetForm} />
          </Grid>
        </Grid>
      </CardContent>
    </form>
  );
};

export default TabTeacherAccount;
