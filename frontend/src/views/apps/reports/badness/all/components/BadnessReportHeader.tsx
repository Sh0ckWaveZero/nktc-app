import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';

interface BadnessReportHeaderProps {
  selectedClassroomName: string | null;
  selectedDate: Date | null;
  totalItems: number;
}

export const BadnessReportHeader = ({ selectedClassroomName, selectedDate, totalItems }: BadnessReportHeaderProps) => (
  <PageSummaryBar
    id='badness-report-header'
    screenReaderTitle='รายงานการบันทึกพฤติกรรมที่ไม่เหมาะสม'
    facts={[
      selectedClassroomName && `ชั้น ${selectedClassroomName}`,
      `${totalItems} รายการ`,
      selectedDate instanceof Date &&
        selectedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }),
    ]}
  />
);
