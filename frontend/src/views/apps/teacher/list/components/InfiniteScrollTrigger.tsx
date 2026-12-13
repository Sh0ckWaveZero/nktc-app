'use client';

import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';

interface InfiniteScrollTriggerProps {
  onLoadMore: () => void;
  itemCount: number;
}

const InfiniteScrollTrigger = ({ onLoadMore, itemCount }: InfiniteScrollTriggerProps) => {
  const triggerRef = useRef<HTMLDivElement | null>(null);

  // The observer reports once per observe(), so re-observing after each page keeps loading while the trigger stays in view
  useEffect(() => {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          onLoadMore();
        }
      },
      { root: null, rootMargin: '100px', threshold: 0.1 },
    );

    observer.observe(trigger);

    return () => observer.disconnect();
  }, [onLoadMore, itemCount]);

  return <Box ref={triggerRef} aria-hidden='true' sx={{ minHeight: 48 }} />;
};

export default InfiniteScrollTrigger;
