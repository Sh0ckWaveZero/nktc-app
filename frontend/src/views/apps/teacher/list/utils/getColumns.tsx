import { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import { Fragment } from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import Link from 'next/link';
import { styled } from '@mui/material/styles';
import RenderAvatar from '@/@core/components/avatar';
import { userRoleType } from '@/@core/utils/types';
import { useUserProfileHref } from '@/hooks/use-user-profile-href';
import StatusCell from '@/views/apps/settings/components/StatusCell';
import {
  Teacher,
  getClassroomListText,
  getClassroomTooltipRows,
  getFullName,
  getTeacherDisplayData,
} from './teacherUtils';
import TeacherLoginLink from '@/components/teacher-logins/teacher-login-link';
import TeacherRowActions from '../components/TeacherRowActions';
import { BriefcasePlusOutline } from '@/@core/components/icon/lucide';

const StyledLink = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
});

interface GetColumnsParams {
  handleEdit: (data: Teacher) => void;
  handleDelete: (data: Teacher) => void;
  handleChangePassword: (data: Teacher) => void;
  handleResetMfa?: (data: Teacher) => void;
  handleResetPasskey?: (data: Teacher) => void;
  /** Left out when the user may not change advisers */
  onAddClassroom?: (teacher: Teacher) => void;
  onAddClassroomIntent?: () => void;
  /** Left out when the user may not see the history of others */
  onShowLogins?: (teacher: Teacher) => void;
  onRowMenuOpen?: () => void;
}

const TeacherNameCell = ({ row }: { row: Teacher }) => {
  const { id } = row;
  const fullName = getFullName(row);
  const username = row.user?.username || '';
  const displayData = getTeacherDisplayData(row);
  const profileHref = useUserProfileHref(id);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, width: '100%', minWidth: 0, overflow: 'hidden' }}>
      <RenderAvatar row={displayData} />
      <StyledLink
        href={profileHref}
        id={`teacher-name-link-${id}`}
        prefetch={false}
        sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
      >
        <Typography
          noWrap
          component='p'
          variant='body2'
          sx={{ width: '100%', fontWeight: 600, color: 'text.primary', textDecoration: 'none' }}
        >
          {fullName}
        </Typography>
        <Typography
          noWrap
          component='p'
          variant='caption'
          sx={{ width: '100%', color: 'text.secondary', textDecoration: 'none' }}
        >
          @{username}
        </Typography>
      </StyledLink>
    </Box>
  );
};

export const getColumns = ({
  handleEdit,
  handleDelete,
  handleChangePassword,
  handleResetMfa,
  handleResetPasskey,
  onAddClassroom,
  onAddClassroomIntent,
  onShowLogins,
  onRowMenuOpen,
}: GetColumnsParams): GridColDef<Teacher>[] => [
  {
    flex: 1.5,
    minWidth: 190,
    field: 'fullName',
    headerName: 'ชื่อผู้ใช้ระบบ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    renderCell: (params: GridRenderCellParams<Teacher>) => <TeacherNameCell row={params.row} />,
  },
  {
    flex: 0.9,
    minWidth: 120,
    field: 'teacherOnClassroom',
    headerName: 'ครูประจำชั้น',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const teacherOnClassroom = params.row.teacherOnClassroom || [];
      const classrooms = params.row.classroomNames || params.row.classrooms || [];
      const hasClassrooms = teacherOnClassroom.length > 0;

      return (
        <Stack direction='row' spacing={1} sx={{ alignItems: 'center', justifyContent: 'center', minWidth: 0 }}>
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
                sx={{ color: hasClassrooms ? 'text.primary' : 'text.secondary', whiteSpace: 'nowrap' }}
              >
                {teacherOnClassroom.length} ห้อง
              </Typography>
            </Tooltip>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', flexShrink: 0 }}>
            {onAddClassroom && (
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
            )}
          </Box>
        </Stack>
      );
    },
  },
  {
    flex: 0.7,
    field: 'role',
    minWidth: 96,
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
    flex: 0.75,
    minWidth: 108,
    headerName: 'เข้าใช้งาน (วัน)',
    field: 'totalLogin',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    headerAlign: 'center',
    renderCell: (params: GridRenderCellParams<Teacher>) => {
      const loginCount = params.row.loginCountByUser?.length || 0;
      return (
        <Typography
          component='div'
          variant='body2'
          noWrap
          sx={{ color: loginCount > 0 ? 'text.primary' : 'text.secondary' }}
        >
          <TeacherLoginLink
            id={`teacher-logins-${params.row.id}`}
            label={`${loginCount} วัน ดูประวัติการใช้งานของ${getFullName(params.row)}`}
            onClick={onShowLogins && (() => onShowLogins(params.row))}
          >
            {loginCount}
          </TeacherLoginLink>
        </Typography>
      );
    },
  },
  {
    flex: 0.75,
    minWidth: 118,
    field: 'status',
    headerName: 'สถานะ',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }: GridRenderCellParams<Teacher>) => <StatusCell status={row.status} />,
  },
  {
    ...ROW_ACTIONS_COLUMN,
    renderCell: (params: GridRenderCellParams<Teacher>) => (
      <TeacherRowActions
        row={params.row}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleChangePassword={handleChangePassword}
        handleResetMfa={handleResetMfa}
        handleResetPasskey={handleResetPasskey}
        onMenuOpen={onRowMenuOpen}
      />
    ),
  },
];
