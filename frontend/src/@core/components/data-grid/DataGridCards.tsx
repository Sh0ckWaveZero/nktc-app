'use client';

import { Fragment, useId, useState } from 'react';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Checkbox from '@mui/material/Checkbox';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type {
  DataGridProps,
  GridColDef,
  GridColumnHeaderParams,
  GridPaginationModel,
  GridRenderCellParams,
  GridRowId,
  GridValidRowModel,
} from '@mui/x-data-grid';

import { APP_BAR_HEIGHT, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { RowActionsInlineContext } from '@/@core/components/data-grid/row-actions';
import DetailPanel from './DetailPanel';
import TablePager from './TablePager';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

/** The columns a card shows, by field. Anything left out falls back to a guess from the field names. */
export interface CardLayout {
  title?: string;
  /** Shown under the title, separated by dots. An empty list shows none. */
  subtitle?: string[];
  /** Before the title, such as a rank */
  leading?: string;
  /** At the end of the card, such as a status. Use the action column when the action is the point of the page. */
  trailing?: string;
  /** Always in reach on the card, side by side under the title, for controls a page is worked with */
  inline?: string[];
  /** Runs on tap in place of the side panel, for a page with its own detail dialog */
  onOpenRow?: (id: GridRowId) => void;
}

const frameSx = {
  border: 1,
  borderColor: 'divider',
  borderRadius: 'var(--shape-surface, 8px)',
  bgcolor: 'background.paper',
} as const;

// The whole card is one button behind its content, so the content lets the tap through
const tapThroughSx = { position: 'relative', pointerEvents: 'none' } as const;

const inlineGridSx = (count: number) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
  alignItems: 'center',
});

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

const SUBTITLE_LIMIT = 2;

const pickColumns = (columns: GridColDef[], fields: string[]) =>
  fields.flatMap((field) => columns.find((column) => column.field === field) ?? []);

const getCardColumns = (columns: GridColDef[], card: CardLayout = {}) => {
  const action = columns.find(isActionColumn);
  // The card is titled by the person or thing it is about, when a column holds that name
  const title =
    columns.find((column) => column.field === card.title) ??
    columns.find((column) => column.field === 'fullName') ??
    columns.find(studentNameOf) ??
    columns[0];
  const leading = columns.find((column) => column.field === card.leading);
  const trailing = columns.find((column) =>
    card.trailing === undefined ? /status$/i.test(column.field) : column.field === card.trailing,
  );
  const inline = pickColumns(columns, card.inline ?? []);
  const details = columns.filter((column) => column !== action && column !== title);
  const candidates = details.filter((column) => column !== leading && column !== trailing);
  const identifying = candidates.filter((column) => /studentId|classroom/i.test(column.field)).slice(0, SUBTITLE_LIMIT);
  const subtitle = card.subtitle
    ? pickColumns(columns, card.subtitle)
    : identifying.length > 0
      ? identifying
      : candidates.slice(0, 1);
  const shown = new Set([title, leading, trailing, ...subtitle, ...inline]);

  return {
    action,
    title,
    leading,
    trailing,
    details,
    subtitle,
    inline,
    hasMore: details.some((column) => !shown.has(column)) || Boolean(action && action !== trailing),
  };
};

type CardColumns = ReturnType<typeof getCardColumns>;

