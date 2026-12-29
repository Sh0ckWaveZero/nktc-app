import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { format, isWeekend } from 'date-fns';

import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { CalendarEvent } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES } from '@/utils/academic-calendar';

export interface TermMilestone {
  label: string;
  date: Date;
}

interface CalendarDayCellProps {
  day: Date;
  /** เลขสัปดาห์เรียน ส่งเฉพาะวันแรกของสัปดาห์ */
  weekLabel: string | null;
  milestones: TermMilestone[];
  events: CalendarEvent[];
  isOutsideMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  onSelect: () => void;
}

type ChipColor = 'success' | (typeof CALENDAR_EVENT_CATEGORIES)[CalendarEvent['category']]['color'];

const MAX_CHIPS = 3;

const DayNumber = ({ day, isToday }: { day: Date; isToday: boolean }) => (
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 24,
      height: 24,
      borderRadius: '50%',
      fontSize: '0.8125rem',
      fontVariantNumeric: 'tabular-nums',
      ...(isWeekend(day) && { color: 'error.text' }),
      ...(isToday && { bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: FONT_WEIGHTS.medium }),
    }}
  >
    {format(day, 'd')}
  </Box>
);

/** แถบกิจกรรม: จอเล็กเหลือเพียงขีดสี เพราะช่องแคบเกินกว่าจะอ่านชื่อได้ */
const DayChip = ({ label, color, time }: { label: string; color: ChipColor; time?: string | null }) => (
  <Box
    component='span'
    sx={(theme) => {
      const tone = theme.palette[color].main;
      return {
        position: 'relative',
        display: 'block',
        minWidth: 0,
        height: { xs: 4, md: 'auto' },
        pl: { xs: 0, md: 3 },
        pr: { xs: 0, md: 1.5 },
        py: { xs: 0, md: 0.5 },
        borderRadius: 'var(--shape-control, 6px)',
        backgroundColor: { xs: tone, md: alpha(tone, 0.12) },
        // ขีดสีลอยอยู่ในแถบ ไม่ชิดขอบ จึงไม่โค้งตามมุม
        '&::before': {
          content: '""',
          display: { xs: 'none', md: 'block' },
          position: 'absolute',
          insetBlock: 2,
          insetInlineStart: 2,
          width: 3,
          borderRadius: 'var(--shape-control, 6px)',
          backgroundColor: tone,
        },
      };
    }}
  >
    <Typography
      component='span'
      variant='caption'
      noWrap
      sx={{ display: { xs: 'none', md: 'block' }, color: 'inherit', fontWeight: FONT_WEIGHTS.medium }}
    >
      {time && (
        <Box
          component='span'
          sx={{
            mr: 1.5,
            color: 'text.secondary',
            fontWeight: FONT_WEIGHTS.regular,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {time}
        </Box>
      )}
      {label}
    </Typography>
  </Box>
);

const CalendarDayCell = ({
  day,
  weekLabel,
  milestones,
  events,
  isOutsideMonth,
  isSelected,
  isToday,
  onSelect,
}: CalendarDayCellProps) => {
  const chips = [
    ...milestones.map(({ label }) => ({ id: label, label, color: 'success' as const, time: null })),
    ...events.map(({ id, title, category, startDate, startTime }) => ({
      id,
      // กิจกรรมหลายวันเริ่มตามเวลานี้เฉพาะวันแรก
      time: startDate === format(day, 'yyyy-MM-dd') ? startTime : null,
      label: title,
      color: CALENDAR_EVENT_CATEGORIES[category].color,
    })),
  ];
  const isWeeklyHoliday = isWeekend(day);
  const hiddenCount = chips.length - MAX_CHIPS;

  return (
    <Box
      component='button'
      id={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
      type='button'
      aria-label={[
        formatThaiDate(day),
        isWeeklyHoliday && 'วันหยุดประจำสัปดาห์',
        weekLabel,
        ...milestones.map(({ label }) => label),
        events.length > 0 && `${events.length} กิจกรรม`,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      onClick={onSelect}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minWidth: 0,
        minHeight: { xs: 64, md: 116 },
        p: { xs: 1, md: 1.5 },
        font: 'inherit',
        textAlign: 'left',
        color: isOutsideMonth ? 'text.secondary' : 'text.primary',
        cursor: 'pointer',
        border: 0,
        borderTop: `1px solid ${theme.palette.divider}`,
        borderRadius: 0,
        '&:not(:nth-of-type(7n + 1))': { borderLeft: `1px solid ${theme.palette.divider}` },
        backgroundColor: isToday
          ? alpha(theme.palette.primary.main, 0.08)
          : isOutsideMonth || isWeeklyHoliday
            ? alpha(theme.palette.text.primary, 0.03)
            : 'transparent',
        boxShadow: isSelected ? `inset 0 0 0 2px ${theme.palette.primary.main}` : 'none',
        '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.12) },
        '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
      })}
    >
      <Box component='span' sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <DayNumber day={day} isToday={isToday} />
        {weekLabel && (
          <Typography
            component='span'
            variant='caption'
            color='text.secondary'
            noWrap
            sx={{ display: { xs: 'none', md: 'block' } }}
          >
            {weekLabel}
          </Typography>
        )}
      </Box>
      {chips.slice(0, MAX_CHIPS).map((chip) => (
        <DayChip key={chip.id} label={chip.label} color={chip.color} time={chip.time} />
      ))}
      {hiddenCount > 0 && (
        <Typography component='span' variant='caption' color='text.secondary' sx={{ lineHeight: 1.2 }}>
          +{hiddenCount}
          <Box component='span' sx={{ display: { xs: 'none', md: 'inline' } }}>
            {' '}
            รายการ
          </Box>
        </Typography>
      )}
    </Box>
  );
};

export default CalendarDayCell;
