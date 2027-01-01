'use client';

import Box from '@mui/material/Box';

import CollegeLogo from '@/@core/components/college-logo';

import type { ReactElement } from 'react';

import styles from './spinner.module.css';

interface SpinnerProps {
  compact?: boolean;
}

/** แสดงสถานะ loading เต็มหน้าจอหรือในพื้นที่ย่อยด้วยโลโก้ของวิทยาลัย */
const FallbackSpinner = ({ compact = false }: SpinnerProps): ReactElement => {
  return (
    <Box
      className={styles.loader}
      role='status'
      aria-label='กำลังโหลด'
      data-compact={compact}
    >
      <CollegeLogo variant='loading' />
    </Box>
  );
};

export default FallbackSpinner;
