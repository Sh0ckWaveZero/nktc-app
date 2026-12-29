import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { OfficeBuilding } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { AttendanceSummary } from '@/types/apps/attendance-summary';
import { formatAttendanceRate } from '@/utils/attendance-summary';

type Department = AttendanceSummary['departments'][number];

const INITIAL_DEPARTMENTS = 6;

const DepartmentRow = ({ department }: { department: Department }) => (
  <Box component='li'>
    <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 3, mb: 1 }}>
      <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: FONT_WEIGHTS.medium }}>
        {department.name}
      </Typography>
      <Typography variant='body2' sx={{ color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
        {formatAttendanceRate(department.punctualityRate)}
      </Typography>
    </Stack>
    <LinearProgress
      variant='determinate'
      value={department.punctualityRate ?? 0}
      aria-label={`อัตรามาตรงเวลา ${department.name}`}
      sx={{ height: 6, borderRadius: SHAPE_TOKENS.full, '&&&': { backgroundColor: 'action.hover' } }}
    />
    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1 }}>
      สาย {department.late.toLocaleString('th-TH')} ครั้ง ขาด {department.absent.toLocaleString('th-TH')} ครั้ง จากนักเรียน{' '}
      {department.uniqueStudents.toLocaleString('th-TH')} คน
    </Typography>
  </Box>
);

const AttendanceDepartmentComparison = ({ departments }: { departments: Department[] }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const sorted = departments.toSorted(
    (left, right) =>
      (left.punctualityRate ?? Infinity) - (right.punctualityRate ?? Infinity) ||
      left.name.localeCompare(right.name, 'th'),
  );
  const visible = isExpanded ? sorted : sorted.slice(0, INITIAL_DEPARTMENTS);

  return (
    <DashboardWidget id='attendance-summary-departments'>
      <WidgetHeader
        id='attendance-summary-departments-title'
        icon={<OfficeBuilding />}
        title='มาตรงเวลาแยกตามแผนก จากน้อยไปมาก'
      />
      <Stack component='ul' sx={{ listStyle: 'none', m: 0, p: 0, gap: 4 }}>
        {visible.map((department) => (
          <DepartmentRow key={department.id} department={department} />
        ))}
      </Stack>
      {departments.length > INITIAL_DEPARTMENTS && (
        <Button
          id='attendance-summary-departments-toggle'
          size='small'
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          sx={{ alignSelf: 'flex-start' }}
        >
          {isExpanded ? 'แสดงน้อยลง' : `ดูทั้งหมด ${departments.length} แผนก`}
        </Button>
      )}
    </DashboardWidget>
  );
};

export default AttendanceDepartmentComparison;
