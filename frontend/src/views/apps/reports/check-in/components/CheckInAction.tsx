'use client';

import { useState } from 'react';
import { Box, Typography } from '@mui/material';

import { TYPE_SCALE } from '@/@core/theme/tokens';

import ClearCheckInButton from './ClearCheckInButton';
import ResetCheckInButton from './ResetCheckInButton';
import ResetCheckInDialog from './ResetCheckInDialog';
import SaveCheckInButton from './SaveCheckInButton';

export interface DevelopmentReset {
  isResetting: boolean;
  onReset: () => void;
}

interface CheckInActionProps {
  canSave: boolean;
  /** How far the check-in is, shown beside the button on a phone. */
  progress: string;
  loading: boolean;
  hasSavedCheckIn: boolean;
  developmentReset?: DevelopmentReset;
  checkedCount: number;
  onClear: () => void;
  onSave: () => void;
}

/** Saves the check-in, or in development clears a saved one so it can be tried again. */
const CheckInAction = ({
  canSave,
  progress,
  loading,
  hasSavedCheckIn,
  developmentReset,
  checkedCount,
  onClear,
  onSave,
}: CheckInActionProps) => {
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  return (
    <>
      {!hasSavedCheckIn && (
        <Box
          id='checkin-save-bar'
          sx={(theme) => ({
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 2,
            // Stays in reach of the thumb however long the class is.
            [theme.breakpoints.down('md')]: {
              position: 'fixed',
              insetInline: 0,
              bottom: 0,
              zIndex: 'appBar',
              px: 4,
              pt: 3,
              pb: `calc(${theme.spacing(3)} + env(safe-area-inset-bottom))`,
              borderTop: 1,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            },
          })}
        >
          <Typography
            component='span'
            sx={{
              display: { md: 'none' },
              width: { xs: '100%', sm: 'auto' },
              mr: 'auto',
              fontSize: TYPE_SCALE.label.size,
              color: 'text.secondary',
            }}
          >
            {progress}
          </Typography>
          <ClearCheckInButton checkedCount={checkedCount} disabled={loading} onClear={onClear} />
          <SaveCheckInButton disabled={!canSave} loading={loading} onClick={onSave} />
        </Box>
      )}
      {hasSavedCheckIn && developmentReset && (
        <ResetCheckInButton isResetting={developmentReset.isResetting} onClick={() => setIsResetDialogOpen(true)} />
      )}
      {developmentReset && (
        <ResetCheckInDialog
          open={isResetDialogOpen}
          isResetting={developmentReset.isResetting}
          onClose={() => setIsResetDialogOpen(false)}
          onConfirm={() => {
            developmentReset.onReset();
            setIsResetDialogOpen(false);
          }}
        />
      )}
    </>
  );
};

export default CheckInAction;
