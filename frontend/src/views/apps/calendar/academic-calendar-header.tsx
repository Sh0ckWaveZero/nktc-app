import { Button } from '@mui/material';
import { parseISO } from 'date-fns';

import { CogOutline, FcCalendar, FileImportOutline } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import PageHeader from '@/@core/components/page-header';
import { ListAddButton } from '@/@core/components/toolbar';
import type { AcademicCalendarSettings } from '@/types/apps/academic-calendar';
import { getAcademicProgress, getTermName } from '@/utils/academic-calendar';

interface AcademicCalendarHeaderProps {
  settings: AcademicCalendarSettings | null;
  today: Date;
  /** ไม่ส่งแปลว่าตั้งค่าหรือเพิ่มกิจกรรมไม่ได้ เช่น กำลังดูปีเก่า */
  onOpenSettings?: () => void;
  onImport?: () => void;
  onAddEvent?: () => void;
}

const getOtherTermFact = (settings: AcademicCalendarSettings) =>
  settings.selectedTerm === 1
    ? `เทอม 2 เปิด ${formatThaiDate(parseISO(settings.term2Start))}`
    : `เทอม 1 เปิด ${formatThaiDate(parseISO(settings.term1Start))}`;

const AcademicCalendarHeader = ({
  settings,
  today,
  onOpenSettings,
  onImport,
  onAddEvent,
}: AcademicCalendarHeaderProps) => (
  <PageHeader
    id='academic-calendar-header'
    title='ปฏิทินการศึกษา'
    icon={<FcCalendar />}
    facts={
      settings
        ? [getTermName(settings), getOtherTermFact(settings), `ผ่านไปแล้ว ${getAcademicProgress(settings, today)}%`]
        : ['ยังไม่ได้ตั้งค่าภาคเรียน']
    }
    actions={
      (onOpenSettings || onImport || onAddEvent) && (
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
          {onImport && (
            <Button
              id='open-calendar-import'
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<FileImportOutline />}
              onClick={onImport}
            >
              นำเข้าจากไฟล์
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
