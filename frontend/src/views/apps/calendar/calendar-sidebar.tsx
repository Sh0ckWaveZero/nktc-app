import { Alert, Box, Button, ButtonBase, Skeleton, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { parseISO } from 'date-fns';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import { useCalendarEvents } from '@/hooks/queries/useAcademicCalendar';
import type { CalendarEvent, CalendarEventCategory } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES } from '@/utils/academic-calendar';

import EventCategoryLabel from './event-category-label';

interface UpcomingEventsProps {
  /** วันแรกที่นับเป็นกิจกรรมถัดไป รูปแบบ YYYY-MM-DD */
  startsFrom: string;
  onSelectDate: (date: Date) => void;
}

const LEGEND = [
  { color: 'success', label: 'วันเปิดภาคเรียน', outlined: true },
  { color: 'info', label: 'สัปดาห์ที่ 1 ถึง 15 ปวช. และ ปวส. เรียน', outlined: false },
  { color: 'info', label: 'วันสุดท้ายของ ปวส.', outlined: true },
  { color: 'warning', label: 'สัปดาห์ที่ 16 ถึง 18 เฉพาะ ปวช. เรียน', outlined: false },
  { color: 'warning', label: 'วันสุดท้ายของ ปวช.', outlined: true },
] as const;
const CATEGORIES = Object.keys(CALENDAR_EVENT_CATEGORIES) as CalendarEventCategory[];

const UpcomingEvent = ({ event, onSelect }: { event: CalendarEvent; onSelect: () => void }) => (
  <Box component='li'>
    <ButtonBase
      id={`upcoming-event-${event.id}`}
      onClick={onSelect}
      sx={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        px: 2,
        py: 2,
        borderRadius: 'var(--shape-control, 6px)',
        '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
      }}
    >
      <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: FONT_WEIGHTS.medium }}>
        {event.title}
      </Typography>
      <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <EventCategoryLabel category={event.category} />
        <Typography variant='caption' color='text.secondary'>
          {formatThaiDate(parseISO(event.startDate))}
        </Typography>
      </Stack>
    </ButtonBase>
  </Box>
);

export const UpcomingEvents = ({ startsFrom, onSelectDate }: UpcomingEventsProps) => {
  const { data: events = [], isPending, isError, refetch } = useCalendarEvents({ startsFrom, limit: 5 });

  return (
    <DashboardWidget id='upcoming-events' sx={{ height: 'auto' }}>
      <WidgetHeader id='upcoming-events-title' title='กิจกรรมถัดไป' />
      {isPending ? (
        <Skeleton variant='rounded' height={60} />
      ) : isError ? (
        <Alert
          severity='error'
          action={
            <Button id='retry-upcoming-events' color='inherit' size='small' onClick={() => void refetch()}>
              ลองใหม่
            </Button>
          }
        >
          โหลดกิจกรรมถัดไปไม่สำเร็จ
        </Alert>
      ) : events.length === 0 ? (
        <WidgetMessage tone='empty'>ยังไม่มีกิจกรรมถัดไป</WidgetMessage>
      ) : (
        <Stack component='ul' sx={{ listStyle: 'none', m: 0, p: 0, mx: -2 }}>
          {events.map((event) => (
            <UpcomingEvent key={event.id} event={event} onSelect={() => onSelectDate(parseISO(event.startDate))} />
          ))}
        </Stack>
      )}
    </DashboardWidget>
  );
};

export const CalendarLegend = () => (
  <DashboardWidget id='calendar-legend' sx={{ height: 'auto' }}>
    <WidgetHeader id='calendar-legend-title' title='ความหมายของสี' />
    <Stack component='ul' sx={{ listStyle: 'none', m: 0, p: 0, gap: 2 }}>
      {LEGEND.map((item) => (
        <Stack key={item.label} component='li' direction='row' sx={{ alignItems: 'center', gap: 2 }}>
          <Box
            aria-hidden
            sx={(theme) => ({
              width: 16,
              height: 16,
              flexShrink: 0,
              borderRadius: 'var(--shape-control, 6px)',
              backgroundColor: item.outlined ? 'transparent' : alpha(theme.palette[item.color].main, 0.2),
              boxShadow: item.outlined ? `inset 0 0 0 2px ${theme.palette[item.color].main}` : 'none',
            })}
          />
          <Typography variant='body2'>{item.label}</Typography>
        </Stack>
      ))}
    </Stack>
    <Stack direction='row' sx={{ flexWrap: 'wrap', columnGap: 4, rowGap: 1 }}>
      {CATEGORIES.map((category) => (
        <EventCategoryLabel key={category} category={category} />
      ))}
    </Stack>
  </DashboardWidget>
);
