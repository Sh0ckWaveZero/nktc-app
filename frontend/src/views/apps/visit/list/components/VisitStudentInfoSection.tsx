import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import VisitInfoRow from '@/views/apps/visit/list/components/VisitInfoRow';
import VisitSection from '@/views/apps/visit/list/components/VisitSection';

export interface StudentInfoRow {
  label: string;
  value?: ReactNode;
}

interface VisitStudentInfoSectionProps {
  rows: StudentInfoRow[];
  isLoading: boolean;
}

const VisitStudentInfoSection = ({ rows, isLoading }: VisitStudentInfoSectionProps) => (
  <VisitSection id='visit-detail-student-info-section' title='ข้อมูลนักเรียน'>
    {isLoading ? (
      <Skeleton variant='rounded' height={200} />
    ) : (
      <Box component='dl' sx={{ m: 0 }}>
        {rows.map(({ label, value }) => (
          <VisitInfoRow key={label} label={label} value={value} />
        ))}
      </Box>
    )}
  </VisitSection>
);

export default VisitStudentInfoSection;
