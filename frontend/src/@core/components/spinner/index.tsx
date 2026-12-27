'use client';

// ** MUI Import
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

import CollegeLogo from '@/@core/components/college-logo';

const FallbackSpinner = () => {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <CollegeLogo variant='loading' />
      <CircularProgress disableShrink sx={{ mt: 6 }} />
    </Box>
  );
};

export default FallbackSpinner;
