import type { SxProps, Theme } from '@mui/material/styles';

/**
 * For the container of an expandable report table. In a narrow container every row becomes a block:
 * the room on top, then two figures per line, each with the label its column has in `labels`.
 * The first label is the room column. The cells after it must follow the order of `labels`.
 */
export const stackedReportTable = (labels: readonly string[]): SxProps<Theme> => ({
  containerType: 'inline-size',
  '@container (max-width: 759.95px)': {
    '& table': { display: 'block', minWidth: 0 },
    '& tbody': { display: 'block' },
    // A table-header-group ignores `width`, so it has to become a block before it is clipped
    // `sx` turns a bare `1` into `100%`, so the size is spelled out
    '& thead': {
      display: 'block',
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
    },
    '& tbody tr': {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      alignItems: 'center',
      py: 2,
      borderBottom: 1,
      borderColor: 'divider',
    },
    '&& tbody :is(td, th)': { border: 0, px: 3, py: 1 },
    '& tbody th': { gridRow: 1, fontWeight: 600 },
    '& tbody td:first-of-type:has(> button)': { gridRow: 1, gridColumn: 2, textAlign: 'end' },
    '& tbody td:first-of-type:not(:has(> button))': { gridColumn: '1 / -1' },
    '& tbody td:not(:first-of-type)': { display: 'flex', justifyContent: 'space-between', gap: 2 },
    ...Object.fromEntries(
      labels
        .slice(1)
        .map((label, index) => [
          `& tbody td:nth-of-type(${index + 2})::before`,
          { content: JSON.stringify(label), color: 'text.secondary', fontWeight: 400 },
        ]),
    ),
    '& tbody tr:has(> td[colspan])': { display: 'block', p: 0 },
    '&& td[colspan]': { display: 'block', px: 0, backgroundColor: 'action.hover' },
  },
});
