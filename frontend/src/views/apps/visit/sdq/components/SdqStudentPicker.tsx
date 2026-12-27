import { useMemo } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import AppListDataGrid from '@/@core/components/data-grid/AppListDataGrid';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import ClassificationLabel from '@/views/apps/visit/sdq/components/ClassificationLabel';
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
  selectedClassroomId: string | null;
  onClassroomChange: (classroomId: string | null) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAssess: (student: TeacherVisitStudentRow) => void;
  onShowHistory: (student: TeacherVisitStudentRow) => void;
}

const SdqStudentPicker = ({
  rows,
  loading,
  classroomOptions,
  selectedClassroomId,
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
          <Typography noWrap variant='body2' sx={{ fontWeight: 500, color: 'text.primary' }}>
            {row.fullName}
          </Typography>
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
        flex: 0.15,
        minWidth: 200,
        field: 'actions',
        headerName: 'การทำรายการ',
        sortable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: ({ row }: GridRenderCellParams<TeacherVisitStudentRow>) => {
          const hasRecord = getSdqRecords(row).length > 0;

          return (
            <Stack direction='row' spacing={1} sx={{ width: '100%', py: 1, justifyContent: 'center' }}>
              {hasRecord && (
                <Button
                  id={`sdq-history-row-button-${row.id}`}
                  variant='text'
                  size='small'
                  onClick={() => onShowHistory(row)}
                >
                  ประวัติ
                </Button>
              )}
              <Button
                id={`sdq-assess-row-button-${row.id}`}
                variant='outlined'
                size='small'
                onClick={() => onAssess(row)}
              >
                {hasRecord ? 'ประเมินใหม่' : 'เริ่มประเมิน'}
              </Button>
            </Stack>
          );
        },
      },
    ],
    [onAssess, onShowHistory],
  );

  return (
    <Card>
      <CardContent>
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Autocomplete
              id='sdq-classroom-filter'
              options={classroomOptions}
              value={classroomOptions.find((option) => option.id === selectedClassroomId) ?? null}
              onChange={(_, newValue) => onClassroomChange(newValue?.id ?? null)}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  id='sdq-classroom-input'
                  label='กรองตามห้องเรียน'
                  placeholder='เลือกห้องเรียน'
                  size='small'
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              id='sdq-search-input'
              fullWidth
              label='ค้นหานักเรียน'
              placeholder='ค้นหาจากรหัสนักเรียน หรือ ชื่อ-นามสกุล...'
              size='small'
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </Grid>
        </Grid>

        <Box id='sdq-student-datagrid-container' sx={{ pb: 1 }}>
          <AppListDataGrid
            autoHeight
            rows={rows}
            columns={columns as GridColDef[]}
            loading={loading}
            disableRowSelectionOnClick
            disableColumnMenu
            getRowHeight={() => 'auto'}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10, page: 0 },
              },
            }}
            localeText={{
              ...THAI_GRID_PAGINATION,
              noRowsLabel: 'ไม่พบข้อมูลนักเรียน',
            }}
            sx={{
              '& .MuiDataGrid-main': {
                minHeight: 350,
              },
              '& .MuiDataGrid-cell': {
                px: { xs: 1.5, md: 2.5 },
                py: 1.5,
              },
              '& .MuiDataGrid-columnHeader': {
                px: { xs: 1.5, md: 2.5 },
              },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default SdqStudentPicker;
