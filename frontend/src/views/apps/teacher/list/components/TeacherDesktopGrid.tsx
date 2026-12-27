import { useMemo } from 'react';
import Box from '@mui/material/Box';
import type { GridColDef } from '@mui/x-data-grid';

import { AppTeacherDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import { useResponsive } from '@/@core/hooks/useResponsive';
import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';
import ListStatus from '@/views/apps/teacher/list/components/ListStatus';
import { PAGE_SIZE_OPTIONS } from '@/views/apps/teacher/list/constants';
import type { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import { getColumns } from '@/views/apps/teacher/list/utils/getColumns';
import { preloadAddClassroomDrawer, preloadRowDialogs } from '@/views/apps/teacher/list/utils/lazyDialogs';
import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';

const PAGINATION_ARIA_LABELS: Record<'first' | 'previous' | 'next' | 'last', string> = {
  first: 'ไปหน้าแรก',
  previous: 'ไปหน้าก่อนหน้า',
  next: 'ไปหน้าถัดไป',
  last: 'ไปหน้าสุดท้าย',
};

interface TeacherDesktopGridProps {
  list: ReturnType<typeof useTeacherList>;
  onResetMfa: (teacher: Teacher) => void;
  onResetPasskey: (teacher: Teacher) => void;
}

const TeacherDesktopGrid = ({ list, onResetMfa, onResetPasskey }: TeacherDesktopGridProps) => {
  const { isTablet } = useResponsive();
  const { handleEdit, handleDelete, handleChangePassword, handleAddClassroom, isAdmin } = list;

  const columns = useMemo(
    () =>
      getColumns({
        isMobile: false,
        handleEdit,
        handleDelete,
        handleChangePassword,
        handleResetMfa: onResetMfa,
        handleResetPasskey: onResetPasskey,
        isAdmin,
        onAddClassroom: handleAddClassroom,
        onAddClassroomIntent: preloadAddClassroomDrawer,
        onRowMenuOpen: preloadRowDialogs,
      }),
    [handleEdit, handleDelete, handleChangePassword, onResetMfa, onResetPasskey, isAdmin, handleAddClassroom],
  );

  return (
    <Box
      id='teacher-data-grid-container'
      aria-busy={list.isLoadingTeachers}
      sx={{
        '& .MuiDataGrid-root': { minHeight: 440 },
        // ธีมปิดเส้นขอบ focus ของช่องตารางไว้ ผู้ใช้คีย์บอร์ดจึงไม่เห็นว่าอยู่ช่องไหน (&& เพิ่ม specificity ให้ชนะธีม)
        '&& .MuiDataGrid-cell:focus-visible, && .MuiDataGrid-columnHeader:focus-visible': {
          outline: '2px solid',
          outlineColor: 'text.primary',
          outlineOffset: '-2px',
        },
      }}
    >
      <ListStatus message={list.isLoadingTeachers ? 'กำลังโหลดรายชื่อครู' : ''} />
      <AppTeacherDataGrid
        aria-labelledby='teacher-list-card-header-title'
        disableColumnMenu
        paginationMode='server'
        rowCount={list.totalCount}
        paginationModel={{ page: list.page, pageSize: list.pageSize }}
        onPaginationModelChange={list.handlePaginationModelChange}
        rows={list.teachers}
        loading={list.isLoadingTeachers}
        getRowHeight={() => 'auto'}
        columns={columns as GridColDef[]}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        disableRowSelectionOnClick
        localeText={{ ...THAI_GRID_PAGINATION, noRowsLabel: 'ไม่มีข้อมูล' }}
        slotProps={{
          // v8 ส่ง prop ของแถบแบ่งหน้าผ่าน basePagination เท่านั้น ส่วน slot pagination เป็นตัว GridPagination ที่ไม่รับ prop
          basePagination: {
            labelRowsPerPage: 'แถวต่อหน้า',
            labelDisplayedRows: ({ from, to, count }) => `${from}–${to} จาก ${count !== -1 ? count : `มากกว่า ${to}`}`,
            getItemAriaLabel: (type) => PAGINATION_ARIA_LABELS[type],
          },
        }}
        sx={{
          '& .MuiDataGrid-cell': {
            fontSize: isTablet ? '0.8rem' : '0.875rem',
            px: isTablet ? 1.5 : 2.5,
            py: isTablet ? 1.25 : 2,
          },
          '& .MuiDataGrid-columnHeader': {
            fontSize: isTablet ? '0.8rem' : '0.875rem',
            px: isTablet ? 1.5 : 2.5,
            py: 1.5,
          },
        }}
      />
    </Box>
  );
};

export default TeacherDesktopGrid;
