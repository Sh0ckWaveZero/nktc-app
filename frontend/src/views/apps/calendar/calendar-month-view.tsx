import { Box } from '@mui/material';
import { addDays, addMonths, endOfMonth, isSameDay, startOfMonth } from 'date-fns';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import { useCalendarEvents } from '@/hooks/queries/useAcademicCalendar';
import type { AcademicCalendarSettings, CalendarEventCategory } from '@/types/apps/academic-calendar';
import { eventOccursOnDate, getAcademicWeekNumber, getCalendarDays } from '@/utils/academic-calendar';

import AcademicMonthCalendar from './academic-month-calendar';
import { CONTENT_GRID_SX, toDateKey } from './calendar-layout';
import { CategoryFilter, TermDates, UpcomingEvents } from './calendar-sidebar';
import SelectedDayEvents from './selected-day-events';
import type { CalendarEditor } from './use-calendar-editor';
import type { CalendarPermissions } from './use-calendar-permissions';

interface CalendarMonthViewProps {
  month: Date;
  selectedDate: Date;
  today: Date;
  settings: AcademicCalendarSettings | null;
  permissions: CalendarPermissions;
  editor: CalendarEditor;
  hiddenCategories: ReadonlySet<CalendarEventCategory>;
  onToggleCategory: (category: CalendarEventCategory) => void;
  onGoTo: (date: Date) => void;
  onSelectDate: (date: Date) => void;
}

/** ปฏิทินรายเดือนคู่กับแผงรายละเอียดของวันที่เลือก */
const CalendarMonthView = ({
  month,
  selectedDate,
  today,
  settings,
  permissions,
  editor,
  hiddenCategories,
  onToggleCategory,
  onGoTo,
  onSelectDate,
}: CalendarMonthViewProps) => {
  const days = getCalendarDays(month);
  const query = useCalendarEvents({ from: toDateKey(days[0]), to: toDateKey(days[days.length - 1]) });
  const loadedEvents = query.data ?? [];
  const events = loadedEvents.filter(({ category }) => !hiddenCategories.has(category));
  const monthStart = toDateKey(startOfMonth(month));
  const monthEnd = toDateKey(endOfMonth(month));

  return (
    <Box sx={CONTENT_GRID_SX}>
      <AcademicMonthCalendar
        month={month}
        selectedDate={selectedDate}
        today={today}
        settings={settings}
        events={events}
        onMonthChange={(offset) => onGoTo(startOfMonth(addMonths(month, offset)))}
        onToday={() => onGoTo(today)}
        onSelectDate={onSelectDate}
      />
      <DashboardWidget id='calendar-side-panel' sx={{ height: 'auto' }}>
        <SelectedDayEvents
          date={selectedDate}
          isToday={isSameDay(selectedDate, today)}
          week={settings ? getAcademicWeekNumber(settings, selectedDate) : null}
          events={events.filter((event) => eventOccursOnDate(event, selectedDate))}
          isLoading={query.isPending}
          hasError={query.isError}
          onRetry={() => void query.refetch()}
          permissions={permissions}
          onAdd={() => editor.openEvent(null)}
          onEdit={editor.openEvent}
          onDelete={editor.openDelete}
        />
        <CategoryFilter
          events={loadedEvents.filter((event) => event.startDate <= monthEnd && event.endDate >= monthStart)}
          hiddenCategories={hiddenCategories}
          onToggle={onToggleCategory}
        />
        <UpcomingEvents
          startsFrom={toDateKey(addDays(today, 1))}
          hiddenCategories={hiddenCategories}
          onSelectDate={onGoTo}
        />
        {settings && <TermDates settings={settings} />}
      </DashboardWidget>
    </Box>
  );
};

export default CalendarMonthView;
