import { FilterGrid } from '@/@core/components/filter-panel';
import { AppFilterTextField, AppFilterFormControl, AppFilterSelect } from '@/@core/components/form';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Grid from '@mui/material/Grid';
import { Close } from '@mui/icons-material';
import { memo, type ComponentProps } from 'react';

import StudentClassroomFilter from '@/views/apps/student/list/components/StudentClassroomFilter';
import StudentListToolbar, {
  type StudentListToolbarProps,
} from '@/views/apps/student/list/components/StudentListToolbar';
import StudentNameFilter from '@/views/apps/student/list/components/StudentNameFilter';

type ClassroomFilterProps = ComponentProps<typeof StudentClassroomFilter>;
type NameFilterProps = ComponentProps<typeof StudentNameFilter>;

interface TableHeaderProps extends Omit<StudentListToolbarProps, 'hasStudents'> {
  classrooms: ClassroomFilterProps['classrooms'];
  defaultClassroom: ClassroomFilterProps['value'];
  fullName: NameFilterProps['value'];
  loading: boolean;
  loadingStudents: boolean;
  onHandleChange: ClassroomFilterProps['onChange'];
  onHandleChangeStudent: NameFilterProps['onChange'];
  onHandleStudentId: (value: string) => void;
  onSearchChange: NameFilterProps['onInputChange'];
  onStatusChange: (status: string) => void;
  studentStatus: string;
  studentId: string;
  students: NameFilterProps['students'];
}

const TableHeader = memo(
  ({
    classrooms,
    defaultClassroom,
    fullName,
    loading,
    loadingStudents,
    onHandleChange,
    onHandleChangeStudent,
    onHandleStudentId,
    onSearchChange,
    onStatusChange,
    studentStatus,
    studentId,
    students,
    ...toolbarProps
  }: TableHeaderProps) => (
    <Grid
      id='student-list-table-header'
      container
      spacing={3}
      sx={{
        px: { xs: 3, sm: 4, lg: 5 },
        pb: { xs: 3, sm: 4 },
      }}
    >
      <Grid size={12}>
        <Box id='student-list-filter-surface'>
          <StudentListToolbar {...toolbarProps} hasStudents={students.length > 0} />

          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <FilterGrid id='student-list-student-id-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterTextField
                id='studentId'
                fullWidth
                label='รหัสนักเรียน'
                placeholder='เช่น 654230001'
                value={studentId}
                onChange={(e) => onHandleStudentId(e.target.value)}
                slotProps={{
                  input: {
                    endAdornment: studentId && (
                      <InputAdornment position='end'>
                        <IconButton
                          id='clear-student-id-button'
                          size='small'
                          edge='end'
                          onClick={() => onHandleStudentId('')}
                          aria-label='ล้างรหัสนักเรียน'
                        >
                          <Close fontSize='small' />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </FilterGrid>

            <FilterGrid id='student-list-student-name-filter' size={{ xs: 12, md: 3 }}>
              <StudentNameFilter
                value={fullName}
                students={students}
                loading={loadingStudents}
                onChange={onHandleChangeStudent}
                onInputChange={onSearchChange}
              />
            </FilterGrid>

            <FilterGrid id='student-list-classroom-filter' size={{ xs: 12, md: 3 }}>
              <StudentClassroomFilter
                value={defaultClassroom}
                classrooms={classrooms}
                loading={loading}
                onChange={onHandleChange}
              />
            </FilterGrid>

            <FilterGrid id='student-list-status-filter' size={{ xs: 12, md: 3 }}>
              <AppFilterFormControl fullWidth>
                <InputLabel id='student-status-label' shrink>
                  สถานะนักเรียน
                </InputLabel>
                <AppFilterSelect
                  id='student-status-select'
                  labelId='student-status-label'
                  value={studentStatus}
                  onChange={(e) => onStatusChange(e.target.value as string)}
                  displayEmpty
                  input={
                    <OutlinedInput
                      label='สถานะนักเรียน'
                      notched
                      endAdornment={
                        studentStatus ? (
                          <InputAdornment position='end' sx={{ mr: 1.5 }}>
                            <IconButton
                              id='clear-student-status-button'
                              size='small'
                              edge='end'
                              onClick={() => onStatusChange('')}
                              aria-label='ล้างสถานะนักเรียน'
                            >
                              <Close fontSize='small' />
                            </IconButton>
                          </InputAdornment>
                        ) : undefined
                      }
                    />
                  }
                >
                  <MenuItem value=''>ทุกสถานะ</MenuItem>
                  <MenuItem value='กำลังศึกษา'>เรียนอยู่</MenuItem>
                  <MenuItem value='จบการศึกษา'>จบการศึกษา</MenuItem>
                  <MenuItem value='ออกก่อนกำหนด'>ไม่เรียนแล้ว</MenuItem>
                </AppFilterSelect>
              </AppFilterFormControl>
            </FilterGrid>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  ),
);

export default TableHeader;
