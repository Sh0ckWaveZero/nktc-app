import { Box, Button, ButtonGroup, Stack, Tooltip, Typography } from '@mui/material';
import { isSameDay, isSameMonth } from 'date-fns';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import { ChevronLeft, ChevronRight } from '@/@core/components/icon/lucide';
import { BUDDHIST_ERA_OFFSET } from '@/@core/utils/constants';
import type { AcademicCalendarSettings, CalendarEvent } from '@/types/apps/academic-calendar';
import { eventOccursOnDate, getAcademicWeeks, getCalendarDays, getTermMilestones } from '@/utils/academic-calendar';
import { getThaiMonthName } from '@/utils/datetime';

import CalendarDayCell from './calendar-day-cell';

interface AcademicMonthCalendarProps {
  month: Date;
  selectedDate: Date;
  today: Date;
  settings: AcademicCalendarSettings | null;
  events: CalendarEvent[];
  onMonthChange: (offset: number) => void;
  onToday: () => void;
  onSelectDate: (date: Date) => void;
}

const WEEKDAYS = [
  { short: 'อา.', full: 'อาทิตย์', isHoliday: true },
  { short: 'จ.', full: 'จันทร์', isHoliday: false },
  { short: 'อ.', full: 'อังคาร', isHoliday: false },
  { short: 'พ.', full: 'พุธ', isHoliday: false },
  { short: 'พฤ.', full: 'พฤหัสบดี', isHoliday: false },
  { short: 'ศ.', full: 'ศุกร์', isHoliday: false },
  { short: 'ส.', full: 'เสาร์', isHoliday: true },
];
const GRID_SX = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' } as const;

const MonthNavigation = ({
  month,
  onMonthChange,
  onToday,
}: Pick<AcademicMonthCalendarProps, 'month' | 'onMonthChange' | 'onToday'>) => (
  <Stack
    direction='row'
    sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, px: { xs: 3, md: 4 }, py: 2.5 }}
  >
    <Typography component='h2' variant='h6' aria-live='polite'>
      {getThaiMonthName(month)} {month.getFullYear() + BUDDHIST_ERA_OFFSET}
    </Typography>
    <Stack direction='row' sx={{ alignItems: 'center', gap: 2 }}>
      <Button id='calendar-today-button' variant='outlined' color='inherit' size='small' onClick={onToday}>
        วันนี้
      </Button>
      <ButtonGroup id='calendar-month-navigation' variant='outlined' color='inherit' size='small' aria-label='เลื่อนเดือน'>
        <Tooltip title='เดือนก่อนหน้า'>
          <Button id='calendar-previous-month' aria-label='เดือนก่อนหน้า' onClick={() => onMonthChange(-1)}>
            <ChevronLeft fontSize='small' />
          </Button>
        </Tooltip>
        <Tooltip title='เดือนถัดไป'>
          <Button id='calendar-next-month' aria-label='เดือนถัดไป' onClick={() => onMonthChange(1)}>
            <ChevronRight fontSize='small' />
          </Button>
        </Tooltip>
      </ButtonGroup>
    </Stack>
  </Stack>
);

const AcademicMonthCalendar = ({
  month,
  selectedDate,
  today,
  settings,
  events,
  onMonthChange,
  onToday,
  onSelectDate,
}: AcademicMonthCalendarProps) => {
  const weeks = settings ? getAcademicWeeks(settings) : [];
  const milestones = settings ? getTermMilestones(settings) : [];

  const getWeekLabel = (day: Date) => {
    const week = weeks.find(({ start }) => isSameDay(start, day));
    if (!week) return null;
    return week.includesDiploma ? `สัปดาห์ที่ ${week.number}` : `สัปดาห์ที่ ${week.number} (ปวช.)`;
  };

  return (
    <DashboardWidget id='academic-month-calendar' disablePadding sx={{ height: 'auto', overflow: 'hidden' }}>
      <MonthNavigation month={month} onMonthChange={onMonthChange} onToday={onToday} />
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: { xs: 320, sm: 'auto' } }}>
      <Box sx={{ ...GRID_SX, borderTop: 1, borderColor: 'divider' }}>
        {WEEKDAYS.map(({ short, full, isHoliday }) => (
          <Typography
            key={full}
            variant='caption'
            sx={{
              color: isHoliday ? 'error.text' : 'text.secondary',
              px: { xs: 1, md: 2 },
              py: 1.5,
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            <Box component='span' sx={{ display: { md: 'none' } }}>
              {short}
            </Box>
            <Box component='span' sx={{ display: { xs: 'none', md: 'inline' } }}>
              {full}
            </Box>
          </Typography>
        ))}
      </Box>
      <Box sx={GRID_SX}>
        {getCalendarDays(month).map((day) => (
          <CalendarDayCell
            key={day.getTime()}
            day={day}
            weekLabel={getWeekLabel(day)}
            milestones={milestones.filter(({ date }) => isSameDay(date, day))}
            events={events.filter((event) => eventOccursOnDate(event, day))}
            isOutsideMonth={!isSameMonth(day, month)}
            isSelected={isSameDay(day, selectedDate)}
            isToday={isSameDay(day, today)}
            onSelect={() => onSelectDate(day)}
          />
        ))}
      </Box>
        </Box>
      </Box>
    </DashboardWidget>
  );
};

export default AcademicMonthCalendar;
