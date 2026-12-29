import StudentProfileLink from '@/components/StudentProfileLink';
import { useMemo } from 'react';
import { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import ReportDetailRowAction from '@/views/apps/reports/components/ReportDetailRowAction';
import { Typography } from '@mui/material';
import { getStudentName } from '@/utils/student';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

interface CellType {
  row: any;
}

interface UseGoodnessReportColumnsProps {
  onDetailClick: (info: any) => void;
}

export const useGoodnessReportColumns = ({ onDetailClick }: UseGoodnessReportColumnsProps): GridColDef[] => {
  return useMemo(
    () => [
      {
        flex: 0.15,
        minWidth: 180,
        field: 'studentId',
        headerName: 'รหัสนักเรียน',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => {
          // Get studentId - prioritize student.studentId (actual student ID number)
          const displayStudentId = row?.student?.studentId || row?.studentId || row?.id || '-';

          return (
            <Typography
              variant='subtitle2'
              component='span'
              sx={{
                fontWeight: FONT_WEIGHTS.medium,
                color: 'text.primary',
                textDecoration: 'none',
                fontSize: TYPE_SCALE.body.size,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
              }}
            >
              {displayStudentId}
            </Typography>
          );
        },
      },
      {
        flex: 0.25,
        minWidth: 220,
        field: 'fullName',
        headerName: 'ชื่อ-นามสกุล',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => {
          // Pass row.student to getStudentName since data structure is { student: { user: { account } } }
          const fullName = getStudentName(row.student || row);
          return (
            <StudentProfileLink studentKey={row.studentKey ?? row.student?.id}>
              <Typography
                data-student-name
                variant='subtitle2'
                component='span'
                sx={{
                  fontWeight: FONT_WEIGHTS.medium,
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontSize: TYPE_SCALE.body.size,
                  whiteSpace: 'normal',
                  wordBreak: 'break-word',
                }}
              >
                {fullName}
              </Typography>
            </StudentProfileLink>
          );
        },
      },
      {
        flex: 0.25,
        minWidth: 220,
        field: 'classroomName',
        headerName: 'ชั้นเรียน',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => {
          // Try to get classroom name, fallback to classroomId or 'ไม่ระบุ'
          const classroomName = row?.student?.classroom?.name || row?.classroom?.name || row?.name || 'ไม่ระบุ';
          return (
            <Typography
              variant='subtitle2'
              component='span'
              sx={{
                fontWeight: FONT_WEIGHTS.medium,
                color: 'text.primary',
                textDecoration: 'none',
                fontSize: TYPE_SCALE.body.size,
                whiteSpace: 'normal',
                wordBreak: 'break-word',
              }}
            >
              {classroomName}
            </Typography>
          );
        },
      },
      {
        flex: 0.15,
        minWidth: 100,
        field: 'score',
        headerName: 'คะแนน',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        align: 'center',
        headerAlign: 'center',
        renderCell: ({ row }: CellType) => {
          const { goodnessScore } = row;
          return (
            <Typography
              variant='subtitle2'
              component='span'
              sx={{
                fontWeight: FONT_WEIGHTS.semibold,
                color: 'text.primary',
                textDecoration: 'none',
                fontSize: { xs: TYPE_SCALE.body.size, sm: TYPE_SCALE.bodyLarge.size },
              }}
            >
              {goodnessScore}
            </Typography>
          );
        },
      },
      {
        ...ROW_ACTIONS_COLUMN,
        // The whole row goes along: it is the goodness record with its student
        renderCell: ({ row }: CellType) => (
          <ReportDetailRowAction
            id={`goodness-report-detail-button-${row.id || row.studentId}`}
            studentName={getStudentName(row.student ?? row)}
            onOpenDetail={() => onDetailClick(row)}
          />
        ),
      },
    ],
    [onDetailClick],
  );
};
