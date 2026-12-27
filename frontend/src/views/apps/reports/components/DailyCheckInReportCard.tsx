'use client';

import PageHeader from '@/@core/components/page-header';
import Stack from '@mui/material/Stack';
import Link from 'next/link';
import { Button, Card, CardContent, CardHeader, Grid, Typography } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { isEmpty } from '@/@core/utils/utils';
import TableHeaderDaily from '@/views/apps/reports/check-in/TableHeaderDaily';
import type { DailyReportRow } from '../daily-report.types';
import type { DailyCheckInReport } from '../hooks/useDailyCheckInReport';
import { formatThaiFullDate } from '../utils/format-thai-full-date';
import DailyCheckInDataGrid from './DailyCheckInDataGrid';
import ReportLoadError from './ReportLoadError';
import { ClipboardTextClock } from '@/@core/components/icon/lucide';

interface DailyCheckInReportCardProps {
  title: string;
  report: DailyCheckInReport;
  attendanceLabels: { present: string; absent: string };
  editButtonIdPrefix: string;
  activityFilter?: {
    activityType: string;
    activityTypes: { value: string; label: string }[];
    onActivityTypeChange: (event: SelectChangeEvent) => void;
  };
  onEdit: (row: DailyReportRow) => void;
  onDelete: () => void;
}

const DailyCheckInReportCard = ({
  title,
  report,
  attendanceLabels,
  editButtonIdPrefix,
  activityFilter,
  onEdit,
  onDelete,
}: DailyCheckInReportCardProps) => {
  const { classrooms, classroom, students, record, selectedDate, isLoading } = report;
  const note = record?.note?.trim();
  const hasStudents = !report.hasLoadError && students.length > 0;

  if (report.hasNoClassroom) {
    return (
      <Stack sx={{ gap: { xs: 4, md: 6 } }}>
        <PageHeader title={title} icon={<ClipboardTextClock />} />
        <Card>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <Typography>ไม่พบข้อมูลห้องเรียนที่รับผิดชอบ เลือกห้องเรียนก่อนจึงจะดูรายงานได้</Typography>
            <Button
              id='daily-report-choose-classroom-button'
              component={Link}
              href='/pages/account-settings'
              variant='contained'
            >
              เลือกห้องเรียน
            </Button>
          </CardContent>
        </Card>
      </Stack>
    );
  }

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageHeader
          title={title}
          icon={<ClipboardTextClock />}
          facts={[
            formatThaiFullDate(selectedDate),
            hasStudents && `ชั้น ${classroom?.name}`,
            hasStudents && `${students.length} คน`,
          ]}
        />
      </Grid>
      <Grid size={12}>
        <Card>
          <TableHeaderDaily
            value={classrooms}
            handleChange={(event: SelectChangeEvent) => report.selectClassroom(event.target.value)}
            defaultValue={classroom?.name}
            selectedDate={selectedDate}
            handleDateChange={report.selectDate}
            handleClickOpen={onDelete}
            isDisabled={isLoading || report.hasLoadError || isEmpty(record)}
            {...activityFilter}
          />
          {!report.hasLoadError && note && (
            <Typography variant='body2' sx={{ px: 5, pb: 4, whiteSpace: 'pre-wrap' }}>
              {`หมายเหตุ: ${note}`}
            </Typography>
          )}
          {report.hasLoadError ? (
            <ReportLoadError onRetry={report.retry} />
          ) : (
            <DailyCheckInDataGrid
              rows={students}
              loading={isLoading}
              attendanceLabels={attendanceLabels}
              editButtonIdPrefix={editButtonIdPrefix}
              paginationModel={report.paginationModel}
              onPaginationModelChange={report.setPaginationModel}
              onEdit={onEdit}
            />
          )}
        </Card>
      </Grid>
    </Grid>
  );
};

export default DailyCheckInReportCard;
