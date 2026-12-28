import Button from '@mui/material/Button';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import LabelledBars from '@/@core/components/dashboard/LabelledBars';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetValue from '@/@core/components/dashboard/WidgetValue';
import { HumanMaleBoard } from '@/@core/components/icon/lucide';
import type { TeacherUsageStats } from '@/hooks/queries/useStatistics';
import { formatCount } from '@/views/pages/home/admin-home.utils';

interface TeacherUsageWidgetProps {
  teacherStats: TeacherUsageStats;
  onShowInactive: () => void;
}

const TeacherUsageWidget = ({ teacherStats, onShowInactive }: TeacherUsageWidgetProps) => (
  <DashboardWidget id='term-statistics-teacher-widget'>
    <WidgetHeader id='term-statistics-teacher-title' icon={<HumanMaleBoard />} title='ครูที่เช็คชื่อ' />
    <WidgetValue
      value={teacherStats.totalTeachers > 0 ? `${teacherStats.activePercentage.toFixed(2)}%` : '-'}
      caption={`${formatCount(teacherStats.activeTeachers)} จาก ${formatCount(teacherStats.totalTeachers)} คน เช็คชื่ออย่างน้อย 1 ครั้ง`}
    />
    <LabelledBars
      max={teacherStats.totalTeachers}
      rows={[
        { id: 'active', label: 'เช็คชื่อแล้ว', value: teacherStats.activeTeachers, color: 'success' },
        { id: 'inactive', label: 'ยังไม่เช็คชื่อ', value: teacherStats.inactiveTeachers, color: 'warning' },
      ]}
    />
    {teacherStats.inactiveTeachers > 0 && (
      <Button
        id='term-statistics-show-inactive-button'
        variant='outlined'
        size='small'
        onClick={onShowInactive}
        sx={{ alignSelf: 'flex-start', mt: 'auto' }}
      >
        ดูครูที่ยังไม่เช็คชื่อ
      </Button>
    )}
  </DashboardWidget>
);

export default TeacherUsageWidget;
