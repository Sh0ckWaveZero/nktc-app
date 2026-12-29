import { Roles } from '@/configs/roles';
import type { StudentBadnessRecord } from '@/types/apps/studentTypes';
import BehaviorRecordList from './BehaviorRecordList';

interface TimelineBadnessProps {
  info: StudentBadnessRecord[];
  user: { role?: string } | null;
  /** ชื่อและห้องของนักเรียน แสดงใต้หัวข้อ */
  studentLabel?: string;
  onDeleted?: (id: string) => void;
  onClose?: () => void;
  /** โหมดฝังในหน้าอื่น แสดงเฉพาะรายการ ไม่มีการ์ดและหัวข้อ */
  embedded?: boolean;
}

/** รายการบันทึกความประพฤติ ใช้ทั้งในหน้ารายงาน (การ์ดเต็ม) และหน้าข้อมูลนักเรียน (embedded) */
const TimelineBadness = ({ info, user, studentLabel, onDeleted, onClose, embedded = false }: TimelineBadnessProps) => {
  const records = Array.isArray(info) ? info : info ? [info] : [];

  return (
    <BehaviorRecordList
      idPrefix='badness'
      subject='ความประพฤติ'
      tone='error'
      records={records.map((record: StudentBadnessRecord) => ({
        id: record.id,
        detail: record.badnessDetail,
        score: record.badnessScore,
        date: record.badDate,
        image: record.image,
      }))}
      studentLabel={studentLabel}
      canDelete={user?.role === Roles.Admin && Boolean(onDeleted)}
      onDeleted={onDeleted}
      onClose={onClose}
      embedded={embedded}
    />
  );
};

export default TimelineBadness;
