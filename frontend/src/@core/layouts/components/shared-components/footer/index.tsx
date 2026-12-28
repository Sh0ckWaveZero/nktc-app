'use client';

// ** React Imports
import React from 'react';

// ** MUI Imports
import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

// ** Type Import
import { Settings } from '@/@core/context/settingsContext';

// ** Footer Content Component
import FooterContent from './FooterContent';
import { CONTENT_GUTTER, CONTENT_MAX_WIDTH } from '@/@core/theme/tokens';

interface Props {
  settings: Settings;
  saveSettings: (values: Settings) => void;
  footerContent?: () => React.ReactNode;
}

const Footer = ({ settings, footerContent: userFooterContent }: Props) => {
  // ** Hook
  const theme = useTheme();

  // ** Vars
  const { skin, footer, contentWidth } = settings;

  if (footer === 'hidden') {
    return null;
  }

  return (
    <Box
      component='footer'
      className='layout-footer'
      sx={{
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...(footer === 'fixed' && {
          bottom: 0,
          px: [4, 6],
          position: 'sticky',
        }),
      }}
    >
      <Box
        className='footer-content-container'
        sx={{
          py: 4,
          px: [CONTENT_GUTTER.mobile, CONTENT_GUTTER.desktop],
          width: '100%',
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14,
          ...(contentWidth === 'boxed' && {
            [`@media (min-width:${CONTENT_MAX_WIDTH}px)`]: { maxWidth: CONTENT_MAX_WIDTH },
          }),
          ...(footer === 'fixed' && {
            backgroundColor: theme.palette.background.paper,
            boxShadow: theme.shadows[skin === 'bordered' ? 0 : 4],
            ...(contentWidth === 'boxed' && {
              [`@media (min-width:${CONTENT_MAX_WIDTH}px)`]: {
                maxWidth: `calc(${CONTENT_MAX_WIDTH}px - ${theme.spacing(6)} * 2)`,
              },
            }),
            ...(skin === 'bordered'
              ? {
                  border: `1px solid ${theme.palette.divider}`,
                  borderBottomWidth: 0,
                }
              : {
                  boxShadow: `0 -4px 8px -2px rgba(${theme.palette.customColors.main}, 0.2)`,
                  ...theme.applyStyles('dark', {
                    boxShadow: `0 -4px 8px -2px rgba(19, 17, 32, 0.42)`,
                  }),
                }),
          }),
        }}
      >
        {userFooterContent ? userFooterContent() : <FooterContent />}
      </Box>
    </Box>
  );
};

Footer.displayName = 'Footer';

export default Footer;
