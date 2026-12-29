'use client';

import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { addDays, addMonths, format, parseISO, startOfDay, startOfMonth } from 'date-fns';
import { useEffect, useState } from 'react';

import SegmentedControl from '@/@core/components/dashboard/SegmentedControl';
import ConfirmDialog from '@/@core/components/dialogs/ConfirmDialog';
import { BUDDHIST_ERA_OFFSET } from '@/@core/utils/constants';
import { useAcademicCalendarSettings, useCalendarEvents } from '@/hooks/queries/useAcademicCalendar';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import {
  createEmptyCalendarSettings,
  eventOccursOnDate,
  getAcademicWeekNumber,
  getCalendarDays,
  getTermStart,
} from '@/utils/academic-calendar';

import AcademicCalendarHeader from './academic-calendar-header';
import AcademicMonthCalendar from './academic-month-calendar';
import AcademicWeeksTable from './academic-weeks-table';
import CalendarEventDialog from './calendar-event-dialog';
import { CalendarLegend, UpcomingEvents } from './calendar-sidebar';
import SelectedDayEvents from './selected-day-events';
import TermSettingsDialog from './term-settings-dialog';
import { useCalendarEditor, type CalendarEditor } from './use-calendar-editor';
import { useCalendarPermissions } from './use-calendar-permissions';

type CalendarView = 'month' | 'weeks';

