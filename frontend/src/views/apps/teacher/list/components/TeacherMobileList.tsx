import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

import InfiniteScrollTrigger from '@/views/apps/teacher/list/components/InfiniteScrollTrigger';
import ListStatus from '@/views/apps/teacher/list/components/ListStatus';
import TeacherMobileCard from '@/views/apps/teacher/list/components/TeacherMobileCard';
import { ITEMS_PER_PAGE } from '@/views/apps/teacher/list/constants';
import type { useTeacherList } from '@/views/apps/teacher/list/hooks/useTeacherList';
import { preloadRowDialogs } from '@/views/apps/teacher/list/utils/lazyDialogs';
import type { Teacher } from '@/views/apps/teacher/list/utils/teacherUtils';

const getMobileListStatus = (isLoading: boolean, displayedCount: number, totalCount: number): string => {
  if (isLoading) return 'กำลังโหลดรายชื่อครู';
  if (totalCount === 0) return 'ไม่มีข้อมูลครู';

  return `แสดงครู ${displayedCount} จาก ${totalCount} คน`;
};

const ListMessage = ({ message }: { message: string }) => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 6 }}>
    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
      {message}
    </Typography>
  </Box>
);

interface TeacherMobileListProps {
  list: ReturnType<typeof useTeacherList>;
  onResetMfa: (teacher: Teacher) => void;
  onResetPasskey: (teacher: Teacher) => void;
}

const TeacherMobileList = ({ list, onResetMfa, onResetPasskey }: TeacherMobileListProps) => {
  const { teachers, totalCount, isLoadingTeachers, isAdmin, hasNextPage, isFetchingNextPage } = list;

  return (
    <Box
      id='teacher-mobile-list-container'
      aria-busy={isLoadingTeachers}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        px: { xs: 2, sm: 3 },
        py: { xs: 2, sm: 3 },
      }}
    >
      <ListStatus message={getMobileListStatus(isLoadingTeachers, teachers.length, totalCount)} />
      {isLoadingTeachers && <ListMessage message='กำลังโหลด...' />}
      {!isLoadingTeachers && teachers.length === 0 && <ListMessage message='ไม่มีข้อมูล' />}
      {!isLoadingTeachers && teachers.length > 0 && (
        <>
          {teachers.map((teacher, index) => (
            <TeacherMobileCard
              key={teacher.id}
              teacher={teacher}
              deferRender={index >= ITEMS_PER_PAGE}
              onEdit={list.handleEdit}
              onDelete={list.handleDelete}
              onChangePassword={list.handleChangePassword}
              onResetMfa={onResetMfa}
              onResetPasskey={onResetPasskey}
              isAdmin={isAdmin}
              onAddClassroom={list.handleAddClassroom}
              onMenuOpen={preloadRowDialogs}
            />
          ))}
          {hasNextPage && <InfiniteScrollTrigger onLoadMore={list.handleLoadMore} itemCount={teachers.length} />}
          {isFetchingNextPage && (
            <Box role='status' sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
              <CircularProgress size={20} />
              <Box component='span' sx={visuallyHidden}>
                กำลังโหลดครูเพิ่มเติม
              </Box>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default TeacherMobileList;
