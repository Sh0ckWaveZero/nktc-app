'use client';

// ** React Imports
import { ReactNode } from 'react';

// ** MUI Imports
import Box from '@mui/material/Box';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';

// ** Components
import AppBarBrandLink from '../../shared-components/AppBarBrandLink';

interface Props {
  hidden: boolean;
  settings: Settings;
  saveSettings: (values: Settings) => void;
  horizontalAppBarContent?: (props?: any) => ReactNode;
  horizontalAppBarBranding?: (props?: any) => ReactNode;
}

const AppBarContent = (props: Props) => {
  // ** Props
  const {
    horizontalAppBarContent: userHorizontalAppBarContent,
    horizontalAppBarBranding: userHorizontalAppBarBranding,
  } = props;

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {userHorizontalAppBarBranding ? userHorizontalAppBarBranding(props) : <AppBarBrandLink />}
      {userHorizontalAppBarContent ? userHorizontalAppBarContent(props) : null}
    </Box>
  );
};

export default AppBarContent;
