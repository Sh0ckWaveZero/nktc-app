import { useState } from 'react';
import type { GridPaginationModel } from '@mui/x-data-grid';

import { useDebouncedValue } from '@/@core/hooks/useDebouncedValue';
import type { AuditLogType } from '@/types/apps/userTypes';
import { toApiDate } from '@/utils/datetime';

const SEARCH_DELAY_MS = 300;

export type TypeFilter = 'all' | AuditLogType;

/** The filters and page of the history table. Changing a filter goes back to the first page. */
export const useHistoryFilters = () => {
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const [type, setType] = useState<TypeFilter>('all');
  const [date, setDate] = useState<Date | null>(null);
  const [searchText, setSearchText] = useState('');
  const keyword = useDebouncedValue(searchText.trim(), SEARCH_DELAY_MS);
  const [actorText, setActorText] = useState('');
  const actor = useDebouncedValue(actorText.trim(), SEARCH_DELAY_MS);
  const isFiltered = type !== 'all' || date !== null || searchText !== '' || actorText !== '';

  const showFirstPage = () => setPagination((current) => ({ ...current, page: 0 }));

  const changeType = (next: TypeFilter) => {
    setType(next);
    showFirstPage();
  };

  const changeDate = (next: Date | null) => {
    setDate(next);
    showFirstPage();
  };

  const changeSearch = (next: string) => {
    setSearchText(next);
    showFirstPage();
  };

  const changeActor = (next: string) => {
    setActorText(next);
    showFirstPage();
  };

  const resetFilters = () => {
    setActorText('');
    setSearchText('');
    setType('all');
    changeDate(null);
  };

  return {
    pagination,
    setPagination,
    type,
    changeType,
    date,
    changeDate,
    searchText,
    changeSearch,
    actorText,
    changeActor,
    isFiltered,
    reset: resetFilters,
    query: {
      skip: pagination.page * pagination.pageSize,
      take: pagination.pageSize,
      type: type === 'all' ? undefined : type,
      date: date ? toApiDate(date) : undefined,
      q: keyword || undefined,
      actor: actor || undefined,
    },
  };
};
