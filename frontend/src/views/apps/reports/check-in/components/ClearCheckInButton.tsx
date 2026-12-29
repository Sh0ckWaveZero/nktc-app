'use client';

import { useState } from 'react';
import Button from '@mui/material/Button';

import { ConfirmDialog } from '@/@core/components/dialogs';
import { RestartAltOutlined } from '@/@core/components/icon/lucide';

interface ClearCheckInButtonProps {
  /** Students that lose their status. */
  checkedCount: number;
  disabled: boolean;
  onClear: () => void;
}

/** Asks first, as it sits beside the save button and undoes the whole class. */
const ClearCheckInButton = ({ checkedCount, disabled, onClear }: ClearCheckInButtonProps) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <Button
        id='checkin-clear-button'
        variant='outlined'
        color='inherit'
        size='small'
        startIcon={<RestartAltOutlined />}
        disabled={disabled || checkedCount === 0}
        onClick={() => setIsConfirmOpen(true)}
        sx={{ minHeight: { xs: 44, md: 36 }, whiteSpace: 'nowrap' }}
      >
        ล้างที่เลือก
      </Button>
      <ConfirmDialog
        open={isConfirmOpen}
        options={{
          title: 'ล้างสถานะที่เลือกไว้?',
          message: `สถานะของนักเรียน ${checkedCount} คนที่เลือกไว้จะถูกล้าง และต้องเช็คชื่อใหม่`,
          severity: 'warning',
          confirmText: 'ล้างที่เลือก',
        }}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          onClear();
          setIsConfirmOpen(false);
        }}
      />
    </>
  );
};

export default ClearCheckInButton;
