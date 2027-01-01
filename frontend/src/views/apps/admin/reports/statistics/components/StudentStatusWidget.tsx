import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import LabelledBars from '@/@core/components/dashboard/LabelledBars';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { AccountGroup } from '@/@core/components/icon/lucide';
import type { StudentCheckInTotals } from '@/hooks/queries/useStatistics';
import { formatCount, getStatusShares } from '@/views/pages/home/admin-home.utils';

interface StudentStatusWidgetProps {
  totals: StudentCheckInTotals;
}

const StudentStatusWidget = ({ totals }: StudentStatusWidgetProps) => (
  <DashboardWidget id='term-statistics-status-widget'>
    <WidgetHeader id='term-statistics-status-title' icon={<AccountGroup />} title='สถานะการเช็คชื่อ' />
    <LabelledBars
      max={100}
      rows={getStatusShares(totals).map((row) => ({
        id: row.id,
        label: row.label,
        color: row.color,
        value: row.share,
        displayValue: `${formatCount(row.value)} (${row.share.toFixed(1)}%)`,
      }))}
    />
  </DashboardWidget>
);

export default StudentStatusWidget;
