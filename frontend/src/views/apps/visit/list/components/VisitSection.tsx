import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

interface VisitSectionProps {
  id: string;
  title: string;
  /** Beside the title, such as a link or a count. */
  action?: ReactNode;
  children: ReactNode;
}

/** A titled part of the visit dialogs, in line with the dialog title. */
const VisitSection = ({ id, title, action, children }: VisitSectionProps) => (
  <Box id={id} component='section' aria-labelledby={`${id}-title`}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 36, mb: 2 }}>
      <Typography
        id={`${id}-title`}
        component='h3'
        sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.semibold, color: 'text.primary' }}
      >
        {title}
      </Typography>
      {action}
    </Box>
    {children}
  </Box>
);

export default VisitSection;
