import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface WidgetHeaderProps {
  id?: string;
  title: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  disablePadding?: boolean;
}

const WidgetHeader = ({ id, title, icon, action, disablePadding = false }: WidgetHeaderProps) => (
  <Stack
    direction='row'
    sx={{
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      columnGap: 2,
      ...(disablePadding && { px: { xs: 4, sm: 5 }, pt: { xs: 4, sm: 6 } }),
    }}
  >
    <Stack direction='row' sx={{ alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      {icon && (
        <Box aria-hidden sx={{ display: 'flex', color: 'primary.text', fontSize: '1.125rem' }}>
          {icon}
        </Box>
      )}
      <Typography id={id} component='h2' variant='h6' sx={{ lineHeight: 1.4 }}>
        {title}
      </Typography>
    </Stack>
    {action && (
      <Box sx={{ mt: -1, mr: -1 }}>
        {action}
      </Box>
    )}
  </Stack>
);

export default WidgetHeader;
