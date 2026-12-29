import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

interface VisitMapFrameProps {
  id: string;
  embedUrl: string | null;
  /** Fills the same space while there is no location. */
  emptyText: ReactNode;
}

const VisitMapFrame = ({ id, embedUrl, emptyText }: VisitMapFrameProps) => (
  <Box
    sx={{
      display: 'grid',
      height: { xs: 200, md: 260 },
      border: 1,
      borderStyle: embedUrl ? 'solid' : 'dashed',
      borderColor: 'divider',
      borderRadius: SHAPE_TOKENS.surface,
      overflow: 'hidden',
    }}
  >
    {embedUrl ? (
      <Box
        id={id}
        component='iframe'
        title='แผนที่บ้านนักเรียน'
        src={embedUrl}
        loading='lazy'
        referrerPolicy='no-referrer-when-downgrade'
        sx={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    ) : (
      <Box
        sx={{
          placeSelf: 'center',
          p: 4,
          textAlign: 'center',
          fontSize: TYPE_SCALE.label.size,
          color: 'text.secondary',
        }}
      >
        {emptyText}
      </Box>
    )}
  </Box>
);

export default VisitMapFrame;
