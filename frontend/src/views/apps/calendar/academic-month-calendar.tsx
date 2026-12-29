import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { isSameDay, isSameMonth } from 'date-fns';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import { ChevronLeft, ChevronRight } from '@/@core/components/icon/lucide';
import { BUDDHIST_ERA_OFFSET } from '@/@core/utils/constants';
import type { AcademicCalendarSettings, CalendarEvent } from '@/types/apps/academic-calendar';
import {
  eventOccursOnDate,
  getAcademicWeekNumber,
  getAcademicWeeks,
  getCalendarDays,
  VOCATIONAL_CERTIFICATE_WEEKS,
  VOCATIONAL_DIPLOMA_WEEKS,
  type AcademicWeek,
} from '@/utils/academic-calendar';
import { getThaiMonthName } from '@/utils/datetime';

import CalendarDayCell, { type DayMark } from './calendar-day-cell';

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

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const GRID_SX = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 1 } as const;

const getDayMark = (day: Date, weeks: AcademicWeek[]): DayMark | null => {
  if (weeks.length === 0) return null;
  if (isSameDay(day, weeks[0].start)) return 'success';
  if (isSameDay(day, weeks[VOCATIONAL_DIPLOMA_WEEKS - 1].end)) return 'info';
  if (isSameDay(day, weeks[VOCATIONAL_CERTIFICATE_WEEKS - 1].end)) return 'warning';
  return null;
};

const MonthNavigation = ({
  month,
  onMonthChange,
  onToday,
}: Pick<AcademicMonthCalendarProps, 'month' | 'onMonthChange' | 'onToday'>) => (
  <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
    <Typography component='h2' variant='h6' aria-live='polite'>
      {getThaiMonthName(month)} {month.getFullYear() + BUDDHIST_ERA_OFFSET}
    </Typography>
    <Stack direction='row' sx={{ alignItems: 'center', gap: 1 }}>
      <Button id='calendar-today-button' size='small' onClick={onToday}>
        วันนี้
      </Button>
      <Tooltip title='เดือนก่อนหน้า'>
        <IconButton id='calendar-previous-month' aria-label='เดือนก่อนหน้า' onClick={() => onMonthChange(-1)}>
          <ChevronLeft />
        </IconButton>
      </Tooltip>
      <Tooltip title='เดือนถัดไป'>
        <IconButton id='calendar-next-month' aria-label='เดือนถัดไป' onClick={() => onMonthChange(1)}>
          <ChevronRight />
        </IconButton>
      </Tooltip>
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

  return (
    <DashboardWidget id='academic-month-calendar'>
      <MonthNavigation month={month} onMonthChange={onMonthChange} onToday={onToday} />
      <Box sx={GRID_SX}>
        {WEEKDAYS.map((weekday) => (
          <Typography key={weekday} variant='caption' color='text.secondary' sx={{ textAlign: 'center' }}>
            {weekday}
          </Typography>
        ))}
        {getCalendarDays(month).map((day) =>
          isSameMonth(day, month) ? (
            <CalendarDayCell
              key={day.getTime()}
              day={day}
              week={settings ? getAcademicWeekNumber(settings, day) : null}
              startsWeek={weeks.some((week) => isSameDay(week.start, day))}
              mark={getDayMark(day, weeks)}
              events={events.filter((event) => eventOccursOnDate(event, day))}
              isSelected={isSameDay(day, selectedDate)}
              isToday={isSameDay(day, today)}
              onSelect={() => onSelectDate(day)}
            />
          ) : (
            <Box key={day.getTime()} aria-hidden='true' />
          ),
        )}
      </Box>
    </DashboardWidget>
  );
};

export default AcademicMonthCalendar;
