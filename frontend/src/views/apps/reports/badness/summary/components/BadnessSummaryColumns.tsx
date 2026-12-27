import { Button, Tooltip, Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';

import type { BadnessDetail, BadnessSummaryRow } from '../badness-summary.utils';

interface CellType {
  row: BadnessSummaryRow & { runningNumber: number };
}

export const getBadnessSummaryColumns = (onDetailClick: (info: BadnessDetail[]) => void): GridColDef[] => [
  {
    flex: 0.05,
    minWidth: 60,
    field: 'runningNumber',
    headerName: 'ลำดับ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'right',
    renderCell: ({ row }: CellType) => {
      const { runningNumber } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
        >
          {runningNumber}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 160,
    field: 'studentId',
    headerName: 'รหัสนักเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { studentId } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
        >
          {studentId}
        </Typography>
      );
    },
  },
  {
    flex: 0.17,
    minWidth: 150,
    field: 'firstName',
    headerName: 'ชื่อ-นามสกุล',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { firstName } = row;
      return (
        <Tooltip title={firstName ?? ''} arrow>
          <span>
            <Typography
              noWrap
              variant='subtitle2'
              component='span'
              sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
            >
              {firstName}
            </Typography>
          </span>
        </Tooltip>
      );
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
    renderCell: ({ row }: CellType) => {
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
    flex: 0.15,
    minWidth: 160,
    field: 'detail',
    headerName: 'รายละเอียด',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    renderCell: ({ row }: CellType) => {
      const { info } = row;
      return (
        <Button id={`badness-summary-detail-button-${row.id}`} variant='text' onClick={() => onDetailClick(info)}>
          ดูรายละเอียด
        </Button>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 80,
    field: 'score',
    headerName: 'คะแนนรวม',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    renderCell: ({ row }: CellType) => {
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
];
