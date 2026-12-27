import { useQueryClient } from '@tanstack/react-query';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { Controller } from 'react-hook-form';

import { useAuth } from '@/hooks/useAuth';
import { queryKeys } from '@/libs/react-query/queryKeys';
import EmploymentFields from './components/EmploymentFields';
import PersonalDetailFields from './components/PersonalDetailFields';
import ProfileFormActions from './components/ProfileFormActions';
import ProfilePhotoField from './components/ProfilePhotoField';
import { TITLE_OPTIONS } from './constants';
import { useProfileForm } from './hooks/useProfileForm';

const REQUIRED_LABEL_SX = { '& .MuiInputLabel-asterisk': { color: 'error.main' } };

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
            <FormControl fullWidth error={!!errors.title}>
              <Controller
                name='title'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <>
                    <InputLabel id='title-label' required sx={REQUIRED_LABEL_SX}>
                      คำนำหน้า
                    </InputLabel>
                    <Select id='title' labelId='title-label' label='คำนำหน้า' onChange={onChange} value={value}>
                      <MenuItem value=''>
                        <em>เลือกคำนำหน้า</em>
                      </MenuItem>
                      {TITLE_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.title ? <FormHelperText>{errors.title.message}</FormHelperText> : null}
                  </>
                )}
              />
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl fullWidth error={!!errors.firstName}>
              <Controller
                name='firstName'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <TextField
                    fullWidth
                    id='ชื่อ'
                    label='ชื่อ'
                    placeholder='ชื่อ'
                    value={value}
                    onChange={onChange}
                    error={!!errors.firstName}
                    helperText={errors.firstName?.message ?? ''}
                    required
                    slotProps={{ inputLabel: { sx: REQUIRED_LABEL_SX } }}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth error={!!errors.lastName}>
              <Controller
                name='lastName'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <TextField
                    fullWidth
                    id='นามสกุล'
                    label='นามสกุล'
                    placeholder='นามสกุล'
                    value={value}
                    onChange={onChange}
                    error={!!errors.lastName}
                    helperText={errors.lastName?.message ?? ''}
                    required
                    slotProps={{ inputLabel: { sx: REQUIRED_LABEL_SX } }}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <EmploymentFields control={control} />
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth>
              <Controller
                name='department'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <FormControl fullWidth error={!!errors.department}>
                    <InputLabel id='department-label' required sx={REQUIRED_LABEL_SX}>
                      แผนกวิชา
                    </InputLabel>
                    <Select
                      id='department'
                      labelId='department-label'
                      label='แผนกวิชา'
                      value={value}
                      onChange={onChange}
                      required
                    >
                      <MenuItem value=''>
                        <em>เลือกแผนกวิชา</em>
                      </MenuItem>
                      {departments.map((department) => (
                        <MenuItem key={department.id} value={department.id}>
                          {department.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.department ? <FormHelperText>{errors.department.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </FormControl>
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
