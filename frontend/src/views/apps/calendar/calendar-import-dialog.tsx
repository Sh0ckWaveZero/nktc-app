'use client';

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  LinearProgress,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import { parseISO } from 'date-fns';
import { useRef, type ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import StatusBadge, { type StatusTone } from '@/@core/components/dashboard/StatusBadge';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ignoreBackdropClose } from '@/@core/components/dialogs/preventDismissClose';
import { FileImportOutline, UploadOutline } from '@/@core/components/icon/lucide';
import { formatThaiDate } from '@/@core/components/mui/date-picker-thai/utils';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import { useImportCalendarEvents, usePreviewCalendarImport } from '@/hooks/queries/useAcademicCalendar';
import type { CalendarImportRow } from '@/types/apps/academic-calendar';
import { CALENDAR_EVENT_CATEGORIES } from '@/utils/academic-calendar';

import { getCalendarErrorMessage } from './calendar-errors';
import { downloadCalendarTemplate } from './calendar-import-template';

interface CalendarImportDialogProps {
  onClose: () => void;
  /** เรียกหลังนำเข้าสำเร็จ พร้อมวันที่ของกิจกรรมแรก */
  onImported: (firstDate: Date) => void;
}

const MAX_FILE_BYTES = 1024 * 1024;
const STATUS: Record<CalendarImportRow['status'], { label: string; tone: StatusTone }> = {
  ready: { label: 'พร้อมนำเข้า', tone: 'success' },
  duplicate: { label: 'ซ้ำ ข้าม', tone: 'neutral' },
  error: { label: 'ต้องแก้ไข', tone: 'error' },
};

/** ตรวจเบื้องต้นให้รู้ผลทันที การตรวจจริงอยู่ที่ระบบหลังบ้าน */
const getFileProblem = (file: File): string | null => {
  if (!/\.(xlsx|csv)$/i.test(file.name)) return 'รองรับเฉพาะไฟล์ .xlsx และ .csv';
  if (file.size > MAX_FILE_BYTES) return 'ไฟล์ต้องมีขนาดไม่เกิน 1 MB';
  return null;
};

const describeRow = ({ event, errors }: CalendarImportRow): string => {
  if (!event) return errors.join(', ');
  const start = formatThaiDate(parseISO(event.startDate));
  const dates = event.endDate === event.startDate ? start : `${start} ถึง ${formatThaiDate(parseISO(event.endDate))}`;
  const times = [event.startTime, event.endTime].filter(Boolean).join(' ถึง ');
  return [CALENDAR_EVENT_CATEGORIES[event.category].label, dates, times].filter(Boolean).join(' ');
};

const ImportGuide = () => (
  <Stack sx={{ gap: 2 }}>
    <Typography variant='body2'>
      ใช้คอลัมน์ ชื่อกิจกรรม, ประเภท (วันหยุด กิจกรรม สอบ ประชุม), วันเริ่มต้น, วันสิ้นสุด, เวลาเริ่ม, เวลาสิ้นสุด, สถานที่, ผู้เข้าร่วม และรายละเอียด
      วันที่ใส่แบบ วัน/เดือน/ปี เช่น 11/06/2569 เวลาใส่แบบ 08:30 หรือเว้นว่างถ้าเป็นทั้งวัน
    </Typography>
    <Typography variant='body2' color='text.secondary'>
      ไฟล์ .xlsx หรือ .csv ไม่เกิน 1 MB และ 500 แถว ไม่รับไฟล์ที่มีมาโคร สูตร หรือรหัสผ่าน
    </Typography>
    <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 4 }}>
      {(['xlsx', 'csv'] as const).map((type) => (
        <Link
          key={type}
          id={`download-calendar-template-${type}`}
          component='button'
          type='button'
          variant='body2'
          onClick={() => void downloadCalendarTemplate(type)}
        >
          ดาวน์โหลดแบบฟอร์ม .{type}
        </Link>
      ))}
    </Stack>
  </Stack>
);

