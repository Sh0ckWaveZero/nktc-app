import { Alert, Box, Button, IconButton, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { parseISO } from 'date-fns';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import { DeleteOutline, PencilOutline } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { CalendarEvent } from '@/types/apps/academic-calendar';
import { formatFullDateThai } from '@/utils/datetime';

import type { CalendarPermissions } from './use-calendar-permissions';
import EventCategoryLabel from './event-category-label';

interface EventActions {
  permissions: CalendarPermissions;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (event: CalendarEvent) => void;
}

interface SelectedDayEventsProps extends EventActions {
  date: Date;
  events: CalendarEvent[];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
}

const EventRow = ({ event, permissions, onEdit, onDelete }: EventActions & { event: CalendarEvent }) => (
  <Stack component='li' direction='row' sx={{ alignItems: 'flex-start', gap: 2, py: 3 }}>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography sx={{ fontWeight: FONT_WEIGHTS.medium, overflowWrap: 'anywhere' }}>{event.title}</Typography>
      <EventCategoryLabel category={event.category} />
      {event.endDate !== event.startDate && (
        <Typography variant='body2' color='text.secondary'>
          {formatThaiDate(parseISO(event.startDate))} ถึง {formatThaiDate(parseISO(event.endDate))}
        </Typography>
      )}
      {event.description && (
        <Typography variant='body2' color='text.secondary' sx={{ mt: 1, whiteSpace: 'pre-line' }}>
          {event.description}
        </Typography>
      )}
    </Box>
    {permissions.canUpdate && (
      <Tooltip title='แก้ไขกิจกรรม'>
        <IconButton
          id={`edit-calendar-event-${event.id}`}
          size='small'
          aria-label={`แก้ไข ${event.title}`}
          onClick={() => onEdit(event)}
        >
          <PencilOutline fontSize='small' />
        </IconButton>
      </Tooltip>
    )}
    {permissions.canDelete && (
      <Tooltip title='ลบกิจกรรม'>
        <IconButton
          id={`delete-calendar-event-${event.id}`}
          size='small'
          color='error'
          aria-label={`ลบ ${event.title}`}
          onClick={() => onDelete(event)}
        >
          <DeleteOutline fontSize='small' />
        </IconButton>
      </Tooltip>
    )}
  </Stack>
);

const SelectedDayEvents = ({ date, events, isLoading, hasError, onRetry, ...actions }: SelectedDayEventsProps) => (
  <DashboardWidget id='selected-day-events' sx={{ height: 'auto' }}>
    <WidgetHeader id='selected-day-title' title={formatFullDateThai(date)} />
    {isLoading ? (
      <Skeleton variant='rounded' height={60} />
    ) : hasError ? (
      <Alert
        severity='error'
        action={
          <Button id='retry-month-events' color='inherit' size='small' onClick={onRetry}>
            ลองใหม่
          </Button>
        }
      >
        โหลดกิจกรรมไม่สำเร็จ
      </Alert>
    ) : events.length === 0 ? (
      <WidgetMessage tone='empty'>ไม่มีกิจกรรมในวันนี้</WidgetMessage>
    ) : (
      <Stack
        component='ul'
        sx={{ listStyle: 'none', m: 0, p: 0, '& > li + li': { borderTop: 1, borderColor: 'divider' } }}
      >
        {events.map((event) => (
          <EventRow key={event.id} event={event} {...actions} />
        ))}
      </Stack>
    )}
  </DashboardWidget>
);

export default SelectedDayEvents;
