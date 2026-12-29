import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';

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
  <PageSummaryBar
    id='goodness-report-header'
    screenReaderTitle='รายงานสรุปผลการบันทึกความดี'
    facts={[
      selectedClassroomName && `ชั้น ${selectedClassroomName}`,
      `${totalItems} รายการ`,
      selectedDate instanceof Date &&
        selectedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }),
    ]}
  />
);
