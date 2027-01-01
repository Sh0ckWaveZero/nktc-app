import { Alert, Box, Button, ButtonBase, Checkbox, FormControlLabel, Skeleton, Stack, Typography } from '@mui/material';
import { parseISO } from 'date-fns';
import type { ReactNode } from 'react';

import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import { useCalendarEvents } from '@/hooks/queries/useAcademicCalendar';
import type { AcademicCalendarSettings, CalendarEvent, CalendarEventCategory } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES, getTermMilestones } from '@/utils/academic-calendar';

import EventCategoryLabel from './event-category-label';

interface UpcomingEventsProps {
  /** วันแรกที่นับเป็นกิจกรรมถัดไป รูปแบบ YYYY-MM-DD */
  startsFrom: string;
  hiddenCategories: ReadonlySet<CalendarEventCategory>;
  onSelectDate: (date: Date) => void;
}

interface CategoryFilterProps {
  /** กิจกรรมทั้งหมดของเดือนก่อนกรอง ใช้นับจำนวนต่อประเภท */
  events: CalendarEvent[];
  hiddenCategories: ReadonlySet<CalendarEventCategory>;
  onToggle: (category: CalendarEventCategory) => void;
}

const LIST_SX = { listStyle: 'none', m: 0, p: 0 } as const;
const CATEGORIES = Object.keys(CALENDAR_EVENT_CATEGORIES) as CalendarEventCategory[];

const PanelSection = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <Stack
    component='section'
    id={id}
    aria-labelledby={`${id}-title`}
    sx={{ gap: 2, pt: 4, borderTop: 1, borderColor: 'divider' }}
  >
    <Typography id={`${id}-title`} component='h2' variant='caption' color='text.secondary'>
      {title}
    </Typography>
    {children}
  </Stack>
);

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
        py: 1.5,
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
          {event.startTime && ` ${event.startTime}`}
        </Typography>
      </Stack>
    </ButtonBase>
  </Box>
);

export const UpcomingEvents = ({ startsFrom, hiddenCategories, onSelectDate }: UpcomingEventsProps) => {
  const { data = [], isPending, isError, refetch } = useCalendarEvents({ startsFrom, limit: 5 });
  const events = data.filter(({ category }) => !hiddenCategories.has(category));

  return (
    <PanelSection id='upcoming-events' title='กิจกรรมถัดไป'>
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
        <WidgetMessage tone='empty'>{data.length > 0 ? 'กิจกรรมถัดไปอยู่ในประเภทที่ซ่อนไว้' : 'ยังไม่มีกิจกรรมถัดไป'}</WidgetMessage>
      ) : (
        <Stack component='ul' sx={{ ...LIST_SX, mx: -2 }}>
          {events.map((event) => (
            <UpcomingEvent key={event.id} event={event} onSelect={() => onSelectDate(parseISO(event.startDate))} />
          ))}
        </Stack>
      )}
    </PanelSection>
  );
};

/** เลือกประเภทที่แสดง และเป็นคำอธิบายสีของแถบในปฏิทินไปพร้อมกัน */
export const CategoryFilter = ({ events, hiddenCategories, onToggle }: CategoryFilterProps) => (
  <PanelSection id='calendar-categories' title='ประเภทกิจกรรม'>
    <Stack component='ul' sx={LIST_SX}>
      {CATEGORIES.map((category) => (
        <Stack
          key={category}
          component='li'
          direction='row'
          sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
        >
          <FormControlLabel
            control={
              <Checkbox
                id={`calendar-category-${category}`}
                size='small'
                checked={!hiddenCategories.has(category)}
                onChange={() => onToggle(category)}
              />
            }
            label={<EventCategoryLabel category={category} />}
          />
          <Typography variant='caption' color='text.secondary' sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {events.filter((event) => event.category === category).length}
          </Typography>
        </Stack>
      ))}
    </Stack>
  </PanelSection>
);

export const TermDates = ({ settings }: { settings: AcademicCalendarSettings }) => (
  <PanelSection id='calendar-term-dates' title='วันสำคัญของภาคเรียน'>
    <Stack component='ul' sx={{ ...LIST_SX, gap: 1.5 }}>
      {getTermMilestones(settings).map(({ label, date }) => (
        <Stack key={label} component='li' direction='row' sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Typography variant='body2'>{label}</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'right' }}>
            {formatThaiDate(date)}
          </Typography>
        </Stack>
      ))}
    </Stack>
  </PanelSection>
);
