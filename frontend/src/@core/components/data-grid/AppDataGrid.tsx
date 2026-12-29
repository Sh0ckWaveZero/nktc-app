'use client';

import type { ComponentProps, CSSProperties } from 'react';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, type Theme } from '@mui/material/styles';
import { DataGrid, type DataGridProps } from '@mui/x-data-grid';

import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { ArrowDown, ArrowUp, ChevronsUpDown } from '@/@core/components/icon/lucide';
import { CONTROL_DENSITY, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import DataGridCards, { type CardLayout } from './DataGridCards';
import { DEFAULT_PAGE_SIZE_OPTIONS } from './page-size-options';
import { GridPager } from './TablePager';
import useFillHeight from './use-fill-height';
import GridCheckbox from './GridCheckbox';

const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  '--DataGrid-rowBorderColor': theme.palette.divider,
  '--DataGrid-overlayHeight': '220px',
  border: 0,
  backgroundColor: 'transparent',
  // The frame is drawn around the rows only, so the pager sits below it on the page background.
  '& .MuiDataGrid-main': {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 'var(--shape-surface, 8px)',
    backgroundColor: theme.palette.background.paper,
  },
  '& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeader, & .MuiDataGrid-columnHeaders .MuiDataGrid-filler, & .MuiDataGrid-row--borderBottom':
    { backgroundColor: theme.palette.customColors.tableHeaderBg },
  // The theme fixes the header height, so a page that asks for a taller header needs this to get it
  '&& .MuiDataGrid-columnHeaders': {
    minHeight: 'var(--app-grid-header-height) !important',
    maxHeight: 'var(--app-grid-header-height) !important',
  },
  '&& .MuiDataGrid-columnHeader': { height: 'var(--app-grid-header-height)' },
  '& .MuiDataGrid-columnSeparator': { visibility: 'hidden' },
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: FONT_WEIGHTS.medium,
    color: theme.palette.text.primary,
    fontSize: TYPE_SCALE.label.size,
    letterSpacing: 0,
    textTransform: 'none',
  },
  // A sortable column always shows its icon, not only on hover.
  '& .MuiDataGrid-columnHeader--sortable .MuiDataGrid-iconButtonContainer': { visibility: 'visible', width: 'auto' },
  '&& .MuiDataGrid-columnHeader--sortable .MuiDataGrid-sortButton, && .MuiDataGrid-columnHeader--sortable:not(.MuiDataGrid-columnHeader--sorted) .MuiDataGrid-sortButton':
    { opacity: 1, padding: theme.spacing(1), backgroundColor: 'transparent' },
  '& .MuiDataGrid-sortIcon': { fontSize: 14 },
  '& .MuiDataGrid-row': {
    maxHeight: 'none !important',
    '&:hover': { backgroundColor: theme.palette.action.hover },
  },
  '& .MuiDataGrid-cell': {
    display: 'flex',
    alignItems: 'center',
    fontSize: TYPE_SCALE.body.size,
    lineHeight: 'unset !important',
    maxHeight: 'none !important',
    overflow: 'visible',
    whiteSpace: 'normal',
    wordWrap: 'break-word',
  },
  '&& .MuiDataGrid-cell .MuiAvatar-root': { width: 32, height: 32, fontSize: TYPE_SCALE.label.size },
  // The theme hides the focus ring of a cell, which leaves keyboard users without a position.
  '&& .MuiDataGrid-cell:focus-visible, && .MuiDataGrid-columnHeader:focus-visible': {
    outline: `2px solid ${theme.palette.text.primary}`,
    outlineOffset: -2,
  },
  '&& .MuiDataGrid-columnHeader[aria-colindex="1"]:not(.MuiDataGrid-columnHeaderCheckbox), && .MuiDataGrid-cell[data-colindex="0"]:not(.MuiDataGrid-cellCheckbox)':
    { paddingLeft: theme.spacing(4) },
  '&& .MuiDataGrid-columnHeader--last, && .MuiDataGrid-row > .MuiDataGrid-cell:nth-last-of-type(1 of .MuiDataGrid-cell:not(.MuiDataGrid-cellEmpty))':
    { paddingRight: theme.spacing(4) },
  '& .MuiDataGrid-footerContainer': { borderTop: 0, backgroundColor: 'transparent' },
}));

