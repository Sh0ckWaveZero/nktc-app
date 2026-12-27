'use client';

import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import type { GridColDef, GridValidRowModel } from '@mui/x-data-grid';

import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { AppSettingsDataGrid } from '@/@core/components/data-grid/AppListDataGrid';
import Icon from '@/@core/components/icon';

import type { SettingsEntity } from '../settings.utils';

interface SettingsListCardProps {
  entity: SettingsEntity;
  /** Grid items holding the filter fields. */
  filters: ReactNode;
  tools: ReactNode;
  rows: GridValidRowModel[];
  totalCount: number;
  columns: GridColDef[];
  loading: boolean;
  onAdd: () => void;
}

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
  <Grid container spacing={6}>
    <Grid size={12}>
      <Card>
        <CardHeader
          title={`จัดการ${entity.fullLabel}`}
          slotProps={{ title: { component: 'h1', variant: 'h5' } }}
          action={
            <Button
              id={`add-${entity.key}-button`}
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={onAdd}
            >
              เพิ่ม{entity.fullLabel}
            </Button>
          }
        />

        <CardContent>
          <Grid container spacing={3} sx={{ mb: 5 }}>
            {filters}
          </Grid>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 2,
            }}
          >
            <Typography variant='body2'>
              แสดง {rows.length} จาก {totalCount} รายการ
            </Typography>
            <Box id={`${entity.key}-list-tools-surface`} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {tools}
            </Box>
          </Box>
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
