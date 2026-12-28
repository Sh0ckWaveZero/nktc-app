import Card from '@mui/material/Card';
import type { ReactNode } from 'react';
import type { CardProps } from '@mui/material/Card';

interface DashboardWidgetProps {
  id?: string;
  disablePadding?: boolean;
  sx?: CardProps['sx'];
  children: ReactNode;
}

const BASE_SX = { display: 'flex', flexDirection: 'column', height: '100%' } as const;
const PADDED_SX = { gap: 4, px: { xs: 4, sm: 5 }, py: { xs: 4, sm: 6 } } as const;
const FLAT_SX = { gap: 0 } as const;

const DashboardWidget = ({ id, disablePadding = false, sx, children }: DashboardWidgetProps) => (
  <Card id={id} sx={[BASE_SX, disablePadding ? FLAT_SX : PADDED_SX, ...(Array.isArray(sx) ? sx : [sx])]}>
    {children}
  </Card>
);

export default DashboardWidget;
