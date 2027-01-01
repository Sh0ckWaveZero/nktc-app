import StudentIdentity from '@/components/student-identity';
import { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import ReportDetailRowAction from '@/views/apps/reports/components/ReportDetailRowAction';
import { Tooltip, Typography } from '@mui/material';

interface UseBadnessReportColumnsProps {
  onDetailClick: (info: any) => void;
}

export const useBadnessReportColumns = ({ onDetailClick }: UseBadnessReportColumnsProps): GridColDef[] => {
  const columns: GridColDef[] = [
    {
      flex: 0.3,
      minWidth: 240,
      field: 'fullName',
      headerName: 'ชื่อ-นามสกุล',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: any) => {
        const { fullName } = row;
        return <StudentIdentity studentKey={row.studentKey} fullName={fullName} studentId={row.studentId} />;
      },
    },
    {
      flex: 0.15,
      minWidth: 160,
      field: 'name',
      headerName: 'ชั้นเรียน',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: any) => {
        const { name } = row;
        return (
          <Tooltip title={name} arrow>
            <span>
              <Typography
                variant='subtitle2'
                component='span'
                sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
              >
                {name}
              </Typography>
            </span>
          </Tooltip>
        );
      },
    },
    {
      flex: 0.1,
      minWidth: 80,
      field: 'badnessScore',
      headerName: 'คะแนนรวม',
      editable: false,
      sortable: false,
      hideSortIcons: true,
      renderCell: ({ row }: any) => {
        const { badnessScore } = row;
        return (
          <Typography
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {badnessScore}
          </Typography>
        );
      },
    },
    {
      ...ROW_ACTIONS_COLUMN,
      renderCell: ({ row }: any) => (
        <ReportDetailRowAction
          id={`badness-report-detail-button-${row.id || row.studentId}`}
          studentName={row.fullName}
          onOpenDetail={() => onDetailClick(row.info)}
        />
      ),
    },
  ];

  return columns;
};
