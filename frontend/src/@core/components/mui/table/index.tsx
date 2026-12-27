import { styled } from '@mui/material/styles';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination } from '@mui/material';

// Styled TableContainer
export const TableContainerCustom = styled(TableContainer)<{ component?: React.ElementType }>(({ theme }) => ({
  flex: 1,
  borderRadius: 0,
  backgroundColor: theme.palette.background.paper,
  overflowX: 'auto',
  border: 'none',
  '& .MuiTable-root': {
    minWidth: 900,
  },
}));

// Styled Table
export const TableCustom = styled(Table)(() => ({
  borderCollapse: 'collapse',
  borderSpacing: 0,
}));

// Styled TableHead
export const TableHeadCustom = styled(TableHead)(() => ({
  display: 'table-header-group',
  borderCollapse: 'collapse',
  borderSpacing: 0,
}));

// Styled TableBody
export const TableBodyCustom = styled(TableBody)(() => ({
  display: 'table-row-group',
  borderCollapse: 'collapse',
  borderSpacing: 0,
}));

// Styled TableRow (Header)
export const TableHeaderRowCustom = styled(TableRow)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
}));

// Styled TableRow (Data)
export const TableRowCustom = styled(TableRow, {
  shouldForwardProp: (prop) => prop !== 'isInternship',
})<{ isInternship?: boolean }>(({ theme, isInternship }) => ({
  height: 28,
  backgroundColor: 'transparent',
  borderTop: 'none',
  borderLeft: 'none',
  borderRight: 'none',
  '&:hover': {
    backgroundColor: 'transparent',
    '& .MuiTableCell-root': {
      backgroundColor: 'transparent',
    },
  },
}));

// Styled TableCell (Header)
export const TableCellHeaderCustom = styled(TableCell)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  fontWeight: 600,
  fontSize: '0.75rem',
  color: theme.palette.text.primary,
  borderBottom: `1px solid ${theme.palette.divider}`,
  height: '54px',
  padding: '12px 16px',
}));

// Styled TableCell (Data)
export const TableCellCustom = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'isLastRow',
})<{ isLastRow?: boolean }>(({ theme, isLastRow }) => ({
  border: 'none',
  borderTop: 'none',
  borderLeft: 'none',
  borderRight: 'none',
  borderBottom: `1px dashed ${theme.palette.divider}`,
  padding: '4px 16px',
  fontSize: '0.875rem',
  fontWeight: 400,
  lineHeight: 1.43,
  ...(isLastRow && {
    borderBottom: 'none',
  }),
}));

// Styled TablePagination
export const TablePaginationCustom = styled(TablePagination)<{ component?: React.ElementType }>(({ theme }) => ({
  borderTop: 'none',
  borderTopColor: 'transparent',
  backgroundColor: theme.palette.background.paper,
  minHeight: '64px',
  width: '100%',
  overflow: 'auto',
  boxSizing: 'inherit',
  color: theme.palette.text.primary,
  fontSize: '0.875rem',
  '& .MuiTablePagination-root': {
    fontSize: '0.875rem',
    width: '100%',
    overflow: 'auto',
    boxSizing: 'inherit',
    color: theme.palette.text.primary,
  },
  '& .MuiTablePagination-selectLabel': {
    fontSize: '0.875rem',
  },
  '& .MuiTablePagination-displayedRows': {
    fontSize: '0.875rem',
  },
  '& .MuiTablePagination-select': {
    fontSize: '0.875rem',
  },
}));
