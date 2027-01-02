import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';

import { BUDDHIST_ERA_OFFSET } from '@/@core/utils/constants';

import { AppFilterTextField } from '@/@core/components/form';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { useTeacherLoginHistory } from '@/hooks/queries/useTeachers';

import LoginDayGrid from './login-day-grid';
import { getLoginDays } from './login-days';

export interface LoginTeacher {
  id: string;
  name: string;
  department?: string | null;
}

interface TeacherLoginDialogProps {
  teacher: LoginTeacher;
  open: boolean;
  onClose: () => void;
}

const LATEST = 'latest';

const LoginHistory = ({ teacherId }: { teacherId: string }) => {
  const [year, setYear] = useState<number>();
  const { data, isError, isFetching, isPlaceholderData, refetch } = useTeacherLoginHistory(teacherId, year);
  const days = useMemo(() => data && getLoginDays(data), [data]);

  if (!days && isError) {
    return (
      <Alert
        severity='error'
        action={
          <Button
            id='teacher-logins-retry-button'
            color='inherit'
            size='small'
            loading={isFetching}
            onClick={() => void refetch()}
          >
            ลองใหม่
          </Button>
        }
      >
        โหลดประวัติการใช้งานไม่สำเร็จ
      </Alert>
    );
  }
  if (!days) return <Skeleton variant='rounded' height={260} aria-label='กำลังโหลดประวัติการใช้งาน' />;

  return (
    <>
      <Box
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 3, mb: 4 }}
      >
        <Typography id='teacher-login-summary' variant='body2' aria-live='polite'>
          ใช้งาน {days.filter(({ level }) => level > 0).length} จาก {days.length} วัน
        </Typography>
        <AppFilterTextField
          id='teacher-login-year-select'
          select
          size='small'
          label='ช่วงเวลา'
          value={year ?? LATEST}
          onChange={(event) => setYear(event.target.value === LATEST ? undefined : Number(event.target.value))}
          sx={{ width: 180 }}
        >
          <MenuItem id='teacher-login-year-latest' value={LATEST}>
            12 เดือนล่าสุด
          </MenuItem>
          {data?.years.map((value) => (
            <MenuItem key={value} id={`teacher-login-year-${value}`} value={value}>
              ปี {value + BUDDHIST_ERA_OFFSET}
            </MenuItem>
          ))}
        </AppFilterTextField>
      </Box>
      <Box aria-busy={isPlaceholderData} sx={{ opacity: isPlaceholderData ? 0.5 : 1, transition: 'opacity 150ms' }}>
        <LoginDayGrid key={days[0].date} days={days} year={year} />
      </Box>
      <Typography variant='caption' component='p' sx={{ mt: 4 }}>
        นับการลงชื่อเข้าใช้และรายการที่ทำ เช่น เช็คชื่อหรือแก้ข้อมูล การเปิดดูอย่างเดียวไม่ถูกบันทึก
      </Typography>
    </>
  );
};

const TeacherLoginDialog = ({ teacher, open, onClose }: TeacherLoginDialogProps) => (
  <Dialog id='teacher-login-dialog' open={open} onClose={onClose} fullWidth maxWidth='lg'>
    <AppDialogTitle
      title='ประวัติการใช้งาน'
      description={[teacher.name, teacher.department].filter(Boolean).join(' ')}
      onClose={onClose}
      closeId='teacher-login-dialog-close'
    />
    <DialogContent>
      <LoginHistory key={teacher.id} teacherId={teacher.id} />
    </DialogContent>
  </Dialog>
);

export default TeacherLoginDialog;
