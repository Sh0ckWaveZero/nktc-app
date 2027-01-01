import { memo, useMemo, useState, type SyntheticEvent } from 'react';
import Box from '@mui/material/Box';
import { CircleCheck, CircleX, Clock } from 'lucide-react';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import DepartmentIcon from '@/components/department-icon';
import type { ClassroomFilterOption } from '@/views/apps/student/list/types';

interface TableHeaderProps {
  classrooms: ClassroomFilterOption[];
  defaultClassroom: ClassroomFilterOption | null;
  defaultSearchText?: string;
  loading: boolean;
  onHandleChange: (event: SyntheticEvent | null, value: ClassroomFilterOption | null) => void;
  onHandleStudentId: (value: string) => void;
  onSearchChange: (event: SyntheticEvent | null, value: string, reason: string) => void;
  onStatusChange: (status: string) => void;
  studentStatus: string;
}

const ICON_PROPS = { size: 15, strokeWidth: 1.75 } as const;

const STATUS_OPTIONS = [
  {
    value: 'กำลังศึกษา',
    label: 'เรียนอยู่',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'success.main' }}>
        <CircleCheck {...ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'จบการศึกษา',
    label: 'จบการศึกษา',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'warning.main' }}>
        <Clock {...ICON_PROPS} />
      </Box>
    ),
  },
  {
    value: 'ออกก่อนกำหนด',
    label: 'ไม่เรียนแล้ว',
    icon: (
      <Box component='span' sx={{ display: 'inline-flex', color: 'error.main' }}>
        <CircleX {...ICON_PROPS} />
      </Box>
    ),
  },
];

const STARTS_WITH_DIGIT = /^\d/;

const TableHeader = memo(
  ({
    classrooms,
    defaultClassroom,
    defaultSearchText = '',
    loading,
    onHandleChange,
    onHandleStudentId,
    onSearchChange,
    onStatusChange,
    studentStatus,
  }: TableHeaderProps) => {
    // เก็บข้อความตามที่พิมพ์ เพราะ onSearchChange ตัดคำนำหน้าชื่อออกก่อนค้น
    const [searchText, setSearchText] = useState(defaultSearchText);
    const classroomOptions = useMemo(
      () =>
        classrooms
          .toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'))
          .map((classroom) => ({
            value: classroom.id,
            label: classroom.name ?? '',
            group: classroom.department?.name ?? '',
            groupIcon: classroom.department?.name ? (
              <DepartmentIcon name={classroom.department.name} icon={classroom.department.icon} size={24} />
            ) : undefined,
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
      <ListFilterBar id='student-list-table-header' onReset={isFiltered ? resetFilters : undefined}>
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
