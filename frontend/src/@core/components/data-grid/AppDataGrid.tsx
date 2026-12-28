'use client';

import type { ComponentProps } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, type Theme } from '@mui/material/styles';
import { DataGrid, type DataGridProps } from '@mui/x-data-grid';

import CustomNoRowsOverlay from '@/@core/components/check-in/CustomNoRowsOverlay';
import { ArrowDown, ArrowUp, ChevronsUpDown } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import DataGridCards, { type CardLayout } from './DataGridCards';
import { DEFAULT_PAGE_SIZE_OPTIONS, GridPager } from './TablePager';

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
  noRowsOverlay: CustomNoRowsOverlay,
  pagination: GridPager,
  columnUnsortedIcon: withoutSortingOrder(ChevronsUpDown),
  columnSortedAscendingIcon: withoutSortingOrder(ArrowUp),
  columnSortedDescendingIcon: withoutSortingOrder(ArrowDown),
};

const getAutoRowHeight = () => 'auto' as const;

export type AppDataGridProps = DataGridProps & {
  /** Which columns a narrow-screen card shows. The rest are in the panel that opens on tap. */
  card?: CardLayout;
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
const AppDataGrid = ({ slots, card, ...props }: AppDataGridProps) => {
  const isCompact = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true });
  const gridProps: DataGridProps = {
    disableColumnMenu: true,
    disableRowSelectionOnClick: !props.checkboxSelection,
    getRowHeight: getAutoRowHeight,
    pageSizeOptions: DEFAULT_PAGE_SIZE_OPTIONS,
    ...props,
    slots: { ...DEFAULT_SLOTS, ...slots },
  };

  return isCompact ? <DataGridCards {...gridProps} card={card} /> : <StyledDataGrid {...gridProps} />;
};

export default AppDataGrid;
