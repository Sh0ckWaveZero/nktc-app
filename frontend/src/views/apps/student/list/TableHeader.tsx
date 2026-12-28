import { memo, useMemo, useState, type SyntheticEvent } from 'react';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import StudentListToolsMenu, {
  type StudentListToolbarProps,
} from '@/views/apps/student/list/components/StudentListToolsMenu';
import type { ClassroomFilterOption } from '@/views/apps/student/list/types';

interface TableHeaderProps extends Omit<StudentListToolbarProps, 'hasStudents'> {
  classrooms: ClassroomFilterOption[];
  defaultClassroom: ClassroomFilterOption | null;
  loading: boolean;
  onHandleChange: (event: SyntheticEvent | null, value: ClassroomFilterOption | null) => void;
  onHandleStudentId: (value: string) => void;
  onSearchChange: (event: SyntheticEvent | null, value: string, reason: string) => void;
  onStatusChange: (status: string) => void;
  studentStatus: string;
  hasStudents: boolean;
}

const STATUS_OPTIONS = [
  { value: 'กำลังศึกษา', label: 'เรียนอยู่' },
  { value: 'จบการศึกษา', label: 'จบการศึกษา' },
  { value: 'ออกก่อนกำหนด', label: 'ไม่เรียนแล้ว' },
];

const STARTS_WITH_DIGIT = /^\d/;

const TableHeader = memo(
  ({
    classrooms,
    defaultClassroom,
    loading,
    onHandleChange,
    onHandleStudentId,
    onSearchChange,
    onStatusChange,
    studentStatus,
    hasStudents,
    ...toolbarProps
  }: TableHeaderProps) => {
    // เก็บข้อความตามที่พิมพ์ เพราะ onSearchChange ตัดคำนำหน้าชื่อออกก่อนค้น
    const [searchText, setSearchText] = useState('');
    const hasTools = Boolean(
      toolbarProps.onBulkPromote ||
      toolbarProps.onBulkGraduate ||
      toolbarProps.canImportStudents ||
      toolbarProps.onDeleteAll,
    );
    const classroomOptions = useMemo(
      () =>
        classrooms
          .toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'))
          .map((classroom) => ({
            value: classroom.id,
            label: classroom.name ?? '',
            group: classroom.department?.name ?? '',
          })),
      [classrooms],
    );

    // ช่องเดียวค้นได้ทั้งชื่อและรหัส โดยรหัสนักเรียนขึ้นต้นด้วยตัวเลขเสมอ
    const handleSearch = (text: string) => {
      const query = text.trim();
      const isStudentId = STARTS_WITH_DIGIT.test(query);
      setSearchText(text);
      onHandleStudentId(isStudentId ? query : '');
      onSearchChange(null, isStudentId ? '' : query, 'input');
    };

    // API รับหลายสถานะเป็นข้อความเดียวคั่นด้วยจุลภาค
    const selectedStatuses = studentStatus ? studentStatus.split(',') : [];
    const isFiltered = Boolean(searchText) || defaultClassroom !== null || selectedStatuses.length > 0;
    const resetFilters = () => {
      handleSearch('');
      onHandleChange(null, null);
      onStatusChange('');
    };

    return (
      <ListFilterBar
        id='student-list-table-header'
        onReset={isFiltered ? resetFilters : undefined}
        tools={hasTools ? <StudentListToolsMenu {...toolbarProps} hasStudents={hasStudents} /> : undefined}
      >
        <ListSearchField
          id='student-search-input'
          label='ค้นหานักเรียน'
          placeholder='ชื่อ นามสกุล หรือรหัสนักเรียน'
          value={searchText}
          onChange={handleSearch}
        />
        <FacetFilter
          id='classroom'
          label='ห้องเรียน'
          options={classroomOptions}
          // เลื่อนชั้น จบการศึกษา และลบทั้งห้อง ทำงานกับห้องที่เลือกอยู่ จึงต้องเลือกได้ทีละห้อง
          single
          value={defaultClassroom ? [defaultClassroom.id] : []}
          loading={loading}
          onChange={([id]) => onHandleChange(null, classrooms.find((classroom) => classroom.id === id) ?? null)}
        />
        <FacetFilter
          id='student-status-select'
          label='สถานะนักเรียน'
          options={STATUS_OPTIONS}
          value={selectedStatuses}
          onChange={(statuses) => onStatusChange(statuses.join(','))}
        />
      </ListFilterBar>
    );
  },
);

TableHeader.displayName = 'StudentTableHeader';

export default TableHeader;
