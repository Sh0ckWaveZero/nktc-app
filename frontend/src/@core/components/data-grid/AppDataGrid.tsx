'use client';

import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha, styled, type Theme } from '@mui/material/styles';
import { DataGrid, type DataGridProps } from '@mui/x-data-grid';

import DataGridCards from './DataGridCards';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  border: 0,
  '& .MuiDataGrid-row': {
    maxHeight: 'none !important',
    transition: 'background-color 180ms ease',
    '&:hover': {
      backgroundColor: alpha(theme.palette.primary.main, 0.04),
    },
  },
  '& .MuiDataGrid-columnHeaders': {
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
    borderTop: `1px solid ${alpha(theme.palette.primary.main, 0.08)}`,
    borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.08)}`,
  },
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: FONT_WEIGHTS.bold,
    color: theme.palette.text.primary,
    fontSize: TYPE_SCALE.tableHeader.size,
  },
  '& .MuiDataGrid-cell': {
    display: 'flex',
    alignItems: 'center',
    lineHeight: 'unset !important',
    maxHeight: 'none !important',
    overflow: 'visible',
    whiteSpace: 'normal',
    wordWrap: 'break-word',
  },
  '& .MuiDataGrid-renderingZone': {
    maxHeight: 'none !important',
  },
  '& .MuiDataGrid-footerContainer': {
    borderTop: `1px solid ${alpha(theme.palette.primary.main, 0.08)}`,
    backgroundColor: alpha(theme.palette.background.paper, 0.7),
    paddingRight: theme.spacing(2),
    [theme.breakpoints.up('sm')]: { paddingRight: theme.spacing(2.5) },
  },
  // Last-column padding — covers "actions" (list pages) and "action" (report pages)
  '& .MuiDataGrid-columnHeader[data-field="actions"], & .MuiDataGrid-columnHeader[data-field="action"]': {
    paddingRight: theme.spacing(2),
    [theme.breakpoints.up('sm')]: { paddingRight: theme.spacing(2.5) },
  },
  '& .MuiDataGrid-cell[data-field="actions"], & .MuiDataGrid-cell[data-field="action"]': {
    paddingRight: theme.spacing(3),
    [theme.breakpoints.up('sm')]: { paddingRight: theme.spacing(4) },
    [theme.breakpoints.up('lg')]: { paddingRight: theme.spacing(5) },
  },
}));

/**
 * Project-standard DataGrid with consistent visual styles.
 * Below the md breakpoint the same columns render as a list, so no column is hidden off screen.
 *
 * Usage:
 *   import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
 *
 * To add first-column padding (px 2/2.5 responsive), extend per page:
 *   const StyledDataGrid = styled(AppDataGrid)(({ theme }) => ({
 *     '& .MuiDataGrid-columnHeader[data-field="<firstField>"]': {
 *       paddingLeft: theme.spacing(2),
 *       [theme.breakpoints.up('sm')]: { paddingLeft: theme.spacing(2.5) },
 *     },
 *     '& .MuiDataGrid-cell[data-field="<firstField>"]': {
 *       paddingLeft: theme.spacing(2),
 *       [theme.breakpoints.up('sm')]: { paddingLeft: theme.spacing(2.5) },
 *     },
 *   }));
 *
 * Last column named "actions" or "action" gets paddingRight automatically.
 */
const AppDataGrid = (props: DataGridProps) => {
  const isCompact = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'), { noSsr: true });

  return isCompact ? <DataGridCards {...props} /> : <StyledDataGrid {...props} />;
};

export default AppDataGrid;