const PageSelection = ({ selection }: { selection: CardSelection }) => {
  const { selectableCount, selectedCount } = selection;
  const isAllSelected = selectableCount > 0 && selectedCount === selectableCount;

  return (
    <Stack direction='row' sx={{ alignItems: 'center', gap: 3, px: 4, pb: 2 }}>
      <Checkbox
        size='small'
        sx={{ p: 1, ml: -1 }}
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

/** The headers of the inline columns, which stay in view while the cards scroll. */
const InlineHeader = ({ columns }: { columns: GridColDef[] }) => (
  <Box
    sx={{
      ...frameSx,
      ...inlineGridSx(columns.length),
      position: 'sticky',
      top: APP_BAR_HEIGHT.mobile,
      zIndex: 2,
      px: 2,
      mb: 3,
      bgcolor: 'customColors.tableHeaderBg',
      fontSize: TYPE_SCALE.label.size,
    }}
  >
    {columns.map((column) => (
      <Box key={column.field} sx={{ minWidth: 0, textAlign: 'center' }}>
        {column.renderHeader?.({ field: column.field, colDef: column } as GridColumnHeaderParams) ?? column.headerName}
      </Box>
    ))}
  </Box>
);

interface RowCardProps {
  id: GridRowId;
  row: GridValidRowModel;
  titleId: string;
  layout: CardColumns;
  selection: CardSelection | null;
  onOpen: () => void;
}

const RowCard = ({ id, row, titleId, layout, selection, onOpen }: RowCardProps) => {
  const { title, subtitle, inline, leading, trailing, action, hasMore } = layout;

  return (
    <Box
      component='li'
      data-row-id={id}
      sx={{
        ...frameSx,
        position: 'relative',
        display: 'flex',
        flexWrap: inline.length > 0 ? 'wrap' : 'nowrap',
        alignItems: 'center',
        gap: 3,
        px: 4,
        py: 3,
        minHeight: 64,
        '&:has(> .MuiButtonBase-root:hover)': { bgcolor: 'action.hover' },
      }}
    >
      {hasMore && (
        <ButtonBase
          aria-labelledby={titleId}
          aria-haspopup='dialog'
          onClick={onOpen}
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            '&:focus-visible': { outline: '2px solid', outlineColor: 'text.primary', outlineOffset: -2 },
          }}
        />
      )}
      {selection && (
        <Checkbox
          size='small'
          sx={{ p: 1, ml: -1 }}
          checked={selection.selectedIds.has(id)}
          disabled={!selection.isSelectable(row)}
          onChange={() => selection.toggleRow(id)}
          slotProps={{ input: { 'aria-labelledby': titleId } }}
        />
      )}
      {leading && <Box sx={tapThroughSx}>{renderCell(leading, row, id)}</Box>}
      <Box sx={{ ...tapThroughSx, flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        <Box
          id={titleId}
          sx={{
            fontSize: TYPE_SCALE.bodyLarge.size,
            fontWeight: FONT_WEIGHTS.medium,
            color: 'text.primary',
            // A name cell with an avatar: line the subtitle up with the name, not with the picture
            '&:has(.MuiAvatar-root) + *': { paddingInlineStart: '59px' },
            // The same for a 36px icon tile
            '&:has(.MuiAvatar-rounded) + *': { paddingInlineStart: '48px' },
          }}
        >
          {renderCell(title, row, id)}
        </Box>
        {subtitle.length > 0 && (
          <Box
            sx={{
              mt: 0.5,
              fontSize: TYPE_SCALE.label.size,
              color: 'text.secondary',
              // Cells bring their own typography, and here they read as one line of plain text
              '& > span, & > span *': {
                display: 'inline',
                p: 0,
                fontSize: 'inherit',
                fontWeight: 'inherit',
                color: 'inherit',
                whiteSpace: 'normal',
              },
              '& > span + span': { marginInlineStart: 1 },
            }}
          >
            {subtitle.map((column) => (
              <span key={column.field}>{renderCell(column, row, id)}</span>
            ))}
          </Box>
        )}
      </Box>
      {trailing && (
        <Box sx={{ ...(trailing !== action && tapThroughSx), position: 'relative', flexShrink: 0, maxWidth: '50%' }}>
          {renderCell(trailing, row, id)}
        </Box>
      )}
      {inline.length > 0 && (
        <Box
          sx={{
            ...inlineGridSx(inline.length),
            position: 'relative',
            width: (theme) => `calc(100% + ${theme.spacing(4)})`,
            flexShrink: 0,
            mx: -2,
          }}
        >
          {inline.map((column) => (
            <Box key={column.field} sx={{ minWidth: 0 }}>
              {renderCell(column, row, id)}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

interface RowPanelProps {
  id: GridRowId;
  row: GridValidRowModel;
  layout: CardColumns;
}

/** Everything the table holds about one row, with its actions kept in reach at the bottom. */
const RowPanel = ({ id, row, layout }: RowPanelProps) => {
  const { action, title, trailing, details } = layout;
  const badge = trailing && trailing !== action && trailing !== title ? trailing : undefined;
  const rest = details.filter((column) => column !== badge);

  return (
    <>
      <DialogContent sx={{ overflowWrap: 'anywhere' }}>
        <Box sx={{ fontSize: TYPE_SCALE.bodyLarge.size, fontWeight: FONT_WEIGHTS.semibold }}>
          {renderCell(title, row, id)}
        </Box>
        {badge && <Box sx={{ mt: 2 }}>{renderCell(badge, row, id)}</Box>}
        {rest.length > 0 && (
          <Box
            component='dl'
            sx={{
              m: 0,
              mt: 5,
              display: 'grid',
              gridTemplateColumns: 'minmax(96px, 2fr) minmax(0, 3fr)',
              columnGap: 3,
              rowGap: 4,
              fontSize: TYPE_SCALE.body.size,
              '& dt': { color: 'text.secondary' },
              '& dd': { m: 0, minWidth: 0, color: 'text.primary' },
              // Cells are aligned for their column, here they all start at the same edge
              '& dd > *': { width: 'auto', justifyContent: 'flex-start', textAlign: 'start' },
            }}
          >
            {rest.map((column) => (
              <Fragment key={column.field}>
                <dt>{column.headerName}</dt>
                <dd>{renderCell(column, row, id)}</dd>
              </Fragment>
            ))}
          </Box>
        )}
      </DialogContent>
      {action && action !== trailing && (
        <DialogActions sx={{ px: 1, py: 2 }}>
          <RowActionsInlineContext.Provider value>{renderCell(action, row, id)}</RowActionsInlineContext.Provider>
        </DialogActions>
      )}
    </>
  );
};

const LoadingCards = () => (
  <Box aria-busy sx={{ display: 'grid', gap: 3 }}>
    <Skeleton variant='rounded' height={72} />
    <Skeleton variant='rounded' height={72} />
    <Skeleton variant='rounded' height={72} />
  </Box>
);

/** The narrow-screen form of a DataGrid: one card per row, built from the same column definitions. */
const DataGridCards = ({ card, ...props }: DataGridProps & { card?: CardLayout }) => {
  const { rows = [], columns, getRowId, loading, slots, pageSizeOptions } = props;
  const listId = useId();
  const idOf: IdOfRow = (row) => (getRowId ? getRowId(row) : row.id);
  const { total, page, pageSize, visibleRows, changePage } = useCardPagination(props);
  const selection = getCardSelection(props, visibleRows, idOf);
  const layout = getCardColumns([...columns], card);
  const [openId, setOpenId] = useState<GridRowId | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  // A row that was deleted or filtered away closes its panel
  const openRow = visibleRows.find((row) => idOf(row) === openId);
  const NoRowsOverlay = slots?.noRowsOverlay;

  if (rows.length === 0) {
    if (loading) return <LoadingCards />;

    return (
      <Box sx={{ ...frameSx, minHeight: 160, py: 6, display: 'grid', placeItems: 'center' }}>
        {NoRowsOverlay ? <NoRowsOverlay /> : <Typography variant='body2'>ไม่พบข้อมูล</Typography>}
      </Box>
    );
  }

  return (
    <Box aria-busy={loading || undefined} sx={{ opacity: loading ? 0.6 : 1 }}>
      {selection && <PageSelection selection={selection} />}
      {layout.inline.length > 0 && <InlineHeader columns={layout.inline} />}
      <Box component='ul' sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 3 }}>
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
              onOpen={() => {
                if (card?.onOpenRow) return card.onOpenRow(id);
                setOpenId(id);
                setIsPanelOpen(true);
              }}
            />
          );
        })}
      </Box>
      <TablePager
        page={page}
        pageSize={pageSize}
        total={total}
        pageSizeOptions={pageSizeOptions}
        onChange={changePage}
      />
      <DetailPanel id={`${listId}-panel`} open={isPanelOpen && Boolean(openRow)} onClose={() => setIsPanelOpen(false)}>
        {openRow && <RowPanel id={idOf(openRow)} row={openRow} layout={layout} />}
      </DetailPanel>
    </Box>
  );
};

export default DataGridCards;
