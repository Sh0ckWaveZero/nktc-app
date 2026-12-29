import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Stack, Typography } from '@mui/material';
import dynamic from 'next/dynamic';
import { Skeleton } from '@mui/material';

import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import LabelledBars from '@/@core/components/dashboard/LabelledBars';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import { AccountGroup, ChartLine, ChevronDown, Lightbulb } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS } from '@/@core/theme/tokens';
import type { AttendanceSummary } from '@/types/apps/attendance-summary';
import { ATTENDANCE_STATUSES, getAttendanceInsights } from '@/utils/attendance-summary';

import AttendanceClassroomTable from './attendance-classroom-table';
import AttendanceDepartmentComparison from './attendance-department-comparison';

const CHART_HEIGHT = 300;
const GRID_SX = {
  display: 'grid',
  gap: { xs: 4, md: 6 },
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
} as const;
const METHOD = [
  'นับหนึ่งคนต่อหนึ่งวันเป็นหนึ่งครั้ง นักเรียนที่มาตรงเวลา 5 วันจึงนับเป็น 5 ครั้ง แต่เป็นนักเรียน 1 คน',
  'อัตรามาตรงเวลา = มา ÷ (มา + สาย + ขาด) × 100 ลาและฝึกงานแสดงแยกและไม่รวมในตัวหาร',
  'วันที่ยังไม่บันทึกและวันในอนาคตไม่นับเป็นขาดเรียน',
  'แผนกและห้องเรียนอ้างอิงห้องที่บันทึกไว้ตอนเช็คชื่อ',
];

const AttendanceWeeklyChart = dynamic(() => import('./attendance-weekly-chart'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={CHART_HEIGHT} />,
});

const StatusWidget = ({ totals }: { totals: AttendanceSummary['totals'] }) => (
  <DashboardWidget id='attendance-summary-status'>
    <WidgetHeader id='attendance-summary-status-title' icon={<AccountGroup />} title='สถานะการเช็คชื่อ' />
    <LabelledBars
      max={totals.total}
      rows={ATTENDANCE_STATUSES.map(({ key, label, color }) => ({
        id: key,
        label,
        color,
        value: totals[key],
        displayValue: `${totals[key].toLocaleString('th-TH')} (${((totals[key] / totals.total) * 100).toFixed(1)}%)`,
      }))}
    />
  </DashboardWidget>
);

const InsightsWidget = ({ data }: { data: AttendanceSummary }) => (
  <DashboardWidget id='attendance-summary-insights'>
    <WidgetHeader id='attendance-summary-insights-title' icon={<Lightbulb />} title='ข้อสังเกต' />
    <Stack component='ul' sx={{ listStyle: 'none', m: 0, p: 0, gap: 4 }}>
      {getAttendanceInsights(data).map((insight) => (
        <li key={insight.title}>
          <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: FONT_WEIGHTS.medium }}>
            {insight.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
            {insight.body}
          </Typography>
        </li>
      ))}
    </Stack>
  </DashboardWidget>
);

const QualityAlerts = ({ quality }: { quality: AttendanceSummary['quality'] }) => (
  <>
    {quality.duplicateEntries > 0 && (
      <Alert severity='info'>
        มีรายการเช็คชื่อซ้ำ {quality.duplicateEntries.toLocaleString('th-TH')} ครั้ง ระบบนับเฉพาะบันทึกที่แก้ไขล่าสุด
      </Alert>
    )}
    {quality.conflictingStudentDays > 0 && (
      <Alert severity='warning'>
        มี {quality.conflictingStudentDays.toLocaleString('th-TH')} รายการที่นักเรียนคนเดียวมีหลายสถานะในวันเดียวกัน
        จึงไม่รวมในยอดสรุป กรุณาตรวจสอบบันทึกเช็คชื่อ
      </Alert>
    )}
  </>
);

const AttendanceSummaryDashboard = ({ data }: { data: AttendanceSummary }) => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <QualityAlerts quality={data.quality} />
    {data.totals.total > 0 ? (
      <>
        <Box sx={GRID_SX}>
          <DashboardWidget id='attendance-summary-weekly'>
            <WidgetHeader id='attendance-summary-weekly-title' icon={<ChartLine />} title='อัตรามาตรงเวลารายสัปดาห์' />
            <AttendanceWeeklyChart weeks={data.weekly} height={CHART_HEIGHT} />
          </DashboardWidget>
          <StatusWidget totals={data.totals} />
          <AttendanceDepartmentComparison departments={data.departments} />
          <InsightsWidget data={data} />
        </Box>
        <AttendanceClassroomTable classrooms={data.classrooms} />
      </>
    ) : (
      <Alert severity='info'>
        {data.period.hasStarted ? 'ยังไม่มีข้อมูลเช็คชื่อในภาคเรียนนี้' : 'ภาคเรียนนี้ยังไม่เริ่ม ระบบจะแสดงสถิติเมื่อมีการเช็คชื่อหลังวันเปิดเทอม'}
      </Alert>
    )}
    <Accordion id='attendance-summary-method'>
      <AccordionSummary
        id='attendance-summary-method-toggle'
        aria-controls='attendance-summary-method-content'
        expandIcon={<ChevronDown />}
      >
        <Typography sx={{ fontWeight: FONT_WEIGHTS.medium }}>ตัวเลขนี้คิดอย่างไร</Typography>
      </AccordionSummary>
      <AccordionDetails id='attendance-summary-method-content'>
        <Stack component='ul' sx={{ m: 0, pl: 5, gap: 1 }}>
          {METHOD.map((line) => (
            <Typography key={line} component='li' variant='body2'>
              {line}
            </Typography>
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  </Stack>
);

export default AttendanceSummaryDashboard;
