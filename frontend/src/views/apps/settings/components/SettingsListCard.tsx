'use client';

import PageHeader from '@/@core/components/page-header';
import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import type { GridColDef, GridValidRowModel } from '@mui/x-data-grid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { AppSettingsDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import { ListAddButton } from '@/@core/components/toolbar';
import type { SettingsEntity } from '../settings.utils';
import { OfficeBuilding, BookOpenVariant, GoogleClassroom } from '@/@core/components/icon/lucide';

const ENTITY_ICONS: Record<SettingsEntity['key'], ReactNode> = {
  classroom: <GoogleClassroom />,
  department: <OfficeBuilding />,
  program: <BookOpenVariant />,
};

interface SettingsListCardProps {
  entity: SettingsEntity;
  /** Grid items holding the filter fields. */
  filters: ReactNode;
  /** The page's tools unit (a ListToolsMenu with its hidden file input) placed in the last filter cell. */
  tools?: ReactNode;
  rows: GridValidRowModel[];
  totalCount: number;
  columns: GridColDef[];
  loading: boolean;
  onAdd: () => void;
}

// แถวเครื่องมือบนจอกลางจะอยู่แถวของตัวเอง จึงประหยัดพื้นที่ และแถวเดียวกับช่องกรองตั้งแต่ lg (จอ 1200 ขึ้นไป)
const TOOLS_CELL_SIZE = { xs: 12, md: 12, lg: 2.4 } as const;

const SettingsListCard = ({
  entity,
  filters,
  tools,
  rows,
  totalCount,
  columns,
  loading,
  onAdd,
}: SettingsListCardProps) => (
  <Grid container spacing={{ xs: 4, md: 6 }}>
    <Grid size={12}>
      <PageHeader
        id={`${entity.key}-list-header`}
        title={`จัดการ${entity.fullLabel}`}
        icon={ENTITY_ICONS[entity.key]}
        facts={[`${totalCount} รายการ`]}
        actions={
          <ListAddButton id={`add-${entity.key}-button`} onClick={onAdd}>
            เพิ่ม{entity.fullLabel}
          </ListAddButton>
        }
      />
    </Grid>
    <Grid size={12}>
      <Card>
        <CardContent>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {filters}
            {tools && (
              <Grid
                id={`${entity.key}-tools-filter`}
                size={TOOLS_CELL_SIZE}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'stretch', md: 'flex-end' } }}
              >
                {tools}
              </Grid>
            )}
          </Grid>

          <Typography variant='body2' sx={{ mb: 2 }}>
            แสดง {rows.length} จาก {totalCount} รายการ
          </Typography>
          <AppSettingsDataGrid
            autoHeight
            rows={rows}
            columns={columns}
            loading={loading}
            getRowHeight={() => 'auto'}
            disableRowSelectionOnClick
            disableColumnMenu
            hideFooterSelectedRowCount
            slots={{
              noRowsOverlay: CustomNoRowsOverlay,
            }}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50]}
          />
        </CardContent>
      </Card>
    </Grid>
  </Grid>
);

export default SettingsListCard;
