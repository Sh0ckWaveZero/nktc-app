import { styled } from '@mui/material/styles';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination } from '@mui/material';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

/**
 * Set on the container of a check-in table. Its value is the number of status columns. In a narrow
 * container each row then becomes two lines: the student, and one checkbox per status under a sticky header.
 */
export const STATUS_COLUMNS_ATTRIBUTE = 'data-status-columns';

const NARROW_CONTAINER = '@container (max-width: 759.95px)';

// Styled TableContainer
export const TableContainerCustom = styled(TableContainer)<{ component?: React.ElementType }>(({ theme }) => ({
  flex: 1,
  borderRadius: 0,
  backgroundColor: theme.palette.background.paper,
  overflowX: 'auto',
  border: 'none',
  containerType: 'inline-size',
  '& .MuiTable-root': {
    minWidth: 760,
  },
  [NARROW_CONTAINER]: {
    '& .MuiTable-root': { minWidth: 0, display: 'block' },
    '& .MuiTableHead-root, & .MuiTableBody-root': { display: 'block' },
    '& .MuiTableRow-root': { display: 'grid', position: 'relative', height: 'auto' },
    '& .MuiTableBody-root .MuiTableRow-root': {
      paddingBlock: theme.spacing(2),
      borderBottom: `1px solid ${theme.palette.divider}`,
      '&:last-of-type': { borderBottom: 'none' },
    },
    '&& .MuiTableCell-root': { minWidth: 0, border: 'none', height: 'auto' },
    '&& .MuiTableBody-root .MuiTableCell-root:only-child': {
      gridColumn: '1 / -1',
      display: 'grid',
      placeItems: 'center',
      minHeight: 240,
    },

    [`&[${STATUS_COLUMNS_ATTRIBUTE}]`]: {
      overflowX: 'visible',
      '& .MuiTableRow-root': { gridTemplateColumns: 'repeat(var(--status-columns), minmax(0, 1fr))' },
      '& .MuiTableHead-root': { position: 'sticky', top: 0, zIndex: 2 },
      '& .MuiTableHead-root .MuiTableRow-root': { borderBottom: `1px solid ${theme.palette.divider}` },
      '&& .MuiTableCell-root': { textAlign: 'center', padding: theme.spacing(0.5, 0) },
      '&& .MuiTableCell-head:first-of-type, && .MuiTableCell-head:last-of-type': { display: 'none' },
      '&& .MuiTableCell-head > div': { flexDirection: 'column', justifyContent: 'center', gap: 0 },
      '&& .MuiTableCell-head p': { fontSize: TYPE_SCALE.tableHeader.size },
      '&& .MuiTableCell-body:first-of-type:not(:only-child)': {
        gridColumn: '1 / -1',
        textAlign: 'start',
        padding: theme.spacing(1, 26, 1, 3),
        '& p': { whiteSpace: 'normal' },
      },
      '&& .MuiTableCell-body:last-of-type:not(:only-child)': {
        position: 'absolute',
        top: theme.spacing(3),
        insetInlineEnd: theme.spacing(3),
      },
    },

    [`&:not([${STATUS_COLUMNS_ATTRIBUTE}])`]: {
      '& .MuiTableHead-root': {
        // A table-header-group ignores `width`, so it has to become a block before it is clipped
        // `sx` turns a bare `1` into `100%`, so the size is spelled out
        display: 'block',
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clipPath: 'inset(50%)',
      },
      '& .MuiTableRow-root': { gridTemplateColumns: 'minmax(0, 1fr)' },
      '&& .MuiTableCell-body': { padding: theme.spacing(1, 4) },
      '&& .MuiTableCell-body[data-label]': {
        display: 'grid',
        gridTemplateColumns: '7rem minmax(0, 1fr)',
        '&::before': { content: 'attr(data-label)', color: theme.palette.text.secondary },
      },
      '& .MuiTableCell-body > .MuiButton-root': { width: '100%', minHeight: 40 },
    },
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
})<{ isInternship?: boolean }>(() => ({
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
  fontWeight: FONT_WEIGHTS.semibold,
  fontSize: TYPE_SCALE.tableHeader.size,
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
  fontSize: TYPE_SCALE.body.size,
  fontWeight: FONT_WEIGHTS.regular,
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
  fontSize: TYPE_SCALE.body.size,
  '& .MuiTablePagination-root': {
    fontSize: TYPE_SCALE.body.size,
    width: '100%',
    overflow: 'auto',
    boxSizing: 'inherit',
    color: theme.palette.text.primary,
  },
  '& .MuiTablePagination-selectLabel': {
    fontSize: TYPE_SCALE.body.size,
  },
  '& .MuiTablePagination-displayedRows': {
    fontSize: TYPE_SCALE.body.size,
  },
  '& .MuiTablePagination-select': {
    fontSize: TYPE_SCALE.body.size,
  },
}));
