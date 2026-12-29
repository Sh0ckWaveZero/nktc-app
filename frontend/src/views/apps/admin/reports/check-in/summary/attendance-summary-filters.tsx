import { RefreshCw } from 'lucide-react';
import { IconButton, Tooltip } from '@mui/material';

import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import type { useAttendanceSummary } from '@/hooks/use-attendance-summary';

interface AttendanceSummaryFiltersProps {
  state: ReturnType<typeof useAttendanceSummary>;
}

const AttendanceSummaryFilters = ({ state }: AttendanceSummaryFiltersProps) => {
  const { optionsQuery, summaryQuery } = state;

  return (
    <ListFilterBar
      id='attendance-summary-filters'
      tools={
        <Tooltip title='อัปเดตข้อมูล'>
          <span>
            <IconButton
              id='attendance-summary-refresh'
              aria-label='อัปเดตข้อมูล'
              disabled={summaryQuery.isFetching || optionsQuery.isFetching}
              onClick={() => void Promise.all([optionsQuery.refetch(), summaryQuery.refetch()])}
            >
              <RefreshCw size={20} />
            </IconButton>
          </span>
        </Tooltip>
      }
    >
      <FacetFilter
        id='attendance-summary-year'
        label='ปีการศึกษา'
        required
        options={state.years.map(({ academicYear }) => ({ value: String(academicYear), label: String(academicYear) }))}
        value={state.academicYear === null ? [] : [String(state.academicYear)]}
        onChange={([year]) => state.handleYearChange(Number(year))}
      />
      <FacetFilter
        id='attendance-summary-term'
        label='ภาคเรียน'
        required
        options={(state.selectedYear?.terms ?? []).map(({ term, name }) => ({ value: String(term), label: name }))}
        value={[String(state.selectedTerm)]}
        onChange={([term]) => state.handleTermChange(term === '2' ? 2 : 1)}
      />
    </ListFilterBar>
  );
};

export default AttendanceSummaryFilters;
