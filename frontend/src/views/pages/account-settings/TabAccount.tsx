import { DepartmentLabel } from '@/components/department-label';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import { ContactRound, UserRound } from 'lucide-react';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import { Controller } from 'react-hook-form';

import SettingsTextField from './components/settings-text-field';
import EmploymentFields from './components/EmploymentFields';
import PersonalDetailFields from './components/PersonalDetailFields';
import ProfileFormActions from './components/ProfileFormActions';
import ProfilePhotoField from './components/ProfilePhotoField';
import { TITLE_OPTIONS } from './constants';
import { useProfileForm } from './hooks/useProfileForm';

interface TabAccountProps {
  isTeacher?: boolean;
  onSaved?: () => Promise<unknown>;
}
const TabAccount = ({ isTeacher = false, onSaved }: TabAccountProps) => {
  const {
    control,
    errors,
    isValid,
    isSubmitting,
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
  } = useProfileForm({ onSaved });

  return (
    <Stack
      component='form'
      id='account-settings-form'
      onSubmit={submitForm}
      noValidate
      spacing={3.5}
      sx={[
        {
          '& > .MuiCard-root': {
            border: 1,
            borderColor: 'var(--settings-divider)',
            borderRadius: 'var(--settings-surface-radius)',
            boxShadow: 'none',
          },
          '& .MuiCardContent-root': { p: 5 },
          '& h2': { fontSize: 16, fontWeight: 600 },
          '& h2 svg': {
            p: 1.5,
            width: 32,
            height: 32,
            borderRadius: 1,
            color: 'primary.main',
            bgcolor: 'var(--settings-accent)',
          },
        },
      ]}
    >
      <Card>
        <ProfilePhotoField
          control={control}
          src={imgSrc}
          isCompressing={isCompressing}
          onFileChange={handleInputImageChange}
          onReset={resetPhoto}
        />
      </Card>
      <Card>
        <CardContent>
          <Stack direction='row' component='h2' spacing={3} sx={{ m: 0, mb: 5 }}>
            <UserRound />
            <Box component='span'>
              ข้อมูลส่วนตัว
              <Typography component='span' variant='body2' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
                ข้อมูลที่ใช้แสดงชื่อและตำแหน่งในระบบ
              </Typography>
            </Box>
          </Stack>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='title'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <SettingsTextField
                    select
                    id='title'
                    label='คำนำหน้า'
                    required
                    error={!!errors.title}
                    helperText={errors.title?.message}
                    onChange={onChange}
                    value={value}
                  >
                    <MenuItem value=''>
                      <em>เลือกคำนำหน้า</em>
                    </MenuItem>
                    {TITLE_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </SettingsTextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='firstName'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <SettingsTextField
                    id='firstName'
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
                  <SettingsTextField
                    id='lastName'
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

            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name='department'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <SettingsTextField
                    select
                    id='department'
                    label='แผนกวิชา'
                    required
                    value={value}
                    onChange={onChange}
                    error={!!errors.department}
                    helperText={errors.department?.message}
                  >
                    <MenuItem value=''>
                      <em>เลือกแผนกวิชา</em>
                    </MenuItem>
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        <DepartmentLabel department={department} />
                      </MenuItem>
                    ))}
                  </SettingsTextField>
                )}
              />
            </Grid>
            <EmploymentFields control={control} />
          </Grid>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Stack direction='row' component='h2' spacing={3} sx={{ m: 0, mb: 5 }}>
            <ContactRound />
            <Box component='span'>
              ข้อมูลเพิ่มเติม
              <Typography component='span' variant='body2' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
                ข้อมูลประจำตัวและห้องเรียนที่รับผิดชอบ
              </Typography>
            </Box>
          </Stack>
          <Grid container spacing={4}>
            <PersonalDetailFields
              control={control}
              classroomFieldId={isTeacher ? 'checkboxes-tags-teacher-classroom' : 'teacherOnClassroom'}
              classroomInputId={isTeacher ? undefined : 'teacherOnClassroom-input'}
              classroomOptions={classroomOptions}
              selectedClassrooms={selectedClassrooms}
              isLoadingClassrooms={isLoadingClassrooms}
              onClassroomChange={handleClassroomChange}
            />
          </Grid>
        </CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: 2,
            px: 5,
            py: 3,
            borderTop: 1,
            borderColor: 'var(--settings-divider)',
            bgcolor: 'action.hover',
          }}
        >
          <ProfileFormActions onReset={resetForm} isSubmitDisabled={!isValid} isSubmitting={isSubmitting} />
        </Box>
      </Card>
    </Stack>
  );
};
export default TabAccount;
