import { classroomOption } from '@/components/department-options';
import { memo } from 'react';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import SegmentedFilter from '@/@core/components/list-page/SegmentedFilter';
import type { VisitStatusFilter } from '@/views/apps/visit/list/hooks/use-visit-list';

interface ClassroomOption {
  id: string;
  name: string;
}

interface TableHeaderProps {
  classroomOptions: ClassroomOption[];
  selectedClassroomIds: string[];
  searchValue: string;
  statusCounts: Record<VisitStatusFilter, number>;
  isLoading?: boolean;
  visitStatusFilter: VisitStatusFilter;
  onClassroomChange: (value: string[]) => void;
  onSearchChange: (value: string) => void;
  onVisitStatusChange: (value: VisitStatusFilter) => void;
}

const STATUS_LABELS: { value: VisitStatusFilter; label: string }[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'pending', label: 'รอบันทึก' },
  { value: 'recorded', label: 'บันทึกแล้ว' },
];

const TableHeader = memo(
  ({
    classroomOptions,
    selectedClassroomIds,
    searchValue,
    statusCounts,
    isLoading = false,
    visitStatusFilter,
    onClassroomChange,
    onSearchChange,
    onVisitStatusChange,
  }: TableHeaderProps) => {
    const isFiltered = Boolean(searchValue) || selectedClassroomIds.length > 0;
    const resetFilters = () => {
      onSearchChange('');
      onClassroomChange([]);
    };

    return (
      <>
        <SegmentedFilter
          id='visit-status-filter'
          label='สถานะบันทึก'
          options={STATUS_LABELS.map((option) => ({
            ...option,
            count: isLoading ? undefined : statusCounts[option.value],
          }))}
          value={visitStatusFilter}
          onChange={onVisitStatusChange}
          sx={{ mb: 3 }}
        />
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
            options={classroomOptions.map((room) => classroomOption(room, room.id))}
            value={selectedClassroomIds}
            onChange={onClassroomChange}
          />
        </ListFilterBar>
      </>
    );
  },
);

TableHeader.displayName = 'VisitTableHeader';

export default TableHeader;