const ImportRows = ({ rows }: { rows: CalendarImportRow[] }) => (
  <Box
    component='ul'
    id='calendar-import-rows'
    aria-label='ผลการตรวจไฟล์'
    sx={{
      listStyle: 'none',
      m: 0,
      p: 0,
      maxHeight: 320,
      overflowY: 'auto',
      border: 1,
      borderColor: 'divider',
      borderRadius: 'var(--shape-surface, 8px)',
      '& > li + li': { borderTop: 1, borderColor: 'divider' },
    }}
  >
    {rows.map((row) => (
      <Stack key={row.row} component='li' direction='row' sx={{ alignItems: 'flex-start', gap: 3, px: 3, py: 2 }}>
        <Typography variant='caption' color='text.secondary' sx={{ minWidth: 44, pt: 0.5 }}>
          แถว {row.row}
        </Typography>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='body2' sx={{ fontWeight: FONT_WEIGHTS.medium, overflowWrap: 'anywhere' }}>
            {row.title || 'ไม่มีชื่อ'}
          </Typography>
          <Typography variant='caption' component='p' color={row.status === 'error' ? 'error' : 'text.secondary'}>
            {describeRow(row)}
          </Typography>
        </Box>
        <StatusBadge tone={STATUS[row.status].tone} label={STATUS[row.status].label} compact />
      </Stack>
    ))}
  </Box>
);

const CalendarImportDialog = ({ onClose, onImported }: CalendarImportDialogProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const preview = usePreviewCalendarImport();
  const importing = useImportCalendarEvents();

  const file = preview.variables;
  const rows = preview.data;
  const ready = rows?.filter(({ status }) => status === 'ready') ?? [];
  const isBusy = preview.isPending || importing.isPending;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;
    const problem = getFileProblem(selected);
    if (problem) toast.error(problem);
    else preview.mutate(selected);
  };

  const handleImport = async () => {
    if (!file) return;
    try {
      const { imported } = await importing.mutateAsync(file);
      const firstDate = ready.flatMap(({ event }) => event?.startDate ?? []).sort()[0];
      onClose();
      if (firstDate) onImported(parseISO(firstDate));
      toast.success(`นำเข้า ${imported} กิจกรรมแล้ว`);
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'ไม่สามารถนำเข้ากิจกรรมได้'));
    }
  };

  return (
    <Dialog id='calendar-import-dialog' open fullWidth maxWidth='sm' onClose={isBusy ? undefined : ignoreBackdropClose(onClose)}>
      <AppDialogTitle
        title='นำเข้ากิจกรรมจากไฟล์'
        onClose={onClose}
        closeId='close-calendar-import-dialog'
        isCloseDisabled={isBusy}
      />
      <DialogContent>
        <Stack sx={{ gap: 4 }}>
          <ImportGuide />
          <input
            id='calendar-import-file'
            ref={inputRef}
            hidden
            type='file'
            accept='.xlsx,.csv'
            aria-label='ไฟล์กิจกรรม'
            onChange={handleFileChange}
          />
          <Button
            id='choose-calendar-import-file'
            variant='outlined'
            color='inherit'
            startIcon={<UploadOutline />}
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
          >
            {file ? 'เลือกไฟล์ใหม่' : 'เลือกไฟล์'}
          </Button>
          {file && (
            <Typography variant='body2' color='text.secondary' sx={{ overflowWrap: 'anywhere' }}>
              ไฟล์: {file.name}
            </Typography>
          )}
          {preview.isPending && <LinearProgress aria-label='กำลังตรวจไฟล์' />}
          {preview.isError && (
            <Alert severity='error'>{getCalendarErrorMessage(preview.error, 'ไม่สามารถตรวจไฟล์ได้')}</Alert>
          )}
          {rows && (
            <>
              <Alert severity={ready.length === rows.length ? 'success' : 'warning'}>
                พร้อมนำเข้า {ready.length} จาก {rows.length} แถว
                {ready.length < rows.length && ' แถวที่ซ้ำหรือต้องแก้ไขจะถูกข้าม'}
              </Alert>
              <ImportRows rows={rows} />
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button id='cancel-calendar-import' variant='outlined' color='inherit' onClick={onClose} disabled={isBusy}>
          ยกเลิก
        </Button>
        <Button
          id='confirm-calendar-import'
          variant='contained'
          startIcon={<FileImportOutline />}
          disabled={isBusy || ready.length === 0}
          onClick={() => void handleImport()}
        >
          {ready.length > 0 ? `นำเข้า ${ready.length} กิจกรรม` : 'นำเข้า'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CalendarImportDialog;
