import { useMay } from '@/hooks/useMay';
import { useAcademicYearStore } from '@/store/academic-year';

export interface CalendarPermissions {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

/** สิทธิ์แก้ปฏิทินของบทบาทนี้ โดยปีการศึกษาที่ปิดไปแล้วเปิดดูได้อย่างเดียว */
export const useCalendarPermissions = (): CalendarPermissions => {
  const isHistorical = useAcademicYearStore((state) => state.academicYear !== state.activeAcademicYear);
  const mayCreate = useMay('calendar.create');
  const mayUpdate = useMay('calendar.update');
  const mayDelete = useMay('calendar.delete');

  return {
    canCreate: !isHistorical && mayCreate,
    canUpdate: !isHistorical && mayUpdate,
    canDelete: !isHistorical && mayDelete,
  };
};
