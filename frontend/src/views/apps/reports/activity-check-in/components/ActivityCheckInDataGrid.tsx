'use client';

import { HowToRegOutlined, PersonOffOutlined } from '@/@core/components/icon/lucide';

import CheckInStatusGrid, { type CheckInStatusColumn } from '../../components/CheckInStatusGrid';
import type { ActivityStudent } from '../hooks/useActivityCheckInEntry';

interface ActivityCheckInDataGridProps {
  students: ActivityStudent[];
  loading: boolean;
  pageSize: number;
  currentPage: number;
  presentIds: string[];
  absentIds: string[];
  hasSavedCheckIn: boolean;
  onPaginationModelChange: (model: { page: number; pageSize: number }) => void;
  onCellClick: (params: { field: string; row: ActivityStudent }) => void;
  onColumnHeaderClick: (params: { field: string }) => void;
}

const STATUS_COLUMNS: CheckInStatusColumn[] = [
  { field: 'present', label: 'เข้าร่วม', color: 'success', status: 'เข้าร่วม', icon: HowToRegOutlined },
  { field: 'absent', label: 'ไม่เข้าร่วม', color: 'error', status: 'ไม่เข้าร่วม', icon: PersonOffOutlined },
];

const ActivityCheckInDataGrid = ({
  students,
  loading,
  pageSize,
  currentPage,
  presentIds,
  absentIds,
  hasSavedCheckIn,
  onPaginationModelChange,
  onCellClick,
  onColumnHeaderClick,
}: ActivityCheckInDataGridProps) => {
  const checkedIds: Record<string, Set<string>> = { present: new Set(presentIds), absent: new Set(absentIds) };
  const selectableStudents = students.filter(({ status }) => status !== 'internship');

  return (
    <CheckInStatusGrid
      idPrefix='activity-checkin'
      rows={students.map((student) => {
        const account = student.user?.account ?? student;
        return {
          id: student.id,
          studentId: student.studentId,
          fullName: `${account.title ?? ''}${account.firstName ?? ''} ${account.lastName ?? ''}`.trim(),
          avatar: { ...student, ...account },
          isLocked: hasSavedCheckIn || student.status === 'internship',
          lockedLabel: student.status === 'internship' ? 'ฝึกงาน' : undefined,
        };
      })}
      statuses={STATUS_COLUMNS}
      checkedIds={checkedIds}
      getSelectAll={(field) => {
        const selectedCount = selectableStudents.filter(({ id }) => checkedIds[field].has(id)).length;
        const checked = selectedCount > 0 && selectedCount === selectableStudents.length;
        return { checked, indeterminate: selectedCount > 0 && !checked };
      }}
      isSelectAllDisabled={hasSavedCheckIn || selectableStudents.length === 0}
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

export default ActivityCheckInDataGrid;
