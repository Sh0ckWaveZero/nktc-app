'use client';

import { useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import type { GridPaginationModel, GridRowId } from '@mui/x-data-grid';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { History } from '@/@core/components/icon/lucide';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import SegmentedFilter, { type SegmentOption } from '@/@core/components/list-page/SegmentedFilter';
import PageHeader from '@/@core/components/page-header';
import { useDebouncedValue } from '@/@core/hooks/useDebouncedValue';
import { useAuditLogs } from '@/hooks/queries/useUser';
import { useAuth } from '@/hooks/useAuth';
import type { AuditLog, AuditLogType } from '@/types/apps/userTypes';
import { toApiDate } from '@/utils/datetime';
import ReportDatePicker from '@/views/apps/reports/components/ReportDatePicker';

import HistoryDetailDialog from './HistoryDetailDialog';
import { getHistoryColumns } from './history-columns';

type TypeFilter = 'all' | AuditLogType;

const TYPE_OPTIONS: SegmentOption<TypeFilter>[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'login', label: 'เข้าสู่ระบบ' },
  { value: 'other', label: 'จัดการข้อมูล' },
];
const PAGE_SIZE_OPTIONS = [10, 20, 50];
const SEARCH_DELAY_MS = 300;
const NO_LOGS: AuditLog[] = [];
const getRowHeight = (): 'auto' => 'auto';

interface HistoryPageProps {
  /** Everyone's history, for admins. Otherwise only the signed-in user's own. */
  isSystemWide?: boolean;
}

const HistoryPage = ({ isSystemWide = false }: HistoryPageProps) => {
  const { user } = useAuth();
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 20 });
  const [type, setType] = useState<TypeFilter>('all');
  const [date, setDate] = useState<Date | null>(null);
  const [searchText, setSearchText] = useState('');
  const keyword = useDebouncedValue(searchText.trim(), SEARCH_DELAY_MS);
  const [actorText, setActorText] = useState('');
  const actor = useDebouncedValue(actorText.trim(), SEARCH_DELAY_MS);
  const [detail, setDetail] = useState<{ log: AuditLog; open: boolean } | null>(null);
  const columns = useMemo(
    () => getHistoryColumns((log) => setDetail({ log, open: true }), isSystemWide),
    [isSystemWide],
  );

  const { data, isLoading, isPlaceholderData, isError, refetch } = useAuditLogs({
    userName: isSystemWide ? null : (user?.username ?? ''),
    skip: pagination.page * pagination.pageSize,
    take: pagination.pageSize,
    type: type === 'all' ? undefined : type,
    date: date ? toApiDate(date) : undefined,
    q: keyword || undefined,
    actor: actor || undefined,
  });
  const total = data?.total ?? 0;
  const isFiltered = type !== 'all' || date !== null || searchText !== '' || actorText !== '';

  const showFirstPage = () => setPagination((current) => ({ ...current, page: 0 }));

  const openDetailById = (id: GridRowId) => {
    const log = data?.data.find((item) => item.id === id);
    if (log) setDetail({ log, open: true });
  };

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

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='history-page'>
      <Grid size={12}>
        <PageHeader
          id='history-header'
          icon={<History />}
          title={isSystemWide ? 'ประวัติทั้งระบบ' : 'ประวัติการใช้งาน'}
          isLoading={isLoading}
          facts={[!isError && `${total.toLocaleString('th-TH')} รายการ`]}
        />
      </Grid>
      <Grid size={12}>
        <ListFilterBar id='history-filter-bar' onReset={isFiltered ? resetFilters : undefined}>
          <SegmentedFilter
            id='history-type-filter'
            label='ประเภทกิจกรรม'
            options={TYPE_OPTIONS}
            value={type}
            onChange={changeType}
          />
          {isSystemWide && (
            <ListSearchField
              id='history-actor-input'
              label='ค้นหาผู้ใช้'
              placeholder='ชื่อหรือชื่อผู้ใช้ที่ทำ'
              value={actorText}
              onChange={changeActor}
            />
          )}
          <ListSearchField
            id='history-search-input'
            label='ค้นหาประวัติ'
            placeholder='ชื่อหรือรหัสที่ถูกแก้'
            value={searchText}
            onChange={changeSearch}
          />
          <ReportDatePicker label='วันที่' value={date} onChange={changeDate} />
        </ListFilterBar>
        {isError ? (
          <Alert
            severity='error'
            action={
              <Button id='history-retry-button' color='inherit' size='small' onClick={() => refetch()}>
                ลองใหม่
              </Button>
            }
          >
            โหลดประวัติการใช้งานไม่สำเร็จ
          </Alert>
        ) : (
          <AppDataGrid
            fillHeight
            columns={columns}
            rows={data?.data ?? NO_LOGS}
            loading={isLoading || isPlaceholderData}
            getRowHeight={getRowHeight}
            paginationMode='server'
            rowCount={total}
            paginationModel={pagination}
            onPaginationModelChange={setPagination}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            card={{
              title: 'action',
              subtitle: isSystemWide ? ['actor'] : [],
              trailing: 'createdAt',
              onOpenRow: openDetailById,
            }}
          />
        )}
      </Grid>
      <HistoryDetailDialog
        log={detail?.log ?? null}
        open={detail?.open ?? false}
        onClose={() => setDetail((current) => current && { ...current, open: false })}
      />
    </Grid>
  );
};

export default HistoryPage;
