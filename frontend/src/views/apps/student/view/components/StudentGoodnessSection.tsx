'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { DetailSection } from '@/@core/components/detail-page';
import { HeartHandshake } from '@/@core/components/icon/lucide';
import type { StudentGoodnessRecord } from '@/types/apps/studentTypes';
import TimelineGoodness from '../TimelineGoodness';
import type { TimelineUser } from '../types';

interface StudentGoodnessSectionProps {
  records: StudentGoodnessRecord[];
  isLoading: boolean;
  isError: boolean;
  user: TimelineUser | null;
  onDeleted: (id: string) => void;
}

/** ส่วนบันทึกความดีของนักเรียน แสดงสถานะโหลด โหลดไม่สำเร็จ ยังไม่มีข้อมูล หรือรายการ Timeline */
const StudentGoodnessSection = ({ records, isLoading, isError, user, onDeleted }: StudentGoodnessSectionProps) => {
  let body = <TimelineGoodness info={records} user={user} onDeleted={onDeleted} embedded />;
  if (isLoading) {
    body = (
      <Box role='status' aria-busy='true' sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} variant='text' height={28} />
        ))}
      </Box>
    );
  } else if (isError) {
    body = (
      <Typography variant='body2' sx={{ py: 4, textAlign: 'center', color: 'error.text' }}>
        โหลดบันทึกความดีไม่สำเร็จ
      </Typography>
    );
  } else if (records.length === 0) {
    body = (
      <Typography variant='body2' color='text.secondary' sx={{ py: 4, textAlign: 'center' }}>
        ยังไม่มีบันทึกความดี
      </Typography>
    );
  }

  return (
    <DetailSection
      id='student-goodness-section'
      icon={<HeartHandshake />}
      title='บันทึกความดี'
      description='ประวัติความดีที่ครูบันทึกให้นักเรียน'
    >
      {body}
    </DetailSection>
  );
};

export default StudentGoodnessSection;
