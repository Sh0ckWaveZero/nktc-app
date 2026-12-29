import StudentProfileLink from '@/components/StudentProfileLink';
import { Typography } from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';

import { isEmpty } from '@/@core/utils/utils';

interface CheckInSummaryRow {
  id: string;
  student: { id: string; studentId: string };
  account: { title: string; firstName: string; lastName: string };
  present: number;
  presentPercent: number;
  absent: number;
  absentPercent: number;
  leave: number;
  leavePercent: number;
  late: number;
  latePercent: number;
  internship: number;
  internshipPercent: number;
  checkInTotal: number;
}

interface CellType {
  row: CheckInSummaryRow;
}

const formatPercent = (value: number) => (isNaN(value) || isEmpty(value) ? '0.00' : value.toFixed(2));

export const CHECK_IN_SUMMARY_COLUMNS: GridColDef[] = [
  {
    flex: 0.13,
    minWidth: 130,
    field: 'studentId',
    headerName: 'รหัสนักเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { student } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
        >
          {student.studentId}
        </Typography>
      );
    },
  },
  {
    flex: 0.15,
    minWidth: 200,
    field: 'fullName',
    headerName: 'ชื่อ-นามสกุล',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { account } = row;
      const fullName = `${account.title}${account?.firstName} ${account?.lastName}`;
      return (
        <StudentProfileLink studentKey={row.student.id}>
          <Typography
            data-student-name
            noWrap
            variant='subtitle2'
            component='span'
            sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}
          >
            {fullName}
          </Typography>
        </StudentProfileLink>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 60,
    field: 'present',
    headerName: 'มาเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { present } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'success.text', textDecoration: 'none' }}
        >
          {present}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 70,
    field: 'presentPercent',
    headerName: 'มาเรียน(%)',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { presentPercent } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'success.text', textDecoration: 'none' }}
        >
          {formatPercent(presentPercent)}
        </Typography>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 60,
    field: 'absent',
    headerName: 'ขาดเรียน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { absent } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'error.text', textDecoration: 'none' }}
        >
          {absent}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 70,
    field: 'absentPercent',
    headerName: 'ขาดเรียน(%)',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { absentPercent } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'error.text', textDecoration: 'none' }}
        >
          {formatPercent(absentPercent)}
        </Typography>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 60,
    field: 'leave',
    headerName: 'ลา',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { leave } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'secondary.text', textDecoration: 'none' }}
        >
          {leave}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 70,
    field: 'leavePercent',
    headerName: 'ลา(%)',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { leavePercent } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'secondary.text', textDecoration: 'none' }}
        >
          {formatPercent(leavePercent)}
        </Typography>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 60,
    field: 'late',
    headerName: 'มาสาย',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { late } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'warning.text', textDecoration: 'none' }}
        >
          {late}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 70,
    field: 'latePercent',
    headerName: 'มาสาย(%)',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { latePercent } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'warning.text', textDecoration: 'none' }}
        >
          {formatPercent(latePercent)}
        </Typography>
      );
    },
  },
  {
    flex: 0.1,
    minWidth: 60,
    field: 'internship',
    headerName: 'ฝึกงาน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { internship } = row;
      return (
        <Typography noWrap variant='subtitle2' component='span' sx={{ fontWeight: 400, textDecoration: 'none' }}>
          {internship}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: 70,
    field: 'internshipPercent',
    headerName: 'ฝึกงาน(%)',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { internshipPercent } = row;
      return (
        <Typography noWrap variant='subtitle2' component='span' sx={{ fontWeight: 400, textDecoration: 'none' }}>
          {formatPercent(internshipPercent)}
        </Typography>
      );
    },
  },
  {
    flex: 0.12,
    minWidth: 80,
    field: 'checkInTotal',
    headerName: 'รวมทั้งหมด',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: ({ row }: CellType) => {
      const { checkInTotal } = row;
      return (
        <Typography
          noWrap
          variant='subtitle2'
          component='span'
          sx={{ fontWeight: 400, color: 'info.text', textDecoration: 'none' }}
        >
          {checkInTotal}
        </Typography>
      );
    },
  },
];
