import { Button } from '@mui/material';
import { parseISO } from 'date-fns';

import {
  AccountSchool,
  CalendarRange,
  CogOutline,
  FcCalendar,
  FlagOutline,
  School,
} from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import PageHeader from '@/@core/components/page-header';
import { ListAddButton } from '@/@core/components/toolbar';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import {
  getAcademicProgress,
  getAcademicWeekNumber,
  getAcademicWeeks,
  getTermName,
  getTermStart,
  VOCATIONAL_CERTIFICATE_WEEKS,
  VOCATIONAL_DIPLOMA_WEEKS,
} from '@/utils/academic-calendar';

interface AcademicCalendarHeaderProps {
  settings: AcademicCalendarSettings | null;
  today: Date;
  /** ไม่ส่งแปลว่าตั้งค่าหรือเพิ่มกิจกรรมไม่ได้ เช่น กำลังดูปีเก่า */
  onOpenSettings?: () => void;
  onAddEvent?: () => void;
}

const NOT_SET = 'ยังไม่กำหนด';

const getStats = (settings: AcademicCalendarSettings | null, today: Date) => {
  const weeks = settings ? getAcademicWeeks(settings) : [];
  const currentWeek = settings ? getAcademicWeekNumber(settings, today) : null;

  return [
    {
      label: 'วันเปิดภาคเรียน',
      value: settings ? formatThaiDate(getTermStart(settings)) : NOT_SET,
      icon: <FlagOutline />,
      color: 'primary' as const,
    },
    {
      label: `ปวส. เรียนถึง (${VOCATIONAL_DIPLOMA_WEEKS} สัปดาห์)`,
      value: weeks.length ? formatThaiDate(weeks[VOCATIONAL_DIPLOMA_WEEKS - 1].end) : NOT_SET,
      icon: <School />,
      color: 'info' as const,
    },
    {
      label: `ปวช. เรียนถึง (${VOCATIONAL_CERTIFICATE_WEEKS} สัปดาห์)`,
      value: weeks.length ? formatThaiDate(weeks[VOCATIONAL_CERTIFICATE_WEEKS - 1].end) : NOT_SET,
      icon: <AccountSchool />,
      color: 'warning' as const,
    },
    {
      label: 'สัปดาห์ปัจจุบัน',
      value: currentWeek ? `สัปดาห์ที่ ${currentWeek}` : 'นอกภาคเรียน',
      icon: <CalendarRange />,
      color: 'success' as const,
    },
  ];
};

const getOtherTermFact = (settings: AcademicCalendarSettings) =>
  settings.selectedTerm === 1
    ? `เทอม 2 เปิด ${formatThaiDate(parseISO(settings.term2Start))}`
    : `เทอม 1 เปิด ${formatThaiDate(parseISO(settings.term1Start))}`;

const AcademicCalendarHeader = ({ settings, today, onOpenSettings, onAddEvent }: AcademicCalendarHeaderProps) => (
  <PageHeader
    id='academic-calendar-header'
    title='ปฏิทินการศึกษา'
    icon={<FcCalendar />}
    facts={
      settings
        ? [getTermName(settings), getOtherTermFact(settings), `ผ่านไปแล้ว ${getAcademicProgress(settings, today)}%`]
        : ['ยังไม่ได้ตั้งค่าภาคเรียน']
    }
    stats={getStats(settings, today)}
    actions={
      (onOpenSettings || onAddEvent) && (
        <>
          {onOpenSettings && (
            <Button
              id='open-term-settings'
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<CogOutline />}
              onClick={onOpenSettings}
            >
              กำหนดวันเปิดเทอม
            </Button>
          )}
          {onAddEvent && (
            <ListAddButton id='add-calendar-event' onClick={onAddEvent}>
              เพิ่มกิจกรรม
            </ListAddButton>
          )}
        </>
      )
    }
  />
);

export default AcademicCalendarHeader;
