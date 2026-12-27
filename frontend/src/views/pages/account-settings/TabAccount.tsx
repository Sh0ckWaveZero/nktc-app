import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { Controller } from 'react-hook-form';

import EmploymentFields from './components/EmploymentFields';
import PersonalDetailFields from './components/PersonalDetailFields';
import ProfileFormActions from './components/ProfileFormActions';
import ProfilePhotoField from './components/ProfilePhotoField';
import { TITLE_OPTIONS } from './constants';
import { useProfileForm } from './hooks/useProfileForm';

const TabAccount = () => {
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
  } = useProfileForm();

  return (
    <form id='account-settings-form' onSubmit={submitForm}>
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
            <FormControl fullWidth>
              <Controller
                name='title'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <>
                    <InputLabel id='title-label'>คำนำหน้า *</InputLabel>
                    <Select id='title' labelId='title-label' label='คำนำหน้า *' onChange={onChange} value={value}>
                      <MenuItem value=''>
                        <em>เลือกคำนำหน้า</em>
                      </MenuItem>
                      {TITLE_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </>
                )}
              />
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <FormControl fullWidth>
              <Controller
                name='firstName'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <TextField
                    fullWidth
                    id='firstName'
                    label='ชื่อ *'
                    placeholder='ชื่อ'
                    value={value}
                    onChange={onChange}
                    error={!!errors.firstName}
                    helperText={errors.firstName?.message ?? ''}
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
                render={({ field: { value, onChange } }) => (
                  <TextField
                    fullWidth
                    id='lastName'
                    label='นามสกุล *'
                    placeholder='นามสกุล'
                    value={value}
                    onChange={onChange}
                    error={!!errors.lastName}
                    helperText={errors.lastName?.message ?? ''}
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
                  <FormControl error={!!errors.department}>
                    <InputLabel id='department-label'>แผนกวิชา *</InputLabel>
                    <Select
                      id='department'
                      labelId='department-label'
                      label='แผนกวิชา *'
                      value={value}
                      onChange={onChange}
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
            classroomFieldId='teacherOnClassroom'
            classroomInputId='teacherOnClassroom-input'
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

export default TabAccount;
