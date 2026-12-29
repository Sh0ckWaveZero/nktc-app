import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';

interface CheckInPageHeaderProps {
  studentCount: number;
  date: Date;
  isLoading: boolean;
}

const CheckInPageHeader = ({ studentCount, date, isLoading }: CheckInPageHeaderProps) => (
  <PageSummaryBar
    id='checkin-header'
    screenReaderTitle='เช็คชื่อกิจกรรมหน้าเสาธง'
    isLoading={isLoading}
    facts={[`${studentCount} คน`, formatThaiFullDate(date)]}
  />
);

export default CheckInPageHeader;
