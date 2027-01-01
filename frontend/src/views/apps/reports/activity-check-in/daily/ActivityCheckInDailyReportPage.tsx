'use client';

import { queryKeys } from '@/libs/react-query/queryKeys';
import { useReportCheckInStore } from '@/store/apps/report-check-in';
import SidebarEditCheckInDrawer from '@/views/apps/reports/check-in/EditCheckInDrawer';

import DailyCheckInReportCard from '../../components/DailyCheckInReportCard';
import DeleteCheckInDialog from '../../components/DeleteCheckInDialog';
import type { DailyCheckInRecord } from '../../daily-report.types';
import { useDailyCheckInActions, type UpdateCheckIn } from '../../hooks/useDailyCheckInActions';
import { useDailyCheckInReport } from '../../hooks/useDailyCheckInReport';
import { useDailyReportAccess } from '../../hooks/useDailyReportAccess';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';

const ATTENDANCE_LABELS = { present: 'มาเรียน', absent: 'ขาดเรียน' };

const getFlagpoleStatusBuckets = (record: DailyCheckInRecord | null, status: string, studentId: string) => {
  const buckets = {
    present: record?.present ?? [],
    absent: record?.absent ?? [],
    late: record?.late ?? [],
    leave: record?.leave ?? [],
    internship: record?.internship ?? [],
  };

  if (!(status in buckets)) return buckets;

  const withoutStudent = (studentIds: string[]) => studentIds.filter((id) => id !== studentId);
  const cleared = {
    present: withoutStudent(buckets.present),
    absent: withoutStudent(buckets.absent),
    late: withoutStudent(buckets.late),
    leave: withoutStudent(buckets.leave),
    internship: withoutStudent(buckets.internship),
  };
  const nextStatus = status as keyof typeof cleared;

  return { ...cleared, [nextStatus]: [...cleared[nextStatus], studentId] };
};

const ActivityCheckInDailyReportPage = () => {
  const canRead = useDailyReportAccess('report-check-in-daily-page');
  const findDailyReport = useReportCheckInStore((state) => state.findDailyReport);
  const addCheckIn = useReportCheckInStore((state) => state.addReportCheckIn);
  const updateCheckIn = useReportCheckInStore((state) => state.updateReportCheckIn);
  const removeCheckIn = useReportCheckInStore((state) => state.removeReportCheckIn);

  const report = useDailyCheckInReport({
    getQueryKey: ({ startDate, ...params }) => queryKeys.checkIn.daily({ ...params, date: startDate }),
    findDailyReport,
  });
  const actions = useDailyCheckInActions({
    report,
    getStatusBuckets: getFlagpoleStatusBuckets,
    addCheckIn,
    updateCheckIn: updateCheckIn as unknown as UpdateCheckIn,
    removeCheckIn,
  });

  if (!canRead) return null;

  return (
    <>
      <DailyCheckInReportCard
        title='รายงานการเช็คชื่อหน้าเสาธง'
        report={report}
        attendanceLabels={ATTENDANCE_LABELS}
        editButtonIdPrefix='edit-flagpole-check-in-button'
        onEdit={actions.openEdit}
        onDelete={actions.openDeleteDialog}
      />
      {actions.editingRow && (
        <SidebarEditCheckInDrawer
          open
          isSaving={actions.isSaving}
          onSubmitted={actions.submitEdit}
          toggle={actions.closeEdit}
          data={actions.editingRow}
          selectedDate={report.selectedDate}
        />
      )}
      {actions.isDeleteDialogOpen && (
        <DeleteCheckInDialog
          title='ยืนยันการลบข้อมูลการเช็คชื่อหน้าเสาธง?'
          description={`คุณต้องการลบข้อมูลการเช็คชื่อหน้าเสาธง ของวันที่ ${formatThaiFullDate(report.selectedDate)} ใช่หรือไม่?`}
          idPrefix='delete-flagpole-check-in'
          onCancel={actions.closeDeleteDialog}
          onConfirm={actions.confirmDelete}
        />
      )}
    </>
  );
};

export default ActivityCheckInDailyReportPage;
