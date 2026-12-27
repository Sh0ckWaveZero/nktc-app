import type { ReactNode } from 'react';
import Typography from '@mui/material/Typography';

const VisitSectionTitle = ({ children }: { children: ReactNode }) => (
  <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 500 }}>
    {children}
  </Typography>
);

export default VisitSectionTitle;
