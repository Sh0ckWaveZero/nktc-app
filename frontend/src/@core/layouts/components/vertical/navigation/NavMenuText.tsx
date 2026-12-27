'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Translations from '@/layouts/components/Translations';

interface Props {
  text: string;
  collapsed: boolean;
}

const NavMenuText = ({ text, collapsed }: Props) => {
  return (
    <Box sx={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
      <Typography component='span' variant='body1' className='nav-text-inner' sx={{ display: 'block', whiteSpace: collapsed ? 'nowrap' : 'normal', overflowWrap: 'anywhere', lineHeight: 1.35 }}>
        <Translations text={text} />
      </Typography>
    </Box>
  );
};

export default NavMenuText;
