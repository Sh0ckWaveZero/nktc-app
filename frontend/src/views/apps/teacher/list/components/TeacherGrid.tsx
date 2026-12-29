import { useMay } from '@/hooks/useMay';
import { useMemo } from 'react';
import Box from '@mui/material/Box';
import type { GridColDef } from '@mui/x-data-grid';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import ListStatus from '@/views/apps/teacher/list/components/ListStatus';
import { PAGE_SIZE_OPTIONS } from '@/views/apps/teacher/list/constants';
import type { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import { getColumns } from '@/views/apps/teacher/list/utils/getColumns';
import { preloadAddClassroomDrawer, preloadRowDialogs } from '@/views/apps/teacher/list/utils/lazyDialogs';
import { getFullName, type Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';
import { useTeacherLoginDialog } from '@/components/teacher-logins/use-teacher-login-dialog';

interface TeacherGridProps {
  list: ReturnType<typeof useTeacherList>;
  onResetMfa: (teacher: Teacher) => void;
  onResetPasskey: (teacher: Teacher) => void;
}

const TeacherGrid = ({ list, onResetMfa, onResetPasskey }: TeacherGridProps) => {
  const mayUpdate = useMay('teachers.update');
  const { openLogins, loginDialog } = useTeacherLoginDialog();
  const { handleEdit, handleDelete, handleChangePassword, handleAddClassroom } = list;

  const columns = useMemo(
    () =>
      getColumns({
        handleEdit,
        handleDelete,
        handleChangePassword,
        handleResetMfa: onResetMfa,
        handleResetPasskey: onResetPasskey,
        onAddClassroom: mayUpdate ? handleAddClassroom : undefined,
        onAddClassroomIntent: preloadAddClassroomDrawer,
        onShowLogins:
          openLogins &&
          ((teacher) =>
            openLogins({ id: teacher.id, name: getFullName(teacher), department: teacher.department?.name })),
        onRowMenuOpen: preloadRowDialogs,
      }),
    [
      handleEdit,
      handleDelete,
      handleChangePassword,
      mayUpdate,
      onResetMfa,
      onResetPasskey,
      handleAddClassroom,
      openLogins,
    ],
  );

  return (
    <Box id='teacher-data-grid-container' aria-busy={list.isLoadingTeachers}>
      <ListStatus message={list.isLoadingTeachers ? 'กำลังโหลดรายชื่อครู' : ''} />
      <AppDataGrid
        fillHeight
        aria-labelledby='teacher-list-header-title'
        paginationMode='server'
        rowCount={list.totalCount}
        paginationModel={{ page: list.page, pageSize: list.pageSize }}
        onPaginationModelChange={list.handlePaginationModelChange}
        rows={list.teachers}
        loading={list.isLoadingTeachers}
        columns={columns as GridColDef[]}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        localeText={{ ...THAI_GRID_PAGINATION, noRowsLabel: 'ไม่มีข้อมูล' }}
        card={{ subtitle: ['role'] }}
      />
      {loginDialog}
    </Box>
  );
};

export default TeacherGrid;
