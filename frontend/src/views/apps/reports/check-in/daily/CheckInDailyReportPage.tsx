'use client';

import { useState } from 'react';
import type { SelectChangeEvent } from '@mui/material';

import { queryKeys } from '@/libs/react-query/queryKeys';
import { useActivityCheckInStore } from '@/store/apps/activity-check-in';
import SidebarEditCheckInDrawer from '@/views/apps/reports/activity-check-in/EditCheckInDrawer';

import { ACTIVITY_TYPES } from '../../activity-types';
import DailyCheckInReportCard from '../../components/DailyCheckInReportCard';
import DeleteCheckInDialog from '../../components/DeleteCheckInDialog';
import type { DailyCheckInRecord } from '../../daily-report.types';
import { useDailyCheckInActions, type UpdateCheckIn } from '../../hooks/useDailyCheckInActions';
import { useDailyCheckInReport } from '../../hooks/useDailyCheckInReport';
import { useDailyReportAccess } from '../../hooks/useDailyReportAccess';
import { formatThaiFullDate } from '../../utils/format-thai-full-date';

const ATTENDANCE_LABELS = { present: 'เข้าร่วม', absent: 'ไม่เข้าร่วม' };

const addStudent = (studentIds: string[], studentId: string) =>
  studentIds.includes(studentId) ? studentIds : [...studentIds, studentId];

const getActivityStatusBuckets = (record: DailyCheckInRecord | null, status: string, studentId: string) => {
  const present = record?.present ?? [];
  const absent = record?.absent ?? [];

  if (status === 'present') {
    return { present: addStudent(present, studentId), absent: absent.filter((id) => id !== studentId) };
  }
  if (status === 'absent') {
    return { present: present.filter((id) => id !== studentId), absent: addStudent(absent, studentId) };
  }
  return { present, absent };
};

const CheckInDailyReportPage = () => {
  const canRead = useDailyReportAccess('daily-check-in-report-activity-page');
  const [activityType, setActivityType] = useState('CLUB');
  const findDailyReport = useActivityCheckInStore((state) => state.findDailyReport);
  const addCheckIn = useActivityCheckInStore((state) => state.addActivityCheckIn);
  const updateCheckIn = useActivityCheckInStore((state) => state.updateActivityCheckIn);
  const removeCheckIn = useActivityCheckInStore((state) => state.removeActivityCheckIn);

  const report = useDailyCheckInReport({
    getQueryKey: (params) => queryKeys.activityCheckIn.daily({ ...params, activityType }),
    findDailyReport: (params) => findDailyReport({ ...params, activityType }),
  });
  const actions = useDailyCheckInActions({
    report,
    getStatusBuckets: getActivityStatusBuckets,
    recordFields: { activityType },
    addCheckIn,
    updateCheckIn: updateCheckIn as unknown as UpdateCheckIn,
    removeCheckIn,
  });

  if (!canRead) return null;

  const activityLabel = ACTIVITY_TYPES.find((type) => type.value === activityType)?.label ?? '';

  return (
    <>
      <DailyCheckInReportCard
        title='รายงานการเช็คชื่อกิจกรรม'
        report={report}
        attendanceLabels={ATTENDANCE_LABELS}
        editButtonIdPrefix='edit-activity-check-in-button'
        activityFilter={{
          activityType,
          activityTypes: ACTIVITY_TYPES,
          onActivityTypeChange: (event: SelectChangeEvent) => {
            setActivityType(event.target.value);
            report.setPaginationModel(null);
          },
        }}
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
          title='ยืนยันการลบการเช็คชื่อกิจกรรม?'
          description={`คุณต้องการลบข้อมูลการเช็คชื่อกิจกรรม ${activityLabel} ของวันที่ ${formatThaiFullDate(report.selectedDate)} ใช่หรือไม่?`}
          idPrefix='delete-activity-check-in'
          onCancel={actions.closeDeleteDialog}
          onConfirm={actions.confirmDelete}
        />
      )}
    </>
  );
};

export default CheckInDailyReportPage;
