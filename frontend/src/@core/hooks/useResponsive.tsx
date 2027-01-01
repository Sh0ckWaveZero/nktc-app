'use client';

import { useTheme, useMediaQuery } from '@mui/material';
import { useIsHydrated } from '@/@core/hooks/useIsHydrated';

/**
 * Hook specifically for layout hiding logic
 */
export const useLayoutBreakpoint = () => {
  const theme = useTheme();
  const mounted = useIsHydrated();
  const hidden = useMediaQuery(theme.breakpoints.down('lg'));

  return {
    hidden: mounted ? hidden : false,
    mounted,
  };
};
