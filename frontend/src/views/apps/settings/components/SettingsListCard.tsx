'use client';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';
import type { ReactNode } from 'react';
import Grid from '@mui/material/Grid';
import type { GridColDef, GridValidRowModel } from '@mui/x-data-grid';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import { ListAddButton } from '@/@core/components/toolbar';
import type { SettingsEntity } from '../settings.utils';

interface SettingsListCardProps {
  entity: SettingsEntity;
  /** ListSearchField and FacetFilter items for the filter bar. */
  filters: ReactNode;
  /** Clears every filter. Pass it only while something is filtered. */
  onResetFilters?: () => void;
  /** The page's tools unit (a ListToolsMenu with its hidden file input) placed at the end of the filter bar. */
  tools?: ReactNode;
  rows: GridValidRowModel[];
  totalCount: number;
  columns: GridColDef[];
  loading: boolean;
  onAdd: () => void;
}

const SettingsListCard = ({
  entity,
  filters,
  onResetFilters,
  tools,
  rows,
  totalCount,
  columns,
  loading,
  onAdd,
}: SettingsListCardProps) => {
  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageSummaryBar
          id={`${entity.key}-list-header`}
          screenReaderTitle={`จัดการ${entity.fullLabel}`}
          isLoading={loading && totalCount === 0}
          facts={[`${totalCount} รายการ`]}
          actions={
            <ListAddButton permission={`${entity.key}s.create`} id={`add-${entity.key}-button`} onClick={onAdd}>
              เพิ่ม{entity.fullLabel}
            </ListAddButton>
          }
        />
      </Grid>
      <Grid size={12}>
        <ListFilterBar id={`${entity.key}-filter-bar`} onReset={onResetFilters} tools={tools}>
          {filters}
        </ListFilterBar>
        <AppDataGrid
          fillHeight
          rows={rows}
          columns={columns}
          loading={loading}
          hideFooterSelectedRowCount
          card={{ subtitle: [] }}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
        />
      </Grid>
    </Grid>
  );
};

export default SettingsListCard;
