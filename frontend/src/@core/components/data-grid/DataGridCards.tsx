'use client';

import { useId, useState } from 'react';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TablePagination from '@mui/material/TablePagination';
import Typography from '@mui/material/Typography';
import type {
  DataGridProps,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridRowId,
  GridValidRowModel,
} from '@mui/x-data-grid';

import { THAI_GRID_PAGINATION } from '@/@core/theme/overrides/dataGrid';

const NO_SELECTION: ReadonlySet<GridRowId> = new Set();

const isActionColumn = (column: GridColDef, index: number) =>
  index > 0 && (column.field === 'action' || column.field === 'actions');

const studentNameOf = (column: GridColDef) =>
  column.field === 'fullName' || (/name$/i.test(column.field) && !/classroom|room/i.test(column.field));

const renderCell = (column: GridColDef, row: GridValidRowModel, id: GridRowId) => {
  const { field } = column;
  // The columns of this app only read the row and its value, so the grid API is not provided.
  const rawValue: unknown = row[field];
  const value: unknown = column.valueGetter
    ? column.valueGetter(rawValue as never, row, column, undefined as never)
    : rawValue;
  const formattedValue: unknown = column.valueFormatter
    ? column.valueFormatter(value as never, row, column, undefined as never)
    : value;

  if (column.renderCell) {
    return column.renderCell({ id, field, row, value, formattedValue, colDef: column } as GridRenderCellParams);
  }

  return formattedValue == null || formattedValue === '' ? '-' : String(formattedValue);
};

