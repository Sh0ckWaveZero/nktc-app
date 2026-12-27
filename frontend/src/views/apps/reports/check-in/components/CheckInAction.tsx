'use client';

import { useState } from 'react';

import ResetCheckInButton from './ResetCheckInButton';
import ResetCheckInDialog from './ResetCheckInDialog';
import SaveCheckInButton from './SaveCheckInButton';

export interface DevelopmentReset {
  isResetting: boolean;
  onReset: () => void;
}

interface CheckInActionProps {
  isMobile: boolean;
  size: 'small' | 'medium';
  height: string;
  canSave: boolean;
  loading: boolean;
  hasSavedCheckIn: boolean;
  developmentReset?: DevelopmentReset;
  onSave: () => void;
}

/** Saves the check-in, or in development clears a saved one so it can be tried again. */
const CheckInAction = ({
  isMobile,
  size,
  height,
  canSave,
  loading,
  hasSavedCheckIn,
  developmentReset,
  onSave,
}: CheckInActionProps) => {
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const layout = { isMobile, size, height, width: isMobile ? '100%' : '11rem' };

  return (
    <>
      {!hasSavedCheckIn && <SaveCheckInButton {...layout} disabled={!canSave} loading={loading} onClick={onSave} />}
      {hasSavedCheckIn && developmentReset && (
        <ResetCheckInButton
          {...layout}
          isResetting={developmentReset.isResetting}
          onClick={() => setIsResetDialogOpen(true)}
        />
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
