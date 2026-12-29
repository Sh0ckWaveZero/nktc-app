import {
  Alert,
  Box,
  Button,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { isWeekend, parseISO } from 'date-fns';
import { useState, type ReactNode } from 'react';

import WidgetMessage from '@/@core/components/dashboard/WidgetMessage';
import {
  CalendarPlus,
  DeleteOutline,
  DotsHorizontal,
  MapPin,
  PencilOutline,
  UsersRound,
} from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { CalendarEvent } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES, formatMinutes, getEventMinutes } from '@/utils/academic-calendar';
import { formatFullDateThai } from '@/utils/datetime';

import type { CalendarPermissions } from './use-calendar-permissions';

interface EventActions {
  permissions: CalendarPermissions;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (event: CalendarEvent) => void;
}

interface SelectedDayEventsProps extends EventActions {
  date: Date;
  isToday: boolean;
  /** เลขสัปดาห์เรียนของวันที่เลือก หรือ null เมื่ออยู่นอกภาคเรียน */
  week: number | null;
  events: CalendarEvent[];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  onAdd: () => void;
}

const EventMenu = ({ event, permissions, onEdit, onDelete }: EventActions & { event: CalendarEvent }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const run = (action: (event: CalendarEvent) => void) => () => {
    setAnchor(null);
    action(event);
  };

  return (
    <>
      <IconButton
        id={`calendar-event-menu-button-${event.id}`}
        size='small'
        aria-label={`ตัวเลือกของ ${event.title}`}
        aria-haspopup='menu'
        aria-expanded={Boolean(anchor)}
        onClick={({ currentTarget }) => setAnchor(currentTarget)}
      >
        <DotsHorizontal fontSize='small' />
      </IconButton>
      <Menu
        id={`calendar-event-menu-${event.id}`}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {permissions.canUpdate && (
          <MenuItem id={`edit-calendar-event-${event.id}`} onClick={run(onEdit)}>
            <ListItemIcon>
              <PencilOutline fontSize='small' />
            </ListItemIcon>
            <ListItemText>แก้ไข</ListItemText>
          </MenuItem>
        )}
        {permissions.canDelete && (
          <MenuItem id={`delete-calendar-event-${event.id}`} onClick={run(onDelete)} sx={{ color: 'error.main' }}>
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteOutline fontSize='small' />
            </ListItemIcon>
            <ListItemText>ลบ</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  );
};

const EventTimes = ({ event }: { event: CalendarEvent }) => (
  <Box sx={{ width: 44, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
    <Typography variant='body2' color='textPrimary' sx={{ fontWeight: FONT_WEIGHTS.medium }}>
      {event.startTime || 'ทั้งวัน'}
    </Typography>
    {event.endTime && (
      <Typography variant='caption' component='p' color='text.secondary'>
        {event.endTime}
      </Typography>
    )}
  </Box>
);

const EventDetail = ({ icon, label, children }: { icon?: ReactNode; label?: string; children: ReactNode }) => (
  <Stack
    component='span'
    direction='row'
    sx={{ alignItems: 'flex-start', gap: 1, minWidth: 0, '& svg': { width: 14, height: 14, mt: 0.5, flexShrink: 0 } }}
  >
    {icon}
    <Typography component='span' variant='caption' color='text.secondary' sx={{ overflowWrap: 'anywhere' }}>
      {label && (
        <Box component='span' sx={visuallyHidden}>
          {label}{' '}
        </Box>
      )}
      {children}
    </Typography>
  </Stack>
);

const EventRow = ({ event, ...actions }: EventActions & { event: CalendarEvent }) => {
  const { label, color } = CALENDAR_EVENT_CATEGORIES[event.category];
  const canManage = !event.isPublicHoliday && (actions.permissions.canUpdate || actions.permissions.canDelete);
  const minutes = getEventMinutes(event);

  return (
    <Stack component='li' direction='row' sx={{ alignItems: 'stretch', gap: 2 }}>
      <EventTimes event={event} />
      <Box
        aria-hidden
        sx={{ width: 3, flexShrink: 0, borderRadius: 'var(--shape-control, 6px)', bgcolor: `${color}.main` }}
      />
      <Box sx={{ flex: 1, minWidth: 0, pl: 1 }}>
        <Typography
          variant='body2'
          color='textPrimary'
          sx={{ fontWeight: FONT_WEIGHTS.medium, overflowWrap: 'anywhere' }}
        >
          {event.title}
        </Typography>
        <Stack direction='row' sx={{ flexWrap: 'wrap', columnGap: 3, rowGap: 0.5, mt: 0.5, color: 'text.secondary' }}>
          <EventDetail>{event.isPublicHoliday ? 'วันหยุดราชการ' : label}</EventDetail>
          {minutes > 0 && <EventDetail>{formatMinutes(minutes)}</EventDetail>}
          {event.location && (
            <EventDetail icon={<MapPin />} label='สถานที่'>
              {event.location}
            </EventDetail>
          )}
          {event.participants && (
            <EventDetail icon={<UsersRound />} label='ผู้เข้าร่วม'>
              {event.participants}
            </EventDetail>
          )}
        </Stack>
        {event.endDate !== event.startDate && (
          <Typography variant='caption' component='p' color='text.secondary' sx={{ mt: 0.5 }}>
            {formatThaiDate(parseISO(event.startDate))} ถึง {formatThaiDate(parseISO(event.endDate))}
          </Typography>
        )}
        {event.description && (
          <Typography variant='caption' component='p' color='text.secondary' sx={{ mt: 0.5, whiteSpace: 'pre-line' }}>
            {event.description}
          </Typography>
        )}
      </Box>
      {canManage && (
        <Box sx={{ flexShrink: 0 }}>
          <EventMenu event={event} {...actions} />
        </Box>
      )}
    </Stack>
  );
};

const StatTile = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ minWidth: 0, px: 3, py: 2, borderRadius: 'var(--shape-control, 6px)', bgcolor: 'action.hover' }}>
    <Typography variant='caption' component='p' color='text.secondary'>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: FONT_WEIGHTS.semibold, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
  </Box>
);

const SelectedDayEvents = ({
  date,
  isToday,
  week,
  events,
  isLoading,
  hasError,
  onRetry,
  onAdd,
  ...actions
}: SelectedDayEventsProps) => (
  <Stack component='section' id='selected-day-events' aria-labelledby='selected-day-title' sx={{ gap: 4 }}>
    <Stack direction='row' sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='caption' component='p' color='text.secondary'>
          {isToday ? 'วันนี้' : 'วันที่เลือก'} {week ? `สัปดาห์ที่ ${week}` : 'นอกภาคเรียน'}
        </Typography>
        <Typography id='selected-day-title' component='h2' variant='subtitle1'>
          {formatFullDateThai(date)}
        </Typography>
        {isWeekend(date) && (
          <Typography variant='caption' component='p' sx={{ color: 'error.text' }}>
            วันหยุดประจำสัปดาห์
          </Typography>
        )}
      </Box>
      {actions.permissions.canCreate && (
        <Tooltip title='เพิ่มกิจกรรมในวันที่เลือก'>
          <IconButton
            id='add-event-on-selected-day'
            size='small'
            aria-label='เพิ่มกิจกรรมในวันที่เลือก'
            onClick={onAdd}
            sx={{ border: 1, borderColor: 'divider', borderRadius: 'var(--shape-control, 6px)' }}
          >
            <CalendarPlus fontSize='small' />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2 }}>
      <StatTile label='กิจกรรม' value={isLoading || hasError ? '-' : String(events.length)} />
      <StatTile
        label='เวลารวม'
        value={
          isLoading || hasError
            ? '-'
            : formatMinutes(events.reduce((sum, event) => sum + getEventMinutes(event), 0)) || '-'
        }
      />
    </Box>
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
      <WidgetMessage tone='empty'>ไม่มีกิจกรรมในวันที่เลือก</WidgetMessage>
    ) : (
      <Stack component='ul' sx={{ listStyle: 'none', m: 0, p: 0, gap: 4 }}>
        {events.map((event) => (
          <EventRow key={event.id} event={event} {...actions} />
        ))}
      </Stack>
    )}
  </Stack>
);

export default SelectedDayEvents;
