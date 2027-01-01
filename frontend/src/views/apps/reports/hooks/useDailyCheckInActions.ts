import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';

import { useAuth } from '@/hooks/useAuth';
import { toApiDate } from '@/utils/datetime';

import type { DailyCheckInRecord, DailyReportRow, EditableDailyReportRow } from '../daily-report.types';
import type { DailyCheckInReport } from './useDailyCheckInReport';

type StatusBuckets = Partial<Record<'present' | 'absent' | 'late' | 'leave' | 'internship', string[]>>;

/** The stores declare their update payload as a string although they send the record itself. */
export type UpdateCheckIn = (record: object) => Promise<unknown>;

interface EditedCheckIn {
  isCheckInStatus: string;
  data: EditableDailyReportRow;
}

interface UseDailyCheckInActionsOptions {
  report: DailyCheckInReport;
  /** Every status list of the record after the student moves to `status`. */
  getStatusBuckets: (record: DailyCheckInRecord | null, status: string, studentId: string) => StatusBuckets;
  /** Fields the record carries besides its status lists. */
  recordFields?: { activityType: string };
  addCheckIn: (data: object) => Promise<unknown>;
  updateCheckIn: UpdateCheckIn;
  removeCheckIn: (id: string) => Promise<unknown>;
}

export const useDailyCheckInActions = ({
  report,
  getStatusBuckets,
  recordFields,
  addCheckIn,
  updateCheckIn,
  removeCheckIn,
}: UseDailyCheckInActionsOptions) => {
  const auth = useAuth();
  const [editingRow, setEditingRow] = useState<EditableDailyReportRow | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const openEdit = (row: DailyReportRow) => {
    if (!report.classroom) return;
    setEditingRow({ ...row, classroomName: report.classroom, reportCheckInData: report.record });
  };

  const closeEdit = () => setEditingRow(null);

  const submitEdit = async (event: FormEvent, { isCheckInStatus, data }: EditedCheckIn) => {
    event.preventDefault();
    if (savingRef.current || isSaving) return;
    savingRef.current = true;
    const { reportCheckInData: record, classroomName } = data;
    const buckets = getStatusBuckets(record, isCheckInStatus, data.student?.id || data.id);
    const messages = { pending: 'กำลังบันทึก...', success: 'บันทึกสำเร็จ', error: 'บันทึกไม่สำเร็จ กรุณาลองใหม่' };

    setIsSaving(true);
    try {
      if (record) {
        const updated = { ...record, ...buckets, ...recordFields, updateBy: auth?.user?.id };
        await toast.promise(updateCheckIn(updated), messages);
      } else {
        const created = {
          teacherId: auth?.user?.teacher?.id,
          classroomId: classroomName.id,
          ...buckets,
          ...recordFields,
          checkInDate: toApiDate(report.selectedDate),
          status: '1',
        };
        await toast.promise(addCheckIn(created), messages);
      }
      await report.reload();
      closeEdit();
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    setIsDeleteDialogOpen(false);
    if (!report.record) return;

    try {
      await toast.promise(removeCheckIn(report.record.id), {
        pending: 'กำลังลบการเช็คชื่อ...',
        success: 'ลบการเช็คชื่อสำเร็จ',
        error: 'ลบไม่สำเร็จ กรุณาลองใหม่',
      });
      await report.reload();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  return {
    editingRow,
    isSaving,
    openEdit,
    closeEdit,
    submitEdit,
    isDeleteDialogOpen,
    openDeleteDialog: () => setIsDeleteDialogOpen(true),
    closeDeleteDialog: () => setIsDeleteDialogOpen(false),
    confirmDelete,
  };
};