/** The narrow-screen form of a DataGrid: one list item per row, built from the same column definitions. */
const DataGridCards = ({
  rows = [],
  columns,
  getRowId,
  loading,
  slots,
  initialState,
  paginationModel,
  onPaginationModelChange,
  paginationMode,
  rowCount,
  pageSizeOptions = [10, 25, 50],
  checkboxSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  isRowSelectable,
}: DataGridProps) => {
  const [localModel, setLocalModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
    ...initialState?.pagination?.paginationModel,
  });
  const listId = useId();
  const isServerPaginated = paginationMode === 'server';
  const total = isServerPaginated ? Math.max(rowCount ?? 0, 0) : rows.length;
  const { page: requestedPage, pageSize } = paginationModel ?? localModel;
  const lastPage = pageSize > 0 ? Math.max(Math.ceil(total / pageSize) - 1, 0) : 0;
  const page = Math.min(requestedPage, lastPage);
  const visibleRows = isServerPaginated || pageSize < 0 ? rows : rows.slice(page * pageSize, (page + 1) * pageSize);

  const changePage = (model: GridPaginationModel) => {
    setLocalModel(model);
    onPaginationModelChange?.(model, { reason: undefined } as never);
  };

  const selectedIds: ReadonlySet<GridRowId> =
    rowSelectionModel?.type === 'include' ? rowSelectionModel.ids : NO_SELECTION;
  const changeSelection = (ids: Set<GridRowId>) =>
    onRowSelectionModelChange?.({ type: 'include', ids } as never, { reason: 'click' } as never);
  const toggleRow = (id: GridRowId) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    changeSelection(next);
  };
  const isSelectableRow = (id: GridRowId, row: GridValidRowModel) => isRowSelectable?.({ id, row } as never) !== false;
  const selectableRows = visibleRows.filter((row) => isSelectableRow(getRowId ? getRowId(row) : row.id, row));
  const selectableIds = selectableRows.map((row) => (getRowId ? getRowId(row) : row.id));
  const selectedOnPage = selectableIds.filter((id) => selectedIds.has(id));
  const togglePage = () => {
    const next = new Set(selectedIds);
    if (selectedOnPage.length === selectableIds.length) selectableIds.forEach((id) => next.delete(id));
    else selectableIds.forEach((id) => next.add(id));
    changeSelection(next);
  };

  const actionColumn = columns.find(isActionColumn);
  // The card is titled by the person or thing it is about, when a column holds that name
  const titleColumn =
    columns.find((column) => column.field === 'fullName') ?? columns.find(studentNameOf) ?? columns[0];
  const detailColumns = columns.filter((column) => column !== actionColumn && column !== titleColumn);
  const NoRowsOverlay = slots?.noRowsOverlay;

  if (loading && rows.length === 0) {
    return (
      <Box aria-busy sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 2 }}>
        <Skeleton variant='rounded' height={72} />
        <Skeleton variant='rounded' height={72} />
        <Skeleton variant='rounded' height={72} />
      </Box>
    );
  }

  if (rows.length === 0) {
    return (
      <Box sx={{ minHeight: 160, py: 6, display: 'grid', placeItems: 'center' }}>
        {NoRowsOverlay ? <NoRowsOverlay /> : <Typography variant='body2'>ไม่พบข้อมูล</Typography>}
      </Box>
    );
  }

  return (
    <Box aria-busy={loading || undefined} sx={{ opacity: loading ? 0.6 : 1 }}>
      {checkboxSelection && (
        <Stack
          direction='row'
          sx={{ alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 3 }, py: 1, borderTop: 1, borderColor: 'divider' }}
        >
          <Checkbox
            size='small'
            sx={{ p: 1 }}
            checked={selectableIds.length > 0 && selectedOnPage.length === selectableIds.length}
            indeterminate={selectedOnPage.length > 0 && selectedOnPage.length < selectableIds.length}
            disabled={selectableIds.length === 0}
            onChange={togglePage}
            slotProps={{ input: { 'aria-label': 'เลือกทุกแถวในหน้านี้' } }}
          />
          <Typography variant='body2'>เลือกทุกแถวในหน้านี้</Typography>
        </Stack>
      )}
      <Box component='ul' sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {visibleRows.map((row) => {
          const id: GridRowId = getRowId ? getRowId(row) : row.id;
          const titleId = `${listId}-${String(id)}`;

          return (
            <Box
              key={id}
              component='li'
              data-row-id={id}
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: checkboxSelection ? 'auto minmax(0, 1fr)' : 'minmax(0, 1fr)',
                  sm: checkboxSelection ? 'auto minmax(0, 1fr) auto' : 'minmax(0, 1fr) auto',
                },
                alignItems: 'center',
                columnGap: 2,
                px: { xs: 2, sm: 3 },
                py: 2,
                borderTop: 1,
                borderColor: 'divider',
                overflowWrap: 'anywhere',
              }}
            >
              {checkboxSelection && (
                <Checkbox
                  size='small'
                  sx={{ p: 1 }}
                  checked={selectedIds.has(id)}
                  disabled={!isSelectableRow(id, row)}
                  onChange={() => toggleRow(id)}
                  slotProps={{ input: { 'aria-labelledby': titleId } }}
                />
              )}
              <Box id={titleId} sx={{ minWidth: 0, fontWeight: 500 }}>
                {renderCell(titleColumn, row, id)}
              </Box>
              {detailColumns.length > 0 && (
                <Box
                  component='dl'
                  sx={{
                    m: 0,
                    mt: 1.5,
                    gridColumn: checkboxSelection ? '2 / -1' : '1 / -1',
                    display: 'grid',
                    columnGap: 3,
                    rowGap: 1.5,
                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(130px, 100%), 1fr))',
                  }}
                >
                  {detailColumns.map((column) => (
                    <Box key={column.field} sx={{ minWidth: 0 }}>
                      <Typography component='dt' variant='caption'>
                        {column.headerName}
                      </Typography>
                      <Typography component='dd' variant='body2' sx={{ m: 0, color: 'text.primary' }}>
                        {renderCell(column, row, id)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
              {actionColumn && (
                <Box
                  sx={{
                    mt: { xs: 1.5, sm: 0 },
                    gridRow: { sm: 1 },
                    gridColumn: { sm: 2 },
                    minHeight: 40,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  {renderCell(actionColumn, row, id)}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
      <TablePagination
        component='div'
        count={total}
        page={page}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[...pageSizeOptions]}
        labelRowsPerPage={THAI_GRID_PAGINATION.paginationRowsPerPage}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count.toLocaleString('th-TH')}`}
        onPageChange={(_event, nextPage) => changePage({ page: nextPage, pageSize })}
        onRowsPerPageChange={(event) => changePage({ page: 0, pageSize: Number(event.target.value) })}
        sx={{ borderTop: 1, borderColor: 'divider' }}
      />
    </Box>
  );
};

export default DataGridCards;
