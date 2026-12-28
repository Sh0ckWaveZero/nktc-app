'use client';

import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Close } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

interface DetailPanelProps {
  id: string;
  open: boolean;
  title?: string;
  children: ReactNode;
  onClose: () => void;
}

/** The panel that slides in from the right with the details of one row. */
const DetailPanel = ({ id, open, title = 'รายละเอียด', children, onClose }: DetailPanelProps) => (
  <Drawer
    id={id}
    anchor='right'
    open={open}
    onClose={onClose}
    slotProps={{
      paper: {
        role: 'dialog',
        'aria-modal': true,
        'aria-labelledby': `${id}-title`,
        sx: { width: 'min(85vw, 400px)', display: 'flex', flexDirection: 'column' },
      },
      backdrop: { sx: { backdropFilter: 'blur(4px)' } },
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pl: 4,
        pr: 2,
        py: 2,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography
        id={`${id}-title`}
        component='h2'
        sx={{ fontSize: TYPE_SCALE.bodyLarge.size, fontWeight: FONT_WEIGHTS.medium }}
      >
        {title}
      </Typography>
      <IconButton id={`${id}-close`} aria-label='ปิดรายละเอียด' onClick={onClose} sx={{ width: 44, height: 44 }}>
        <Close sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
    {children}
  </Drawer>
);

export default DetailPanel;
