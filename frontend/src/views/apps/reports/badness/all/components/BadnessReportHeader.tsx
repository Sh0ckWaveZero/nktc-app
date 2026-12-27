import { Box, Typography } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { AlertCircleOutline } from '@/@core/components/icon/lucide';

interface BadnessReportHeaderProps {
  selectedClassroomName: string | null;
  selectedDate: Date | null;
  totalItems: number;
}

export const BadnessReportHeader = ({ selectedClassroomName, selectedDate, totalItems }: BadnessReportHeaderProps) => (
  <PageHeader
    id='badness-report-header'
    title='รายงานการบันทึกพฤติกรรมที่ไม่เหมาะสม'
    icon={<AlertCircleOutline />}
    color='error'
    facts={[
      selectedClassroomName && `ชั้น ${selectedClassroomName}`,
      `${totalItems} รายการ`,
      selectedDate instanceof Date &&
        selectedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }),
    ]}
  />
);
