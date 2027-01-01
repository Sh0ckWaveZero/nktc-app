import { useCanDeleteBehavior } from './useCanDeleteBehavior';
import type { StudentGoodnessRecord } from '@/types/apps/studentTypes';
import BehaviorRecordList from './BehaviorRecordList';

interface TimelineGoodnessProps {
  info: StudentGoodnessRecord[];
  user: { id?: string; role?: string } | null;
  /** ชื่อและห้องของนักเรียน แสดงใต้หัวข้อ */
  studentLabel?: string;
  onDeleted?: (id: string) => void;
  onClose?: () => void;
  /** โหมดฝังในหน้าอื่น แสดงเฉพาะรายการ ไม่มีการ์ดและหัวข้อ */
  embedded?: boolean;
}

/** รายการบันทึกความดี ใช้ทั้งในหน้ารายงาน (การ์ดเต็ม) และหน้าข้อมูลนักเรียน (embedded) */
const TimelineGoodness = ({
  info,
  user,
  studentLabel,
  onDeleted,
  onClose,
  embedded = false,
}: TimelineGoodnessProps) => {
  const canDelete = useCanDeleteBehavior(user, 'goodness');
  const records = Array.isArray(info) ? info : info ? [info] : [];

  return (
    <BehaviorRecordList
      idPrefix='goodness'
      subject='ความดี'
      tone='success'
      records={records.map((record: StudentGoodnessRecord) => ({
        id: record.id,
        detail: record.goodnessDetail,
        score: record.goodnessScore,
        date: record.goodDate,
        image: record.image,
        canDelete: canDelete(record),
      }))}
      studentLabel={studentLabel}
      onDeleted={onDeleted}
      onClose={onClose}
      embedded={embedded}
    />
  );
};

export default TimelineGoodness;
