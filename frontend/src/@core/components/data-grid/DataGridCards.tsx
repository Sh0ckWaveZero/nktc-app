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

type IdOfRow = (row: GridValidRowModel) => GridRowId;

const useCardPagination = ({
  rows = [],
  initialState,
  paginationModel,
  onPaginationModelChange,
  paginationMode,
  rowCount = 0,
}: DataGridProps) => {
  const [localModel, setLocalModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
    ...initialState?.pagination?.paginationModel,
  });
  const isServerPaginated = paginationMode === 'server';
  const total = isServerPaginated ? Math.max(rowCount, 0) : rows.length;
  const { page: requestedPage, pageSize } = paginationModel ?? localModel;
  const lastPage = pageSize > 0 ? Math.max(Math.ceil(total / pageSize) - 1, 0) : 0;
  const page = Math.min(requestedPage, lastPage);
  const visibleRows = isServerPaginated || pageSize < 0 ? rows : rows.slice(page * pageSize, (page + 1) * pageSize);

  const changePage = (model: GridPaginationModel) => {
    setLocalModel(model);
    onPaginationModelChange?.(model, { reason: undefined } as never);
  };

  return { total, page, pageSize, visibleRows, changePage };
};

/** The checkboxes of the cards, or null when the grid has none. */
const getCardSelection = (
  { checkboxSelection, rowSelectionModel, onRowSelectionModelChange, isRowSelectable }: DataGridProps,
  visibleRows: readonly GridValidRowModel[],
  idOf: IdOfRow,
) => {
  if (!checkboxSelection) return null;

  const selectedIds: ReadonlySet<GridRowId> =
    rowSelectionModel?.type === 'include' ? rowSelectionModel.ids : NO_SELECTION;
  const changeSelection = (ids: Set<GridRowId>) =>
    onRowSelectionModelChange?.({ type: 'include', ids } as never, { reason: 'click' } as never);
  const isSelectable = (row: GridValidRowModel) => isRowSelectable?.({ id: idOf(row), row } as never) !== false;
  const selectableIds = visibleRows.filter(isSelectable).map(idOf);
  const selectedCount = selectableIds.filter((id) => selectedIds.has(id)).length;
  const selectableCount = selectableIds.length;

  return {
    selectedIds,
    isSelectable,
    selectableCount,
    selectedCount,
    toggleRow: (id: GridRowId) => {
      const next = new Set(selectedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      changeSelection(next);
    },
    togglePage: () => {
      const next = new Set(selectedIds);
      if (selectedCount === selectableCount) selectableIds.forEach((id) => next.delete(id));
      else selectableIds.forEach((id) => next.add(id));
      changeSelection(next);
    },
  };
};

type CardSelection = NonNullable<ReturnType<typeof getCardSelection>>;

const getCardLayout = (columns: DataGridProps['columns']) => {
  const action = columns.find(isActionColumn);
  // The card is titled by the person or thing it is about, when a column holds that name
  const title = columns.find((column) => column.field === 'fullName') ?? columns.find(studentNameOf) ?? columns[0];

  return { action, title, details: columns.filter((column) => column !== action && column !== title) };
};

const PageSelection = ({ selection }: { selection: CardSelection }) => {
  const { selectableCount, selectedCount } = selection;
  const isAllSelected = selectableCount > 0 && selectedCount === selectableCount;

  return (
    <Stack
      direction='row'
      sx={{ alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 3 }, py: 1, borderTop: 1, borderColor: 'divider' }}
    >
      <Checkbox
        size='small'
        sx={{ p: 1 }}
        checked={isAllSelected}
        indeterminate={selectedCount > 0 && !isAllSelected}
        disabled={selectableCount === 0}
        onChange={selection.togglePage}
        slotProps={{ input: { 'aria-label': 'เลือกทุกแถวในหน้านี้' } }}
      />
      <Typography variant='body2'>เลือกทุกแถวในหน้านี้</Typography>
    </Stack>
  );
};

interface RowCardProps {
  id: GridRowId;
  row: GridValidRowModel;
  titleId: string;
  layout: ReturnType<typeof getCardLayout>;
  selection: CardSelection | null;
}

const RowCard = ({ id, row, titleId, layout, selection }: RowCardProps) => (
  <Box
    component='li'
    data-row-id={id}
    sx={{
      display: 'grid',
      gridTemplateColumns: {
        xs: selection ? 'auto minmax(0, 1fr)' : 'minmax(0, 1fr)',
        sm: selection ? 'auto minmax(0, 1fr) auto' : 'minmax(0, 1fr) auto',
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
    {selection && (
      <Checkbox
        size='small'
        sx={{ p: 1 }}
        checked={selection.selectedIds.has(id)}
        disabled={!selection.isSelectable(row)}
        onChange={() => selection.toggleRow(id)}
        slotProps={{ input: { 'aria-labelledby': titleId } }}
      />
    )}
    <Box id={titleId} sx={{ minWidth: 0, fontWeight: 500 }}>
      {renderCell(layout.title, row, id)}
    </Box>
    {layout.details.length > 0 && (
      <Box
        component='dl'
        sx={{
          m: 0,
          mt: 1.5,
          gridColumn: selection ? '2 / -1' : '1 / -1',
          display: 'grid',
          columnGap: 3,
          rowGap: 1.5,
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(130px, 100%), 1fr))',
        }}
      >
        {layout.details.map((column) => (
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
    {layout.action && (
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
        {renderCell(layout.action, row, id)}
      </Box>
    )}
  </Box>
);

const LoadingCards = () => (
  <Box aria-busy sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 2 }}>
    <Skeleton variant='rounded' height={72} />
    <Skeleton variant='rounded' height={72} />
    <Skeleton variant='rounded' height={72} />
  </Box>
);

/** The narrow-screen form of a DataGrid: one list item per row, built from the same column definitions. */
const DataGridCards = (props: DataGridProps) => {
  const { rows = [], columns, getRowId, loading, slots, pageSizeOptions = [10, 25, 50] } = props;
  const listId = useId();
  const idOf: IdOfRow = (row) => (getRowId ? getRowId(row) : row.id);
  const { total, page, pageSize, visibleRows, changePage } = useCardPagination(props);
  const selection = getCardSelection(props, visibleRows, idOf);
  const layout = getCardLayout(columns);
  const NoRowsOverlay = slots?.noRowsOverlay;

  if (rows.length === 0) {
    if (loading) return <LoadingCards />;

    return (
      <Box sx={{ minHeight: 160, py: 6, display: 'grid', placeItems: 'center' }}>
        {NoRowsOverlay ? <NoRowsOverlay /> : <Typography variant='body2'>ไม่พบข้อมูล</Typography>}
      </Box>
    );
  }

  return (
    <Box aria-busy={loading || undefined} sx={{ opacity: loading ? 0.6 : 1 }}>
      {selection && <PageSelection selection={selection} />}
      <Box component='ul' sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {visibleRows.map((row) => {
          const id = idOf(row);

          return (
            <RowCard
              key={id}
              id={id}
              row={row}
              titleId={`${listId}-${String(id)}`}
              layout={layout}
              selection={selection}
            />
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
