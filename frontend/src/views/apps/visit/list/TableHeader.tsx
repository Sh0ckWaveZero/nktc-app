import { memo } from 'react';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';

interface ClassroomOption {
  id: string;
  name: string;
}

type VisitStatusFilter = ('recorded' | 'pending')[];

interface TableHeaderProps {
  classroomOptions: ClassroomOption[];
  selectedClassroomIds: string[];
  searchValue: string;
  visitStatusFilter: VisitStatusFilter;
  onClassroomChange: (value: string[]) => void;
  onSearchChange: (value: string) => void;
  onVisitStatusChange: (value: VisitStatusFilter) => void;
}

const VISIT_STATUS_OPTIONS = [
  { value: 'recorded', label: 'บันทึกแล้ว' },
  { value: 'pending', label: 'รอบันทึก' },
];

const TableHeader = memo(
  ({
    classroomOptions,
    selectedClassroomIds,
    searchValue,
    visitStatusFilter,
    onClassroomChange,
    onSearchChange,
    onVisitStatusChange,
  }: TableHeaderProps) => {
    const isFiltered = Boolean(searchValue) || selectedClassroomIds.length > 0 || visitStatusFilter.length > 0;
    const resetFilters = () => {
      onSearchChange('');
      onClassroomChange([]);
      onVisitStatusChange([]);
    };

    return (
      <ListFilterBar id='visit-list-table-header' onReset={isFiltered ? resetFilters : undefined}>
        <ListSearchField
          id='visit-list-search-input'
          label='ค้นหานักเรียน'
          placeholder='ชื่อ รหัสนักเรียน หรือห้องเรียน'
          value={searchValue}
          onChange={onSearchChange}
        />
        <FacetFilter
          id='visit-classroom-filter'
          label='ห้องเรียน'
          options={classroomOptions.map(({ id, name }) => ({ value: id, label: name }))}
          value={selectedClassroomIds}
          onChange={onClassroomChange}
        />
        <FacetFilter
          id='visit-status-select'
          label='สถานะบันทึก'
          options={VISIT_STATUS_OPTIONS}
          value={visitStatusFilter}
          onChange={(status) => onVisitStatusChange(status as VisitStatusFilter)}
        />
      </ListFilterBar>
    );
  },
);

TableHeader.displayName = 'VisitTableHeader';

export default TableHeader;
