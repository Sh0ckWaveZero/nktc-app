import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { alpha } from '@mui/material/styles';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export type StudentFilter = 'pending' | 'all';

interface StudentFilterToggleProps {
  /** Starts the id of the toggle. */
  idPrefix: string;
  value: StudentFilter;
  pendingCount: number;
  totalCount: number;
  onChange: (filter: StudentFilter) => void;
}

const StudentFilterToggle = ({ idPrefix, value, pendingCount, totalCount, onChange }: StudentFilterToggleProps) => (
  <ToggleButtonGroup
    id={`${idPrefix}-student-filter`}
    value={value}
    exclusive
    fullWidth
    size='small'
    onChange={(_, filter: StudentFilter | null) => {
      if (filter) onChange(filter);
    }}
    aria-label='กรองรายชื่อนักเรียน'
    sx={(theme) => ({
      '--checkin-filter-inset': SHAPE_TOKENS.inset,
      '--checkin-filter-outer-radius': SHAPE_TOKENS.surface,
      gap: 'var(--checkin-filter-inset)',
      p: 'var(--checkin-filter-inset)',
      borderRadius: 'var(--checkin-filter-outer-radius)',
      backgroundColor: 'action.hover',
      '& .MuiToggleButtonGroup-grouped': {
        minHeight: 44,
        border: '0 !important',
        borderRadius: 'max(0px, calc(var(--checkin-filter-outer-radius) - var(--checkin-filter-inset))) !important',
        color: 'text.secondary',
        fontWeight: 600,
        textTransform: 'none',
        transition: 'background-color 150ms cubic-bezier(0.65, 0, 0.35, 1)',
        '&.Mui-selected': {
          color: 'text.primary',
          backgroundColor: 'background.paper',
          boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.24 : 0.1)}`,
          '&:hover': {
            backgroundColor: 'background.paper',
          },
        },
      },
    })}
  >
    <ToggleButton id='checkin-filter-pending-btn' value='pending' aria-label='แสดงนักเรียนที่รอเช็คชื่อ'>
      รอเช็ค ({pendingCount})
    </ToggleButton>
    <ToggleButton id='checkin-filter-all-btn' value='all' aria-label='แสดงนักเรียนทั้งหมด'>
      ทั้งหมด ({totalCount})
    </ToggleButton>
  </ToggleButtonGroup>
);

export default StudentFilterToggle;
