'use client';

import PageHeader from '@/@core/components/page-header';
import React, { useCallback, useState } from 'react';
import { Box, Card, CardHeader, Skeleton, Tooltip, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { useAuth } from '@/hooks/useAuth';
import { useAuditLogs } from '@/hooks/queries/useUser';
import type { AuditLog } from '@/types/apps/userTypes';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { History, Login } from '@/@core/components/icon/lucide';

interface CellType {
  row: AuditLog;
}

type KnownAction = 'CheckIn' | 'Login';

// ─── Constants ────────────────────────────────────────────────────────────────

const ACTION_LABEL: Record<KnownAction, string> = {
  Login: 'เข้าสู่ระบบ',
  CheckIn: 'เช็คชื่อหน้าเสาธง',
};

// ─── Column Definitions ───────────────────────────────────────────────────────

const buildColumns = (): GridColDef<AuditLog>[] => [
  {
    flex: 0.18,
    field: 'action',
    minWidth: 170,
    headerName: 'การใช้งาน',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => (
      <Typography variant='body2'>{ACTION_LABEL[row.action as KnownAction] ?? row.action}</Typography>
    ),
  },
  {
    flex: 0.16,
    field: 'createdAt',
    minWidth: 140,
    headerName: 'วันและเวลา',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => (
      <Typography
        variant='body2'
        noWrap
        sx={{
          color: 'text.secondary',
        }}
      >
        {new Date(row.createdAt).toLocaleString('th-TH', {
          day: 'numeric',
          month: 'short',
          year: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </Typography>
    ),
  },
  {
    flex: 0.2,
    field: 'detail',
    minWidth: 160,
    headerName: 'รายละเอียด',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => (
      <Tooltip title={row.detail} placement='bottom-start' arrow>
        <Typography
          noWrap
          variant='body2'
          sx={{
            color: 'text.secondary',
          }}
        >
          {row.detail}
        </Typography>
      </Tooltip>
    ),
  },
  {
    flex: 0.15,
    field: 'ipAddr',
    minWidth: 130,
    headerName: 'หมายเลข IP',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => <Typography variant='body2'>{row.ipAddr ?? '-'}</Typography>,
  },
  {
    flex: 0.14,
    field: 'browser',
    minWidth: 120,
    headerName: 'เบราว์เซอร์',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => <Typography variant='body2'>{row.browser ?? '-'}</Typography>,
  },
  {
    flex: 0.14,
    field: 'device',
    minWidth: 120,
    headerName: 'อุปกรณ์',
    editable: false,
    sortable: false,
    hideSortIcons: true,
    filterable: false,
    renderCell: ({ row }: CellType) => <Typography variant='body2'>{row.device ?? '-'}</Typography>,
  },
];

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <Box sx={{ px: 4, pb: 4 }}>
    {Array.from({ length: 8 }).map((_, i) => (
      <Skeleton key={i} variant='rectangular' height={52} sx={{ mb: 0.5, borderRadius: 'var(--shape-surface, 8px)' }} />
    ))}
  </Box>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const HistoryPage = () => {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useAuditLogs({
    userName: user?.username ?? '',
    skip: page * pageSize,
    take: pageSize,
  });

  const auditLogs = data?.data ?? [];
  const total = data?.total ?? 0;

  const columns = buildColumns();

  const handlePaginationChange = useCallback((model: { page: number; pageSize: number }) => {
    setPage(model.page);
    setPageSize(model.pageSize);
  }, []);

  return (
    <Grid container spacing={{ xs: 4, md: 6 }}>
      <Grid size={12}>
        <PageHeader icon={<History />} color='secondary' title='ประวัติการใช้งาน' />
      </Grid>
      <Grid size={12}>
        <Card>
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <AppDataGrid
              columns={columns}
              rows={auditLogs}
              getRowId={(row) => row.id}
              autoHeight
              disableColumnMenu
              disableRowSelectionOnClick
              paginationMode='server'
              rowCount={total}
              paginationModel={{ page, pageSize }}
              onPaginationModelChange={handlePaginationChange}
              pageSizeOptions={[5, 10, 20, 50]}
              rowHeight={56}
              slots={{
                noRowsOverlay: CustomNoRowsOverlay,
              }}
              sx={{
                border: 'none',
                '& .MuiDataGrid-row:hover': {
                  bgcolor: 'action.hover',
                },
                '& .MuiDataGrid-cell': {
                  alignItems: 'center',
                },
              }}
            />
          )}
        </Card>
      </Grid>
    </Grid>
  );
};

export default HistoryPage;
