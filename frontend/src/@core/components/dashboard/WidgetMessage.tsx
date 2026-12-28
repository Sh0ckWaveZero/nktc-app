import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import type { BoxProps } from '@mui/material/Box';

interface WidgetMessageProps {
  tone: 'empty' | 'error';
  children: ReactNode;
  id?: string;
  sx?: BoxProps['sx'];
}

const WidgetMessage = ({ tone, children, id, sx }: WidgetMessageProps) => (
  <Typography
    id={id}
    component='p'
    role={tone === 'error' ? 'alert' : undefined}
    variant='body2'
    sx={[
      {
        textAlign: tone === 'empty' ? 'center' : 'left',
        color: tone === 'error' ? 'error.text' : 'text.secondary',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Typography>
);

export default WidgetMessage;
