import { FilterGrid } from '@/@core/components/filter-panel';
import { AppFilterTextField, AppFilterFormControl, AppFilterSelect } from '@/@core/components/form';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Grid from '@mui/material/Grid';
import { memo, type ComponentProps } from 'react';
import StudentClassroomFilter from '@/views/apps/student/list/components/StudentClassroomFilter';
import StudentListToolsMenu, {
  type StudentListToolbarProps,
} from '@/views/apps/student/list/components/StudentListToolsMenu';
import StudentNameFilter from '@/views/apps/student/list/components/StudentNameFilter';
import { Close } from '@/@core/components/icon/lucide';

type ClassroomFilterProps = ComponentProps<typeof StudentClassroomFilter>;
type NameFilterProps = ComponentProps<typeof StudentNameFilter>;

// เมื่อมีเครื่องมือให้วางท้ายแถวกรอง ช่องกรองทั้งสี่จึงแคบลงเหลือ 2.4 คอลัมน์จาก 12 ที่ lg เพื่อให้เครื่องมืออยู่แถวเดียวกัน
const FILTER_SIZE_WITH_TOOLS = { xs: 12, md: 4, lg: 2.4 } as const;
const FILTER_SIZE_WITHOUT_TOOLS = { xs: 12, md: 3 } as const;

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
  }: TableHeaderProps) => {
    const hasTools = Boolean(
      toolbarProps.onBulkPromote || toolbarProps.onBulkGraduate || toolbarProps.canImportStudents || toolbarProps.onDeleteAll,
    );
    const filterSize = hasTools ? FILTER_SIZE_WITH_TOOLS : FILTER_SIZE_WITHOUT_TOOLS;

    return (
      <Grid
        id='student-list-table-header'
        container
        spacing={3}
        sx={{
          px: { xs: 3, sm: 4, lg: 5 },
          pt: { xs: 4, sm: 5 },
          pb: { xs: 3, sm: 4 },
        }}
      >
        <Grid size={12}>
          <Box id='student-list-filter-surface'>
            <Grid container spacing={{ xs: 1.5, sm: 2 }}>
              <FilterGrid id='student-list-student-id-filter' size={filterSize}>
                <AppFilterTextField
                  id='studentId'
                  fullWidth
                  size='small'
                  label='รหัสนักเรียน'
                  placeholder='รหัสนักเรียน'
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

              <FilterGrid id='student-list-student-name-filter' size={filterSize}>
                <StudentNameFilter
                  value={fullName}
                  students={students}
                  loading={loadingStudents}
                  onChange={onHandleChangeStudent}
                  onInputChange={onSearchChange}
                />
              </FilterGrid>

              <FilterGrid id='student-list-classroom-filter' size={filterSize}>
                <StudentClassroomFilter
                  value={defaultClassroom}
                  classrooms={classrooms}
                  loading={loading}
                  onChange={onHandleChange}
                />
              </FilterGrid>

              <FilterGrid id='student-list-status-filter' size={filterSize}>
                <AppFilterFormControl fullWidth size='small'>
                  <InputLabel id='student-status-label' shrink>
                    สถานะนักเรียน
                  </InputLabel>
                  <AppFilterSelect
                    id='student-status-select'
                    labelId='student-status-label'
                    placeholder='สถานะนักเรียน'
                    value={studentStatus}
                    onChange={(e) => onStatusChange(e.target.value as string)}
                    displayEmpty
                    input={<OutlinedInput size='small' label='สถานะนักเรียน' notched />}
                  >
                    <MenuItem value=''>ทุกสถานะ</MenuItem>
                    <MenuItem value='กำลังศึกษา'>เรียนอยู่</MenuItem>
                    <MenuItem value='จบการศึกษา'>จบการศึกษา</MenuItem>
                    <MenuItem value='ออกก่อนกำหนด'>ไม่เรียนแล้ว</MenuItem>
                  </AppFilterSelect>
                </AppFilterFormControl>
              </FilterGrid>

              {hasTools && (
                <FilterGrid
                  id='student-list-tools-filter'
                  size={FILTER_SIZE_WITH_TOOLS}
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'stretch', md: 'flex-end' } }}
                >
                  <StudentListToolsMenu {...toolbarProps} hasStudents={students.length > 0} />
                </FilterGrid>
              )}
            </Grid>
          </Box>
        </Grid>
      </Grid>
    );
  },
);

export default TableHeader;