// DataGrid also hands its sort icons a sortingOrder, which would otherwise reach the svg element
const withoutSortingOrder = (Icon: typeof ArrowUp) => {
  const SortIcon = ({
    sortingOrder: _sortingOrder,
    ...props
  }: ComponentProps<typeof ArrowUp> & { sortingOrder?: unknown }) => <Icon {...props} />;

  return SortIcon;
};

const DEFAULT_SLOTS: DataGridProps['slots'] = {
  baseCheckbox: GridCheckbox,
  noRowsOverlay: CustomNoRowsOverlay,
  pagination: GridPager,
  columnUnsortedIcon: withoutSortingOrder(ChevronsUpDown),
  columnSortedAscendingIcon: withoutSortingOrder(ArrowUp),
  columnSortedDescendingIcon: withoutSortingOrder(ArrowDown),
};

const getAutoRowHeight = () => 'auto' as const;

// Space moves the grid down a page, which would stop it from pressing the checkbox or button that has the focus
const keepSpaceForControls: DataGridProps['onCellKeyDown'] = (_params, event) => {
  if (event.key === ' ' && event.target !== event.currentTarget) event.defaultMuiPrevented = true;
};

export type AppDataGridProps = DataGridProps & {
  /** Which columns a narrow-screen card shows. The rest are in the panel that opens on tap. */
  card?: CardLayout;
  /** Keeps the table on narrow screens. Only for a table small enough to fit a phone. */
  disableCards?: boolean;
  /**
   * For the main table of a page: it grows with its rows up to the bottom of the screen, then the rows scroll
   * under a fixed header. Do not combine it with autoHeight, and use it for one table per page.
   */
  fillHeight?: boolean;
};

/**
 * The one table of the project: frame, header, rows, sorting icons, empty state and pager all come from here.
 * It draws its own frame, so do not wrap it in a Card.
 * Below the md breakpoint every row is a card, and a tap opens a side panel with all columns and the row actions.
 *
 * A page passes only what differs. Every DataGrid prop is accepted and wins over the default,
 * `slots` are merged with the defaults, and `sx` is applied on top of the shared style:
 *   <AppDataGrid rows={rows} columns={columns} sx={{ '& .MuiDataGrid-cell': { py: 1 } }} />
 */
const AppDataGrid = ({ slots, card, disableCards = false, fillHeight = false, ...props }: AppDataGridProps) => {
  const isCompact = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true });
  const showsCards = isCompact && !disableCards;
  const { ref: fillRef, maxHeight } = useFillHeight(fillHeight && !showsCards);
  const gridProps: DataGridProps = {
    disableColumnMenu: true,
    disableRowSelectionOnClick: !props.checkboxSelection,
    getRowHeight: getAutoRowHeight,
    columnHeaderHeight: CONTROL_DENSITY.table.header,
    onCellKeyDown: keepSpaceForControls,
    pageSizeOptions: DEFAULT_PAGE_SIZE_OPTIONS,
    // A page holds 100 rows at most. Drawing them all keeps find-in-page and printing complete.
    disableVirtualization: fillHeight,
    ...props,
    slots: { ...DEFAULT_SLOTS, ...slots },
  };

  if (showsCards) return <DataGridCards {...gridProps} card={card} />;

  const headerHeight = { '--app-grid-header-height': `${gridProps.columnHeaderHeight}px` } as CSSProperties;

  const grid = <StyledDataGrid {...gridProps} style={{ ...headerHeight, ...gridProps.style }} />;

  if (!fillHeight) return grid;

  return (
    <Box
      ref={fillRef}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        maxHeight,
        // A row that does not fit on a sheet moves to the next one, which pushes the last rows past the measured height.
        '@media print': {
          maxHeight: 'none',
          '& .MuiDataGrid-root, & .MuiDataGrid-main, & .MuiDataGrid-virtualScroller': {
            display: 'block',
            height: 'auto',
            overflow: 'visible',
          },
          '& .MuiDataGrid-virtualScrollerContent': { height: 'auto !important', flexBasis: 'auto !important' },
          '& .MuiDataGrid-virtualScrollerRenderZone': { position: 'static', transform: 'none !important' },
        },
      }}
    >
      {grid}
    </Box>
  );
};

export default AppDataGrid;
