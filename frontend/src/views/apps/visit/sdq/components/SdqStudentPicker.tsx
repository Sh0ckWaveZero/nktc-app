import StudentProfileLink from '@/components/StudentProfileLink';
import { useMemo } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import ClassificationLabel from '@/views/apps/visit/sdq/components/ClassificationLabel';
import SdqRowActions from '@/views/apps/visit/sdq/components/SdqRowActions';
import { getSdqRecords } from '@/views/apps/visit/sdq/sdq-records';

const SdqLatestResult = ({ row }: { row: TeacherVisitStudentRow }) => {
  const latestRecord = getSdqRecords(row).at(-1);

  if (!latestRecord) {
    return <Typography variant='body2'>ยังไม่ได้ประเมิน</Typography>;
  }

  return (
    <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
      <ClassificationLabel classification={latestRecord.classifications.totalDifficulty} />
      <Typography variant='body2'>{latestRecord.scores.totalDifficulty} คะแนน</Typography>
    </Stack>
  );
};

interface SdqStudentPickerProps {
  rows: TeacherVisitStudentRow[];
  loading: boolean;
  classroomOptions: Array<{ id: string; name: string }>;
  selectedClassroomIds: string[];
  onClassroomChange: (classroomIds: string[]) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAssess: (student: TeacherVisitStudentRow) => void;
  onShowHistory: (student: TeacherVisitStudentRow) => void;
}

const SdqStudentPicker = ({
  rows,
  loading,
  classroomOptions,
  selectedClassroomIds,
  onClassroomChange,
  searchValue,
  onSearchChange,
  onAssess,
  onShowHistory,
}: SdqStudentPickerProps) => {
  const columns = useMemo<GridColDef<TeacherVisitStudentRow>[]>(
    () => [
      {
        flex: 0.15,
        minWidth: 130,
        field: 'studentId',
        headerName: 'รหัสนักเรียน',
        sortable: false,
      },
      {
        flex: 0.28,
        minWidth: 220,
        field: 'fullName',
        headerName: 'ชื่อ-นามสกุล',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <StudentProfileLink studentKey={row.studentKey}>
            <Typography data-student-name noWrap variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
              {row.fullName}
            </Typography>
          </StudentProfileLink>
        ),
      },
      {
        flex: 0.2,
        minWidth: 150,
        field: 'classroomName',
        headerName: 'ห้องเรียน',
        sortable: false,
      },
      {
        flex: 0.22,
        minWidth: 180,
        field: 'sdqStatus',
        headerName: 'ผลประเมิน SDQ ล่าสุด',
        sortable: false,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => <SdqLatestResult row={row} />,
      },
      {
        ...ROW_ACTIONS_COLUMN,
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => (
          <SdqRowActions row={row} onAssess={onAssess} onShowHistory={onShowHistory} />
        ),
      },
    ],
    [onAssess, onShowHistory],
  );

  const isFiltered = searchValue !== '' || selectedClassroomIds.length > 0;

  return (
    <div>
      <ListFilterBar
        id='sdq-student-filters'
        onReset={
          isFiltered
            ? () => {
                onSearchChange('');
                onClassroomChange([]);
              }
            : undefined
        }
      >
        <ListSearchField
          id='sdq-search-input'
          label='ค้นหานักเรียน'
          placeholder='รหัสนักเรียนหรือชื่อ-นามสกุล'
          value={searchValue}
          onChange={onSearchChange}
        />
        <FacetFilter
          id='sdq-classroom-filter'
          label='ห้องเรียน'
          options={classroomOptions.map(({ id, name }) => ({ value: id, label: name }))}
          value={selectedClassroomIds}
          onChange={onClassroomChange}
        />
      </ListFilterBar>
      <AppDataGrid
        rows={rows}
        columns={columns as GridColDef[]}
        loading={loading}
        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
        localeText={{ ...THAI_GRID_PAGINATION, noRowsLabel: 'ไม่พบข้อมูลนักเรียน' }}
      />
    </div>
  );
};

export default SdqStudentPicker;
