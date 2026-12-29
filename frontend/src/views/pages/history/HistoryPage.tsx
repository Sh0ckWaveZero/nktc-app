'use client';

import { useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import type { GridRowId } from '@mui/x-data-grid';

import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { History } from '@/@core/components/icon/lucide';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';
import SegmentedFilter, { type SegmentOption } from '@/@core/components/list-page/SegmentedFilter';
import PageHeader from '@/@core/components/page-header';
import { useAuditLogs } from '@/hooks/queries/useUser';
import { useAuth } from '@/hooks/useAuth';
import type { AuditLog } from '@/types/apps/userTypes';
import ReportDatePicker from '@/views/apps/reports/components/ReportDatePicker';

import HistoryDetailDialog from './HistoryDetailDialog';
import { getHistoryColumns } from './history-columns';
import { useHistoryFilters, type TypeFilter } from './useHistoryFilters';

const TYPE_OPTIONS: SegmentOption<TypeFilter>[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'login', label: 'เข้าสู่ระบบ' },
  { value: 'other', label: 'จัดการข้อมูล' },
];
const PAGE_SIZE_OPTIONS = [10, 20, 50];
const NO_LOGS: AuditLog[] = [];
const getRowHeight = (): 'auto' => 'auto';

interface HistoryPageProps {
  /** Everyone's history, for admins. Otherwise only the signed-in user's own. */
  isSystemWide?: boolean;
}

const HistoryPage = ({ isSystemWide = false }: HistoryPageProps) => {
  const { user } = useAuth();
  const filters = useHistoryFilters();
  const [detail, setDetail] = useState<{ log: AuditLog; open: boolean } | null>(null);
  const columns = useMemo(
    () => getHistoryColumns((log) => setDetail({ log, open: true }), isSystemWide),
    [isSystemWide],
  );

  const { data, isLoading, isPlaceholderData, isError, refetch } = useAuditLogs({
    userName: isSystemWide ? null : (user?.username ?? ''),
    ...filters.query,
  });
  const total = data?.total ?? 0;

  const openDetailById = (id: GridRowId) => {
    const log = data?.data.find((item) => item.id === id);
    if (log) setDetail({ log, open: true });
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
        <ListFilterBar id='history-filter-bar' onReset={filters.isFiltered ? filters.reset : undefined}>
          <SegmentedFilter
            id='history-type-filter'
            label='ประเภทกิจกรรม'
            options={TYPE_OPTIONS}
            value={filters.type}
            onChange={filters.changeType}
          />
          {isSystemWide && (
            <ListSearchField
              id='history-actor-input'
              label='ค้นหาผู้ใช้'
              placeholder='ชื่อหรือชื่อผู้ใช้ที่ทำ'
              value={filters.actorText}
              onChange={filters.changeActor}
            />
          )}
          <ListSearchField
            id='history-search-input'
            label='ค้นหาประวัติ'
            placeholder='ชื่อหรือรหัสที่ถูกแก้'
            value={filters.searchText}
            onChange={filters.changeSearch}
          />
          <ReportDatePicker label='วันที่' value={filters.date} onChange={filters.changeDate} />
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
            paginationModel={filters.pagination}
            onPaginationModelChange={filters.setPagination}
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
