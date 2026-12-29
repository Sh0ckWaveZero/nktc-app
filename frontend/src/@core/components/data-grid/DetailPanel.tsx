'use client';

import type { ReactNode } from 'react';
import Drawer from '@mui/material/Drawer';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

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
    }}
  >
    <AppDialogTitle id={`${id}-title`} title={title} onClose={onClose} closeId={`${id}-close`} />
    {children}
  </Drawer>
);

export default DetailPanel;
