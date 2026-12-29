import { parseISO } from 'date-fns';
import { useState } from 'react';
import { toast } from 'react-toastify';

import {
  useCreateCalendarEvent,
  useDeleteCalendarEvent,
  useSaveAcademicCalendarSettings,
  useUpdateCalendarEvent,
} from '@/hooks/queries/useAcademicCalendar';
import type {
  AcademicCalendarSettings,
  AcademicTerm,
  CalendarEvent,
  CalendarEventInput,
} from '@/types/apps/academic-calendar';
import { getTermStart } from '@/utils/academic-calendar';

import { getCalendarErrorMessage } from './calendar-errors';

type CalendarDialog =
  | { type: 'settings' }
  | { type: 'import' }
  | { type: 'event'; event: CalendarEvent | null }
  | { type: 'delete'; event: CalendarEvent }
  | null;

/** หน้าต่างที่เปิดอยู่และการบันทึกทั้งหมดของหน้าปฏิทิน */
export const useCalendarEditor = (settings: AcademicCalendarSettings | null, goTo: (date: Date) => void) => {
  const [dialog, setDialog] = useState<CalendarDialog>(null);
  const settingsMutation = useSaveAcademicCalendarSettings();
  const createMutation = useCreateCalendarEvent();
  const updateMutation = useUpdateCalendarEvent();
  const deleteMutation = useDeleteCalendarEvent();

  const closeDialog = () => setDialog(null);

  const saveSettings = async (next: AcademicCalendarSettings) => {
    try {
      const saved = await settingsMutation.mutateAsync(next);
      const isShownYear = settings?.academicYear === saved.academicYear;
      if (isShownYear) goTo(getTermStart(saved));
      closeDialog();
      toast.success(isShownYear ? 'บันทึกวันเปิดภาคเรียนแล้ว' : 'บันทึกปฏิทินแล้ว เปิดใช้ปีนี้ได้ที่เมนูตั้งค่าระบบ > ปีการศึกษา');
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'ไม่สามารถบันทึกการตั้งค่าภาคเรียนได้'));
    }
  };

  const selectTerm = async (term: AcademicTerm) => {
    if (!settings || settings.selectedTerm === term || settingsMutation.isPending) return;
    try {
      goTo(getTermStart(await settingsMutation.mutateAsync({ ...settings, selectedTerm: term })));
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'ไม่สามารถเปลี่ยนภาคเรียนได้'));
    }
  };

  const saveEvent = async (event: CalendarEventInput) => {
    const editingEvent = dialog?.type === 'event' ? dialog.event : null;
    try {
      const saved = editingEvent
        ? await updateMutation.mutateAsync({ id: editingEvent.id, event })
        : await createMutation.mutateAsync(event);
      goTo(parseISO(saved.startDate));
      closeDialog();
      toast.success(editingEvent ? 'แก้ไขกิจกรรมแล้ว' : 'เพิ่มกิจกรรมแล้ว');
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'ไม่สามารถบันทึกกิจกรรมได้'));
    }
  };

  const deleteEvent = async () => {
    if (dialog?.type !== 'delete') return;
    try {
      await deleteMutation.mutateAsync(dialog.event.id);
      closeDialog();
      toast.success('ลบกิจกรรมแล้ว');
    } catch (error) {
      toast.error(getCalendarErrorMessage(error, 'ไม่สามารถลบกิจกรรมได้'));
    }
  };

  return {
    dialog,
    closeDialog,
    openSettings: () => setDialog({ type: 'settings' }),
    openImport: () => setDialog({ type: 'import' }),
    openEvent: (event: CalendarEvent | null) => setDialog({ type: 'event', event }),
    openDelete: (event: CalendarEvent) => setDialog({ type: 'delete', event }),
    saveSettings,
    selectTerm,
    saveEvent,
    deleteEvent,
    isSavingSettings: settingsMutation.isPending,
    isSavingEvent: createMutation.isPending || updateMutation.isPending,
    isDeletingEvent: deleteMutation.isPending,
  };
};

export type CalendarEditor = ReturnType<typeof useCalendarEditor>;
