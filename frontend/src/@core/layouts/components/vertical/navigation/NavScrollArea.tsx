import type { ReactNode, UIEvent } from 'react';

import Box from '@mui/material/Box';

interface NavScrollAreaProps {
  children: ReactNode;
  onScroll: (container: HTMLElement) => void;
}

/** Native scrolling keeps expanded navigation usable across desktop and mobile drawers. */
const NavScrollArea = ({ children, onScroll }: NavScrollAreaProps) => (
  <Box
    onScroll={(event: UIEvent<HTMLDivElement>) => onScroll(event.currentTarget)}
    sx={{
      height: '100%',
      minHeight: 0,
      overflowY: 'auto',
      overflowX: 'hidden',
      overscrollBehavior: 'contain',
      maskImage: 'linear-gradient(to bottom, #000 calc(100% - 28px), transparent)',
    }}
  >
    {children}
  </Box>
);

export default NavScrollArea;
