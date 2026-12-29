'use client';

import NextLink from 'next/link';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import { AccountClock } from '@/@core/components/icon/lucide';
import CustomAvatar from '@/@core/components/mui/avatar';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetListRow from '@/@core/components/dashboard/WidgetListRow';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { formatCount, formatDisplayDate, getNameInitial } from '../admin-home.utils';
import { useTeacherLoginDialog } from '@/components/teacher-logins/use-teacher-login-dialog';
import type { TeacherActivityDetail } from '@/hooks/queries/useStatistics';

interface TeachersToFollowUpWidgetProps {
  teachers: TeacherActivityDetail[];
  count: number;
  dateRangeText: string;
  showStatisticsLink: boolean;
}

const TeachersToFollowUpWidget = ({
  teachers,
  count,
  dateRangeText,
  showStatisticsLink,
}: TeachersToFollowUpWidgetProps) => {
  const { openLogins, loginDialog } = useTeacherLoginDialog();

  return (
    <DashboardWidget id='admin-home-follow-up-widget' disablePadding>
      <WidgetHeader
        id='admin-home-follow-up-title'
        icon={<AccountClock />}
        disablePadding
        title={
          <>
            {'ครูที่ยังไม่เช็คชื่อ'}
            <StatusBadge
              id='admin-home-follow-up-count'
              tone={count > 0 ? 'error' : 'success'}
              label={count > 0 ? `${formatCount(count)} คน` : 'ครบทุกคนแล้ว'}
            />
          </>
        }
        action={
          showStatisticsLink && (
            <Button
              id='admin-home-follow-up-statistics-link'
              component={NextLink}
              href='/apps/admin/reports/statistics'
              size='small'
            >
              ดูสถิติ
            </Button>
          )
        }
      />
      <Typography component='p' variant='body2' sx={{ px: { xs: 4, sm: 5 }, pb: 2 }}>
        ครูที่ยังไม่ได้เช็คชื่อในช่วง {dateRangeText}
      </Typography>
      {teachers.length === 0 ? (
        <WidgetMessage tone='empty' sx={{ px: { xs: 4, sm: 5 }, pb: { xs: 4, sm: 6 } }}>
          ครูเช็คชื่อครบทุกคนแล้ว
        </WidgetMessage>
      ) : (
        <List disablePadding>
          {teachers.map((teacher) => (
            <WidgetListRow
              key={teacher.teacherDbId}
              id={`admin-home-follow-up-row-${teacher.teacherDbId}`}
              onClick={
                openLogins &&
                (() =>
                  openLogins({ id: teacher.teacherDbId, name: teacher.teacherName, department: teacher.department }))
              }
              leading={
                <CustomAvatar
                  skin='light'
                  color='secondary'
                  sx={{ width: 36, height: 36, fontSize: '0.875rem', fontWeight: 600 }}
                >
                  {getNameInitial(teacher.teacherName)}
                </CustomAvatar>
              }
              primary={teacher.teacherName}
              secondary={[teacher.department, teacher.program].filter(Boolean).join(' ') || 'ไม่ระบุแผนก'}
              badge={<StatusBadge tone='error' label='ยังไม่เช็คชื่อ' />}
              trailing={
                <Typography component='span' variant='body2' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  ล่าสุด {formatDisplayDate(teacher.lastCheckInDate)}
                </Typography>
              }
            />
          ))}
        </List>
      )}
      {loginDialog}
    </DashboardWidget>
  );
};

export default TeachersToFollowUpWidget;
