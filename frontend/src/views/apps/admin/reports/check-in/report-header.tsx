import { ChevronLeft, ChevronRight, Download, Printer, RefreshCw } from 'lucide-react';
import { Box, Button, IconButton, Tooltip, Typography } from '@mui/material';

import FacetFilter from '@/@core/components/list-page/FacetFilter';
import Can from '@/layouts/components/acl/Can';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';
import { ADMIN_ACTIVITY_TYPES } from '../activity-check-in/report-utils';
import ActivityTermReset from './activity-term-reset';
import WeekPicker from './CustomPickersDay';
import { getPeriodNavigation, getRefreshLabel, PERIODS } from './report-period';
import type { AttendanceReportState } from './use-attendance-report';

const PICKER_PROPS = {
  daily: {
    id: 'admin-checkin-date-picker',
    label: 'วันที่รายงาน',
    format: 'dd/MM/yyyy',
    placeholder: 'วัน เดือน ปี (พ.ศ.)',
  },
  monthly: {
    id: 'admin-checkin-monthly-date-picker',
    label: 'เลือกเดือน',
    format: 'MMMM yyyy',
    placeholder: 'เดือน ปี (พ.ศ.)',
    views: ['month' as const, 'year' as const],
  },
};
const DOWNLOAD_BUTTON_ID = {
  daily: 'admin-checkin-download-button',
  weekly: 'admin-checkin-weekly-download-button',
  monthly: 'admin-checkin-monthly-download-button',
};

const PeriodPicker = ({ report }: { report: AttendanceReportState }) => {
  const { period, selectedDate, setSelectedDate } = report;
  const { dateUnit, currentLabel } = PERIODS[period];
  const { minDate, maxDate, previous, next, isCurrent } = getPeriodNavigation(period, selectedDate);
  return (
    <>
      {!isCurrent && (
        <Button size='small' sx={{ whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => setSelectedDate(new Date())}>
          {currentLabel}
        </Button>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: { xs: '100%', sm: 'auto' } }}>
        <Tooltip title={dateUnit + 'ก่อนหน้า'}>
          <span>
            <IconButton aria-label={dateUnit + 'ก่อนหน้า'} disabled={!previous} onClick={() => setSelectedDate(previous)}>
              <ChevronLeft size={20} />
            </IconButton>
          </span>
        </Tooltip>
        {period === 'weekly' ? (
          <Box sx={{ flex: { xs: '1 1 240px', sm: '0 0 auto' }, minWidth: 0, width: { sm: 260 } }}>
            <WeekPicker selectedDate={selectedDate} handleSelectedDate={setSelectedDate} />
          </Box>
        ) : (
          <ThaiDatePicker
            density='compact'
            value={selectedDate}
            onChange={setSelectedDate}
            minDate={minDate}
            maxDate={maxDate}
            sx={{ flex: { xs: '1 1 170px', sm: '0 0 auto' }, minWidth: 0, width: { sm: 200 } }}
            {...PICKER_PROPS[period]}
          />
        )}
        <Tooltip title={dateUnit + 'ถัดไป'}>
          <span>
            <IconButton aria-label={dateUnit + 'ถัดไป'} disabled={!next} onClick={() => setSelectedDate(next)}>
              <ChevronRight size={20} />
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    </>
  );
};

const getExportLabel = ({ loading, view, output }: AttendanceReportState): string => {
  if (output.excel.isRunning) return 'กำลังสร้างไฟล์ Excel';
  return view.hasFilters && !loading ? 'ดาวน์โหลด Excel (' + view.summaryRooms.length + ' ห้อง)' : 'ดาวน์โหลด Excel';
};

const ReportActions = ({ report }: { report: AttendanceReportState }) => {
  const { period, selectedDate, loading, updatedAt, value, view } = report;
  const { print, excel } = report.output;
  const canOutput = Boolean(selectedDate && !loading && view.summaryRooms.length);
  const refreshAction = getRefreshLabel(!loading && value.checkIn ? updatedAt : undefined);
  const exportAction = getExportLabel(report);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
      <Tooltip title={refreshAction}>
        <span>
          <IconButton aria-label={refreshAction} disabled={!selectedDate || loading} onClick={report.refresh}>
            <RefreshCw size={20} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title='พิมพ์หรือบันทึก PDF ขนาด A4'>
        <span>
          <IconButton
            aria-label='พิมพ์หรือบันทึก PDF ขนาด A4'
            disabled={!canOutput || print.isRunning}
            onClick={() => void print.run()}
          >
            <Printer size={20} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={exportAction}>
        <span>
          <IconButton
            color='success'
            aria-label={exportAction}
            id={DOWNLOAD_BUTTON_ID[period]}
            disabled={!canOutput || excel.isRunning}
            onClick={() => void excel.run()}
          >
            <Download size={20} />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
};

/** ชื่อรายงาน ช่วงเวลา และปุ่มคำสั่งในแถวเดียว */
const ReportHeader = ({ report }: { report: AttendanceReportState }) => {
  const { isActivity, activityType, period, periodLabel, selectedDate } = report;
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, mb: 5 }}
    >
      <Box>
        <Typography component='h1' variant='h5'>
          {isActivity ? 'รายงานการเข้าร่วมกิจกรรม' : 'รายงานการมาเรียน'}
          {PERIODS[period].title}
        </Typography>
        <Typography color='text.secondary' sx={{ mt: 1 }}>
          {periodLabel}
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 2,
          width: { xs: '100%', sm: 'auto' },
          maxWidth: '100%',
        }}
      >
        {isActivity && activityType && period === 'monthly' && selectedDate && (
          <Can permission={['activities.delete', 'activities.all', 'attendance.read', 'attendance.all']}>
            <ActivityTermReset activityType={activityType} selectedDate={selectedDate} />
          </Can>
        )}
        {isActivity && (
          <FacetFilter
            id='admin-report-activity-type'
            label='ประเภทกิจกรรม'
            required
            options={ADMIN_ACTIVITY_TYPES}
            value={activityType ? [activityType] : []}
            onChange={([type]) => report.setActivityType(type)}
          />
        )}
        <PeriodPicker report={report} />
        <ReportActions report={report} />
      </Box>
    </Box>
  );
};

export default ReportHeader;
