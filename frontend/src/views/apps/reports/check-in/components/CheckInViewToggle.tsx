import ViewAgendaOutlined from '@mui/icons-material/ViewAgendaOutlined';
import ViewColumnOutlined from '@mui/icons-material/ViewColumnOutlined';
import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

export type CheckInViewMode = 'table' | 'cards';

interface CheckInViewToggleProps {
  value: CheckInViewMode;
  onChange: (value: CheckInViewMode) => void;
}

const CheckInViewToggle = ({ value, onChange }: CheckInViewToggleProps) => (
  <ToggleButtonGroup
    value={value}
    exclusive
    fullWidth
    size='small'
    onChange={(_, nextValue: CheckInViewMode | null) => {
      if (nextValue) onChange(nextValue);
    }}
    aria-label='สลับรูปแบบการแสดงผลรายชื่อนักเรียน'
    sx={(theme) => ({
      '--checkin-view-inset': SHAPE_TOKENS.inset,
      '--checkin-view-outer-radius': SHAPE_TOKENS.surface,
      gap: 'var(--checkin-view-inset)',
      p: 'var(--checkin-view-inset)',
      mb: 2,
      borderRadius: 'var(--checkin-view-outer-radius)',
      backgroundColor: 'action.hover',
      '& .MuiToggleButtonGroup-grouped': {
        minHeight: 40,
        border: '0 !important',
        borderRadius: 'max(0px, calc(var(--checkin-view-outer-radius) - var(--checkin-view-inset))) !important',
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
    <ToggleButton id='checkin-view-table-btn' value='table' aria-label='แสดงแบบตาราง'>
      <ViewColumnOutlined fontSize='small' />
      <Typography component='span' variant='body2' sx={{ fontWeight: 600, ml: 0.5 }}>
        ตาราง
      </Typography>
    </ToggleButton>
    <ToggleButton id='checkin-view-cards-btn' value='cards' aria-label='แสดงแบบการ์ด'>
      <ViewAgendaOutlined fontSize='small' />
      <Typography component='span' variant='body2' sx={{ fontWeight: 600, ml: 0.5 }}>
        การ์ด
      </Typography>
    </ToggleButton>
  </ToggleButtonGroup>
);

export default CheckInViewToggle;
