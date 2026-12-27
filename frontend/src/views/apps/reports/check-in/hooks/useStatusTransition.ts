import { useEffect, useRef, useState } from 'react';

const STATUS_FEEDBACK_DURATION_MS = 200;
const STATUS_SETTLE_DURATION_MS = 200;

export interface StatusTransition {
  studentId: string;
  status: string;
}

/** Shows a chosen status for a moment before `onCommit` applies it. One student at a time. */
export const useStatusTransition = () => {
  const [transition, setTransition] = useState<StatusTransition | null>(null);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (commitTimerRef.current) clearTimeout(commitTimerRef.current);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, []);

  const startTransition = (next: StatusTransition, onCommit: () => void) => {
    if (transition) return;
    setTransition(next);
    commitTimerRef.current = setTimeout(() => {
      onCommit();
      commitTimerRef.current = null;
      settleTimerRef.current = setTimeout(() => {
        setTransition(null);
        settleTimerRef.current = null;
      }, STATUS_SETTLE_DURATION_MS);
    }, STATUS_FEEDBACK_DURATION_MS);
  };

  return { transition, startTransition };
};
