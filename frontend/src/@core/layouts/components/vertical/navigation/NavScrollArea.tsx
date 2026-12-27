import type { ReactNode, UIEvent } from 'react';

import Box from '@mui/material/Box';
import PerfectScrollbar from 'react-perfect-scrollbar';

interface NavScrollAreaProps {
  hidden: boolean;
  children: ReactNode;
  onScroll: (container: HTMLElement) => void;
}

type PatchedContainer = HTMLElement & { _getBoundingClientRect?: HTMLElement['getBoundingClientRect'] };

/** PerfectScrollbar scrolls forever on a fractional height, so the container reports a whole number. */
const fixInfiniteScroll = (container: PatchedContainer | null) => {
  if (!container || container._getBoundingClientRect) return;

  const getOriginalRect = container.getBoundingClientRect.bind(container);
  container._getBoundingClientRect = getOriginalRect;
  container.getBoundingClientRect = () => {
    const original = getOriginalRect();

    return { ...original, height: Math.floor(original.height) };
  };
};

/** Scrolls the menu natively on small screens and with PerfectScrollbar on large ones. */
const NavScrollArea = ({ hidden, children, onScroll }: NavScrollAreaProps) =>
  hidden ? (
    <Box
      onScroll={(event: UIEvent<HTMLDivElement>) => onScroll(event.target as HTMLElement)}
      sx={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}
    >
      {children}
    </Box>
  ) : (
    <PerfectScrollbar options={{ wheelPropagation: false }} onScrollY={onScroll} containerRef={fixInfiniteScroll}>
      {children}
    </PerfectScrollbar>
  );

export default NavScrollArea;
