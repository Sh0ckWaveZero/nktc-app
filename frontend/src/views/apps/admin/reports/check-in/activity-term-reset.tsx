import { parseISO } from 'date-fns';

import { formatDateForAPI } from '@/@core/components/mui/date-picker-thai/utils';
import { useAttendanceSummaryOptions } from '@/hooks/queries/use-attendance-summary-options';

import ResetAttendanceTermButton from './reset-attendance-term-button';

interface ActivityTermResetProps {
  activityType: string;
  selectedDate: Date;
}

/** ล้างการเช็คชื่อกิจกรรมประเภทที่เลือก ของภาคเรียนที่ครอบคลุมวันที่ในรายงาน */
const ActivityTermReset = ({ activityType, selectedDate }: ActivityTermResetProps) => {
  const { data } = useAttendanceSummaryOptions();
  const date = formatDateForAPI(selectedDate);

  for (const { academicYear, terms } of data?.years ?? []) {
    const term = terms.find(({ startDate, endDate }) => startDate <= date && date <= endDate);
    if (term) {
      return (
        <ResetAttendanceTermButton
          academicYear={academicYear}
          term={term.term}
          termName={term.name}
          startDate={parseISO(term.startDate)}
          endDate={parseISO(term.endDate)}
          activityType={activityType}
        />
      );
    }
  }
  return null;
};

export default ActivityTermReset;
