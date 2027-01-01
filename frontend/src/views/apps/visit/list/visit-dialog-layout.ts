export const visitDialogSlots = {
  paper: {
    sx: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: 'auto minmax(0, 1fr) auto',
      overflow: 'clip',
      '& > .MuiDialogContent-root': {
        minHeight: 0,
        overflowY: 'auto',
        overscrollBehavior: 'contain',
      },
    },
  },
} as const;
