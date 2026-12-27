import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { Fragment } from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import { styled } from '@mui/material/styles';
import RenderAvatar from '@/@core/components/avatar';
import CustomChip from '@/@core/components/mui/chip';
import { userRoleType, userStatusType } from '@/@core/utils/types';
import { USER_STATUS_COLORS } from '../constants';
import {
  Teacher,
  getClassroomListText,
  getClassroomTooltipRows,
  getFullName,
  getTeacherDisplayData,
} from './teacherUtils';
import TeacherRowActions from '../components/TeacherRowActions';
import { BriefcasePlusOutline } from '@/@core/components/icon/lucide';

const StyledLink = styled(Link)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  marginRight: theme.spacing(3),
  maxWidth: '100%',
}));

interface GetColumnsParams {
  isMobile: boolean;
  handleEdit: (data: Teacher) => void;
  handleDelete: (data: Teacher) => void;
  handleChangePassword: (data: Teacher) => void;
  handleResetMfa?: (data: Teacher) => void;
  handleResetPasskey?: (data: Teacher) => void;
  isAdmin?: boolean;
  onAddClassroom: (teacher: Teacher) => void;
  onAddClassroomIntent?: () => void;
  onRowMenuOpen?: () => void;
}

export const getColumns = ({
  isMobile,
  handleEdit,
  handleDelete,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  isAdmin,
  onAddClassroom,
  onAddClassroomIntent,
  onRowMenuOpen,
}: GetColumnsParams): GridColDef<Teacher>[] => [
  {
    flex: 0.25,
    minWidth: isMobile ? 150 : 240,
    field: 'fullName',
    headerName: 'ชื่อผู้ใช้ระบบ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const { id } = params.row;
      const fullName = getFullName(params.row);
      const username = params.row.user?.username || '';
      const displayData = getTeacherDisplayData(params.row);

      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
          <RenderAvatar row={displayData} />
          <StyledLink
            href={`/apps/user/view/${id}`}
            id={`teacher-name-link-${id}`}
            prefetch={false}
            sx={{ flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}
          >
            <Typography
              noWrap
              component='p'
              variant='body2'
              sx={{ fontWeight: 600, color: 'text.primary', textDecoration: 'none' }}
            >
              {fullName}
            </Typography>
            <Typography noWrap component='p' variant='caption' sx={{ color: 'text.secondary', textDecoration: 'none' }}>
              @{username}
            </Typography>
          </StyledLink>
        </Box>
      );
    },
  },
  {
    flex: 0.18,
    minWidth: isMobile ? 100 : 150,
    field: 'teacherOnClassroom',
    headerName: 'ครูประจำชั้น',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const teacherOnClassroom = params.row.teacherOnClassroom || [];
      const classrooms = params.row.classroomNames || params.row.classrooms || [];
      const hasClassrooms = teacherOnClassroom.length > 0;

      return (
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Tooltip
              title={
                hasClassrooms ? (
                  <Fragment>
                    {getClassroomTooltipRows(classrooms).map(({ key, name }) => (
                      <Typography key={key} variant='body2' sx={{ color: 'common.white' }}>
                        {name}
                      </Typography>
                    ))}
                  </Fragment>
                ) : (
                  <Typography variant='body2' sx={{ color: 'common.white' }}>
                    ยังไม่ได้เลือกเป็นปรึกษา
                  </Typography>
                )
              }
            >
              {/* role="img" ให้ screen reader ได้รายชื่อห้องแทนจำนวน เพราะเข้าถึง tooltip ไม่ได้ */}
              <Typography
                component='span'
                variant='body2'
                id={`teacher-classroom-badge-${params.row.id}`}
                role='img'
                aria-label={getClassroomListText(classrooms)}
                sx={{ color: hasClassrooms ? 'text.primary' : 'text.secondary' }}
              >
                {teacherOnClassroom.length} ห้อง
              </Typography>
            </Tooltip>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <IconButton
              id={`teacher-add-classroom-${params.row.id}`}
              onClick={() => onAddClassroom(params.row)}
              onMouseEnter={onAddClassroomIntent}
              onFocus={onAddClassroomIntent}
              aria-label='เพิ่มห้องที่ปรึกษา'
            >
              <Tooltip
                title={
                  <Typography variant='body2' sx={{ color: 'common.white' }}>
                    เพิ่มห้องที่ปรึกษา
                  </Typography>
                }
              >
                <BriefcasePlusOutline fontSize='small' />
              </Tooltip>
            </IconButton>
          </Box>
        </Stack>
      );
    },
  },
  {
    flex: 0.14,
    field: 'role',
    minWidth: isMobile ? 100 : 120,
    headerName: 'บทบาท',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const role = params.row.user?.role || '';
      return (
        <Typography variant='body2' noWrap>
          {userRoleType[role] ?? 'ไม่ระบุ'}
        </Typography>
      );
    },
  },
  {
    flex: 0.13,
    minWidth: isMobile ? 100 : 120,
    headerName: 'เข้าใช้งาน (วัน)',
    field: 'totalLogin',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const loginCount = params.row.loginCountByUser?.length || 0;
      return (
        <Typography variant='body2' noWrap sx={{ color: loginCount > 0 ? 'text.primary' : 'text.secondary' }}>
          {loginCount}
        </Typography>
      );
    },
  },
  {
    flex: 0.12,
    minWidth: isMobile ? 70 : 96,
    field: 'status',
    headerName: 'สถานะ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const status = typeof params.row.status === 'string' ? params.row.status.toLowerCase() : '';
      const label = userStatusType[params.row.status as string];

      if (status === 'active') return <Typography variant='body2'>{label}</Typography>;

      return (
        <CustomChip
          skin='light'
          size='small'
          label={label}
          color={USER_STATUS_COLORS[status]}
          sx={{ textTransform: 'capitalize', color: 'text.primary' }}
        />
      );
    },
  },
  {
    // คอลัมน์ปุ่มแถวตายตัวกว้าง 236px ชิดขวา ไม่แบ่ง flex เพื่อให้คอลัมน์ชื่อคงพื้นที่เหมือนหน้านักเรียน
    width: 236,
    sortable: false,
    filterable: false,
    field: 'actions',
    headerName: 'การดำเนินการ',
    editable: false,
    hideSortIcons: true,
    align: 'right',
    headerAlign: 'right',
    renderCell: (params: GridRenderCellParams<Teacher>) => (
      <TeacherRowActions
        row={params.row}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleChangePassword={handleChangePassword}
        handleResetMfa={handleResetMfa}
        handleResetPasskey={handleResetPasskey}
        isAdmin={isAdmin}
        onMenuOpen={onRowMenuOpen}
      />
    ),
  },
];
