import { Box, Stack, Typography } from '@mui/material';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';
import PageHeader from '@/@core/components/page-header';
import { FlagOutline } from '@/@core/components/icon/lucide';

interface CheckInPageHeaderProps {
  studentCount: number;
  date: Date;
  isLoading: boolean;
}

const CheckInPageHeader = ({ studentCount, date, isLoading }: CheckInPageHeaderProps) => (
  <PageHeader
    id='checkin-header'
    title='เช็คชื่อกิจกรรมหน้าเสาธง'
    icon={<FlagOutline />}
    isLoading={isLoading}
    facts={[`${studentCount} คน`, formatThaiFullDate(date)]}
  />
);

export default CheckInPageHeader;
