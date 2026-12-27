'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { DetailSection } from '@/@core/components/detail-page';
import { AlertOutline } from '@/@core/components/icon/lucide';
import type { StudentBadnessRecord } from '@/types/apps/studentTypes';
import TimelineBadness from '../TimelineBadness';
import type { TimelineUser } from '../types';

interface StudentBadnessSectionProps {
  records: StudentBadnessRecord[];
  isLoading: boolean;
  isError: boolean;
  user: TimelineUser | null;
  onDeleted: (id: string) => void;
}

/** ส่วนบันทึกความประพฤติของนักเรียน แสดงสถานะโหลด โหลดไม่สำเร็จ ยังไม่มีข้อมูล หรือรายการ Timeline */
const StudentBadnessSection = ({ records, isLoading, isError, user, onDeleted }: StudentBadnessSectionProps) => {
  let body = <TimelineBadness info={records} user={user} onDeleted={onDeleted} embedded />;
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
        โหลดบันทึกความประพฤติไม่สำเร็จ
      </Typography>
    );
  } else if (records.length === 0) {
    body = (
      <Typography variant='body2' color='text.secondary' sx={{ py: 4, textAlign: 'center' }}>
        ยังไม่มีบันทึกความประพฤติ
      </Typography>
    );
  }

  return (
    <DetailSection
      id='student-badness-section'
      icon={<AlertOutline />}
      title='บันทึกความประพฤติ'
      description='ประวัติความประพฤติที่ครูบันทึกให้นักเรียน'
    >
      {body}
    </DetailSection>
  );
};

export default StudentBadnessSection;
