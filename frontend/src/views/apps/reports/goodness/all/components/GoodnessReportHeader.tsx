import { Box, Typography } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { StarOutline } from '@/@core/components/icon/lucide';

interface GoodnessReportHeaderProps {
  selectedClassroomName: string | null;
  selectedDate: Date | null;
  totalItems: number;
}

export const GoodnessReportHeader = ({
  selectedClassroomName,
  selectedDate,
  totalItems,
}: GoodnessReportHeaderProps) => (
  <PageHeader
    id='goodness-report-header'
    title='รายงานสรุปผลการบันทึกความดี'
    icon={<StarOutline />}
    color='success'
    facts={[
      selectedClassroomName && `ชั้น ${selectedClassroomName}`,
      `${totalItems} รายการ`,
      selectedDate instanceof Date &&
        selectedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }),
    ]}
  />
);
