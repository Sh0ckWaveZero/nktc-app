'use client';

import {
  AccessTimeOutlined,
  EventNoteOutlined,
  HowToRegOutlined,
  PersonOffOutlined,
  WorkOutlineOutlined,
} from '@/@core/components/icon/lucide';

import CheckInStatusGrid, { type CheckInStatusColumn } from '../../components/CheckInStatusGrid';

interface CheckInStudent {
  id: string;
  studentId: string;
  title?: string;
  firstName?: string;
  lastName?: string;
}

interface CheckInDataGridProps {
  students: CheckInStudent[];
  loading: boolean;
  pageSize: number;
  currentPage: number;
  isPresentCheckAll: boolean;
  isAbsentCheckAll: boolean;
  isLateCheckAll: boolean;
  isLeaveCheckAll: boolean;
  isInternshipCheckAll: boolean;
  isPresentCheck: string[];
  isAbsentCheck: string[];
  isLateCheck: string[];
  isLeaveCheck: string[];
  isInternshipCheck: string[];
  hasSavedCheckIn: boolean;
  onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
  onCellClick: (params: { field: string; row: CheckInStudent }) => void;
  onColumnHeaderClick: (params: { field: string }) => void;
}

const STATUS_COLUMNS: CheckInStatusColumn[] = [
  { field: 'present', label: 'เข้าร่วม', color: 'success', status: 'มาเรียน', icon: HowToRegOutlined },
  { field: 'absent', label: 'ไม่เข้าร่วม', color: 'error', status: 'ขาดเรียน', icon: PersonOffOutlined },
  { field: 'leave', label: 'ลา', color: 'info', status: 'ลา', icon: EventNoteOutlined },
  { field: 'late', label: 'สาย', color: 'warning', status: 'มาสาย', icon: AccessTimeOutlined },
  { field: 'internship', label: 'ฝึกงาน', color: 'secondary', status: 'ฝึกงาน', icon: WorkOutlineOutlined },
];

const CheckInDataGrid = ({
  students,
  loading,
  pageSize,
  currentPage,
  isPresentCheckAll,
  isAbsentCheckAll,
  isLateCheckAll,
  isLeaveCheckAll,
  isInternshipCheckAll,
  isPresentCheck,
  isAbsentCheck,
  isLateCheck,
  isLeaveCheck,
  isInternshipCheck,
  hasSavedCheckIn,
  onPaginationModelChange,
  onCellClick,
  onColumnHeaderClick,
}: CheckInDataGridProps) => {
  const allChecked: Record<string, boolean> = {
    present: isPresentCheckAll,
    absent: isAbsentCheckAll,
    leave: isLeaveCheckAll,
    late: isLateCheckAll,
    internship: isInternshipCheckAll,
  };
  const checkedIds: Record<string, Set<string>> = {
    present: new Set(isPresentCheck),
    absent: new Set(isAbsentCheck),
    leave: new Set(isLeaveCheck),
    late: new Set(isLateCheck),
    internship: new Set(isInternshipCheck),
  };

  return (
    <CheckInStatusGrid
      idPrefix='checkin'
      canPickRandom
      rows={students.map((student) => ({
        id: student.id,
        studentId: student.studentId,
        fullName: `${student.title ?? ''}${student.firstName ?? ''} ${student.lastName ?? ''}`.trim(),
        avatar: student,
        isLocked: hasSavedCheckIn,
      }))}
      statuses={STATUS_COLUMNS}
      checkedIds={checkedIds}
      getSelectAll={(field) => ({
        checked: allChecked[field],
        indeterminate: allChecked[field] && checkedIds[field].size !== students.length,
      })}
      isSelectAllDisabled={hasSavedCheckIn || students.length === 0}
      loading={loading}
      page={currentPage}
      pageSize={pageSize}
      onPaginationModelChange={onPaginationModelChange}
      onToggle={(field, studentId) => {
        const row = students.find(({ id }) => id === studentId);
        if (row) onCellClick({ field, row });
      }}
      onToggleAll={(field) => onColumnHeaderClick({ field })}
    />
  );
};

export default CheckInDataGrid;
