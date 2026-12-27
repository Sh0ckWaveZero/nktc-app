import type { Theme } from '@mui/material/styles';
import { CONTROL_DENSITY, TYPE_SCALE } from '@/@core/theme/tokens';

const select = (theme: Theme) => ({
  MuiSelect: {
    styleOverrides: {
      select: {
        minWidth: '6rem !important',
        minHeight: CONTROL_DENSITY.field.regular,
        paddingTop: theme.spacing(1),
        paddingBottom: theme.spacing(1),
        fontFamily: theme.typography.fontFamily,
        fontSize: TYPE_SCALE.body.size,
        [theme.breakpoints.down('sm')]: { minHeight: CONTROL_DENSITY.field.mobile, fontSize: '1rem' },
        '&.MuiTablePagination-select': { minWidth: '1.5rem !important', minHeight: 'auto' },
      },
    },
  },
});

export default select;
