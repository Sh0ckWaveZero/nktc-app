'use client';

import { HumanMaleBoard } from '@/@core/components/icon/lucide';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import LabelledBars from '@/@core/components/dashboard/LabelledBars';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetValue from '@/@core/components/dashboard/WidgetValue';
import { formatCount } from '../admin-home.utils';
import type { TeacherUsageStats } from '@/hooks/queries/useStatistics';

interface TeacherCheckInWidgetProps {
  teacherStats?: TeacherUsageStats;
}

const TeacherCheckInWidget = ({ teacherStats }: TeacherCheckInWidgetProps) => (
  <DashboardWidget id='admin-home-teacher-check-in-widget'>
    <WidgetHeader id='admin-home-teacher-check-in-title' icon={<HumanMaleBoard />} title='ครูที่เช็คชื่อ' />
    <WidgetValue
      size='lg'
      value={teacherStats ? `${teacherStats.activePercentage}%` : '-'}
      caption={
        teacherStats
          ? `${formatCount(teacherStats.activeTeachers)} จาก ${formatCount(teacherStats.totalTeachers)} คน`
          : undefined
      }
    />
    <LabelledBars
      max={teacherStats?.totalTeachers}
      rows={[
        { id: 'active', label: 'เช็คชื่อแล้ว', value: teacherStats?.activeTeachers ?? 0, color: 'success' },
        { id: 'inactive', label: 'ยังไม่เช็คชื่อ', value: teacherStats?.inactiveTeachers ?? 0, color: 'warning' },
      ]}
    />
  </DashboardWidget>
);

export default TeacherCheckInWidget;