const CONTENT_GRID_SX = {
  display: 'grid',
  alignItems: 'start',
  gap: { xs: 4, md: 6 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
} as const;
const COLUMN_SX = { gap: { xs: 4, md: 6 } } as const;

const toDateKey = (date: Date) => format(date, 'yyyy-MM-dd');

/** เปิดที่วันนี้เมื่ออยู่ในภาคเรียน ไม่เช่นนั้นเปิดที่วันเปิดเทอม */
const getDefaultDate = (settings: AcademicCalendarSettings | null, today: Date) =>
  settings && getAcademicWeekNumber(settings, today) === null ? getTermStart(settings) : today;

const useToday = () => {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setToday((current) => {
        const next = startOfDay(new Date());
        return next.getTime() === current.getTime() ? current : next;
      });
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return today;
};

const CalendarSkeleton = () => (
  <Stack aria-busy='true' aria-label='กำลังโหลดปฏิทิน' sx={COLUMN_SX}>
    <Skeleton variant='rounded' height={180} />
    <Box sx={CONTENT_GRID_SX}>
      <Skeleton variant='rounded' height={620} />
      <Skeleton variant='rounded' height={360} />
    </Box>
  </Stack>
);

const CalendarDialogs = ({
  editor,
  settings,
  today,
  selectedDate,
}: {
  editor: CalendarEditor;
  settings: AcademicCalendarSettings | null;
  today: Date;
  selectedDate: Date;
}) => {
  const { dialog, closeDialog } = editor;

  return (
    <>
      {dialog?.type === 'settings' && (
        <TermSettingsDialog
          initialSettings={settings ?? createEmptyCalendarSettings(today.getFullYear() + BUDDHIST_ERA_OFFSET)}
          isSaving={editor.isSavingSettings}
          onClose={closeDialog}
          onSave={editor.saveSettings}
        />
      )}
      {dialog?.type === 'event' && (
        <CalendarEventDialog
          event={dialog.event}
          initialDate={toDateKey(selectedDate)}
          isSaving={editor.isSavingEvent}
          onClose={closeDialog}
          onSave={editor.saveEvent}
        />
      )}
      <ConfirmDialog
        open={dialog?.type === 'delete'}
        options={{
          title: 'ลบกิจกรรมนี้?',
          message: dialog?.type === 'delete' ? `“${dialog.event.title}” จะถูกลบถาวรและกู้คืนไม่ได้` : '',
          confirmText: 'ลบกิจกรรม',
        }}
        onClose={closeDialog}
        onConfirm={editor.deleteEvent}
        isConfirming={editor.isDeletingEvent}
      />
    </>
  );
};

const AcademicCalendarPage = () => {
  const today = useToday();
  const [navigation, setNavigation] = useState<{ month: Date; selectedDate: Date } | null>(null);
  const [view, setView] = useState<CalendarView>('month');
  const permissions = useCalendarPermissions();

  const settingsQuery = useAcademicCalendarSettings();
  const settings = settingsQuery.data ?? null;
  const goTo = (date: Date) => {
    setNavigation({ month: date, selectedDate: date });
    setView('month');
  };
  const editor = useCalendarEditor(settings, goTo);

  const defaultDate = getDefaultDate(settings, today);
  const month = navigation?.month ?? defaultDate;
  const selectedDate = navigation?.selectedDate ?? defaultDate;
  const days = getCalendarDays(month);
  const monthEvents = useCalendarEvents({ from: toDateKey(days[0]), to: toDateKey(days[days.length - 1]) });
  const events = monthEvents.data ?? [];

  if (settingsQuery.isPending) return <CalendarSkeleton />;
  if (settingsQuery.isError) {
    return (
      <Alert
        severity='error'
        action={
          <Button
            id='retry-calendar-settings'
            color='inherit'
            size='small'
            onClick={() => void settingsQuery.refetch()}
          >
            ลองใหม่
          </Button>
        }
      >
        ไม่สามารถโหลดการตั้งค่าปฏิทินได้
      </Alert>
    );
  }

  return (
    <Stack id='academic-calendar-page' sx={COLUMN_SX}>
      <AcademicCalendarHeader
        settings={settings}
        today={today}
        onOpenSettings={permissions.canUpdate ? editor.openSettings : undefined}
        onAddEvent={permissions.canCreate ? () => editor.openEvent(null) : undefined}
      />
      {settings ? (
        <Stack direction='row' sx={{ flexWrap: 'wrap', justifyContent: 'space-between', gap: 2 }}>
          <SegmentedControl<CalendarView>
            value={view}
            onChange={setView}
            aria-label='มุมมองปฏิทิน'
            options={[
              { value: 'month', label: 'ปฏิทิน', id: 'academic-calendar-view-month' },
              { value: 'weeks', label: 'ตารางสัปดาห์', id: 'academic-calendar-view-weeks' },
            ]}
          />
          {permissions.canUpdate && (
            <SegmentedControl
              value={settings.selectedTerm === 1 ? '1' : '2'}
              onChange={(term) => void editor.selectTerm(term === '1' ? 1 : 2)}
              aria-label='ภาคเรียนที่แสดงในปฏิทิน'
              options={[
                { value: '1', label: 'เทอม 1', id: 'calendar-switch-term-1' },
                { value: '2', label: 'เทอม 2', id: 'calendar-switch-term-2' },
              ]}
            />
          )}
        </Stack>
      ) : (
        <Alert severity='info'>ยังไม่ได้ตั้งค่าภาคเรียน กรุณากำหนดวันเปิดเทอม 1 และเทอม 2 เพื่อแสดงสัปดาห์การเรียน</Alert>
      )}
      {settings && view === 'weeks' ? (
        <AcademicWeeksTable settings={settings} today={today} />
      ) : (
        <Box sx={CONTENT_GRID_SX}>
          <AcademicMonthCalendar
            month={month}
            selectedDate={selectedDate}
            today={today}
            settings={settings}
            events={events}
            onMonthChange={(offset) => goTo(startOfMonth(addMonths(month, offset)))}
            onToday={() => goTo(today)}
            onSelectDate={(date) => setNavigation({ month, selectedDate: date })}
          />
          <Stack sx={COLUMN_SX}>
            <SelectedDayEvents
              date={selectedDate}
              events={events.filter((event) => eventOccursOnDate(event, selectedDate))}
              isLoading={monthEvents.isPending}
              hasError={monthEvents.isError}
              onRetry={() => void monthEvents.refetch()}
              permissions={permissions}
              onEdit={editor.openEvent}
              onDelete={editor.openDelete}
            />
            <UpcomingEvents
              startsFrom={toDateKey(addDays(today, 1))}
              onSelectDate={(date) => goTo(parseISO(toDateKey(date)))}
            />
            <CalendarLegend />
          </Stack>
        </Box>
      )}
      <CalendarDialogs editor={editor} settings={settings} today={today} selectedDate={selectedDate} />
    </Stack>
  );
};

export default AcademicCalendarPage;
