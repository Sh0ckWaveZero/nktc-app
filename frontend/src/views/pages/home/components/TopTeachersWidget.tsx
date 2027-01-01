'use client';

import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CustomAvatar from '@/@core/components/mui/avatar';
import { MedalOutline } from '@/@core/components/icon/lucide';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetListRow from '@/@core/components/dashboard/WidgetListRow';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { formatCount, formatDisplayDate, getNameInitial } from '../admin-home.utils';
import { useTeacherLoginDialog } from '@/components/teacher-logins/use-teacher-login-dialog';
import type { TeacherActivityDetail } from '@/hooks/queries/useStatistics';

interface TopTeachersWidgetProps {
  teachers: TeacherActivityDetail[];
}

const TopTeachersWidget = ({ teachers }: TopTeachersWidgetProps) => {
  const { openLogins, loginDialog } = useTeacherLoginDialog();

  return (
    <DashboardWidget id='admin-home-top-teachers-widget'>
      <WidgetHeader id='admin-home-top-teachers-title' icon={<MedalOutline />} title='ครูที่เช็คชื่อมากที่สุด' />
      {teachers.length === 0 ? (
        <WidgetMessage tone='empty'>ยังไม่มีครูเช็คชื่อในช่วงวันที่นี้</WidgetMessage>
      ) : (
        <List disablePadding sx={{ mx: { xs: -4, sm: -5 }, mb: { xs: -4, sm: -6 } }}>
          {teachers.map((teacher, index) => (
            <WidgetListRow
              key={teacher.teacherDbId}
              id={`admin-home-top-teacher-row-${teacher.teacherDbId}`}
              onClick={
                openLogins &&
                (() =>
                  openLogins({ id: teacher.teacherDbId, name: teacher.teacherName, department: teacher.department }))
              }
              leading={
                <CustomAvatar
                  skin='light'
                  color={index === 0 ? 'warning' : 'primary'}
                  sx={{ width: 36, height: 36, fontSize: '0.875rem', fontWeight: 600 }}
                >
                  {getNameInitial(teacher.teacherName)}
                </CustomAvatar>
              }
              primary={teacher.teacherName}
              secondary={teacher.department || 'ไม่ระบุแผนก'}
              trailing={
                <Stack sx={{ textAlign: 'right' }}>
                  <Typography component='span' variant='body1' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {formatCount(teacher.checkInCount)} ครั้ง
                  </Typography>
                  <Typography component='span' variant='caption'>
                    ล่าสุด {formatDisplayDate(teacher.lastCheckInDate)}
                  </Typography>
                </Stack>
              }
            />
          ))}
        </List>
      )}
      {loginDialog}
    </DashboardWidget>
  );
};

export default TopTeachersWidget;
