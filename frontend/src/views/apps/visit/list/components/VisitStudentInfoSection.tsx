import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import VisitInfoRow from '@/views/apps/visit/list/components/VisitInfoRow';
import VisitSectionTitle from '@/views/apps/visit/list/components/VisitSectionTitle';

export interface StudentInfoRow {
  label: string;
  value?: string | null;
}

interface VisitStudentInfoSectionProps {
  rows: StudentInfoRow[];
  isLoading: boolean;
  isNarrow: boolean;
}

const VisitStudentInfoSection = ({ rows, isLoading, isNarrow }: VisitStudentInfoSectionProps) => (
  <Box
    id='visit-detail-student-info-section'
    sx={{
      height: '100%',
      p: { xs: 2, sm: 2.5 },
      borderRadius: 'var(--shape-surface, 8px)',
      bgcolor: 'background.paper',
    }}
  >
    <VisitSectionTitle>ข้อมูลนักเรียน</VisitSectionTitle>
    {isLoading ? (
      <Skeleton variant='rounded' height={isNarrow ? 220 : 130} />
    ) : isNarrow ? (
      rows.map(({ label, value }) => <VisitInfoRow key={label} label={label} value={value} />)
    ) : (
      <Grid container spacing={{ xs: 1, sm: 1.5 }}>
        {rows.map(({ label, value }) => (
          <Grid key={label} size={{ xs: 12, sm: 6 }}>
            <VisitInfoRow label={label} value={value} />
          </Grid>
        ))}
      </Grid>
    )}
  </Box>
);

export default VisitStudentInfoSection;
