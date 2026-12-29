import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { format } from 'date-fns';

import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { CalendarEvent } from '@/types/apps/academic-calendar';
import { VOCATIONAL_DIPLOMA_WEEKS } from '@/utils/academic-calendar';

import { CategoryDot } from './event-category-label';

export type DayMark = 'success' | 'info' | 'warning';

interface CalendarDayCellProps {
  day: Date;
  week: number | null;
  /** วันแรกของสัปดาห์เรียน จึงแสดงเลขสัปดาห์ */
  startsWeek: boolean;
  /** วันเปิดเทอม วันสิ้นสุด ปวส. และวันสิ้นสุด ปวช. */
  mark: DayMark | null;
  events: CalendarEvent[];
  isSelected: boolean;
  isToday: boolean;
  onSelect: () => void;
}

const MAX_TITLES = 2;

const DayNumber = ({ day, isToday }: { day: Date; isToday: boolean }) => (
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 26,
      height: 26,
      borderRadius: '50%',
      fontVariantNumeric: 'tabular-nums',
      ...(isToday && { bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: FONT_WEIGHTS.medium }),
    }}
  >
    {format(day, 'd')}
  </Box>
);

const DayEvents = ({ events }: { events: CalendarEvent[] }) => (
  <Box component='span' sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 1, minWidth: 0 }}>
    {events.slice(0, MAX_TITLES).map((event) => (
      <Box key={event.id} component='span' sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <CategoryDot category={event.category} />
        <Typography component='span' variant='caption' noWrap sx={{ display: { xs: 'none', md: 'block' } }}>
          {event.title}
        </Typography>
      </Box>
    ))}
    {events.length > MAX_TITLES && (
      <Typography component='span' variant='caption' color='text.secondary' sx={{ lineHeight: 1 }}>
        +{events.length - MAX_TITLES}
      </Typography>
    )}
  </Box>
);

const CalendarDayCell = ({
  day,
  week,
  startsWeek,
  mark,
  events,
  isSelected,
  isToday,
  onSelect,
}: CalendarDayCellProps) => (
  <Box
    component='button'
    id={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
    type='button'
    aria-label={[formatThaiDate(day), week && `สัปดาห์ที่ ${week}`, events.length > 0 && `${events.length} กิจกรรม`]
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
      minHeight: { xs: 56, md: 92 },
      p: { xs: 1, md: 1.5 },
      font: 'inherit',
      textAlign: 'left',
      color: 'text.primary',
      cursor: 'pointer',
      border: 0,
      borderRadius: 'var(--shape-control, 6px)',
      backgroundColor: week
        ? alpha(theme.palette[week <= VOCATIONAL_DIPLOMA_WEEKS ? 'info' : 'warning'].main, 0.08)
        : 'transparent',
      boxShadow: isSelected
        ? `inset 0 0 0 2px ${theme.palette.primary.main}`
        : mark
          ? `inset 0 0 0 1px ${theme.palette[mark].main}`
          : 'none',
      '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.12) },
      '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
    })}
  >
    <Box
      component='span'
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <DayNumber day={day} isToday={isToday} />
      {startsWeek && (
        <Typography
          component='span'
          variant='caption'
          color='text.secondary'
          sx={{ display: { xs: 'none', md: 'inline' } }}
        >
          สัปดาห์ {week}
        </Typography>
      )}
    </Box>
    {events.length > 0 && <DayEvents events={events} />}
  </Box>
);

export default CalendarDayCell;
