'use client';

// ** React Imports
import { ReactNode, useEffect } from 'react';

// ** MUI Imports
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';

// ** Type Imports
import { Settings } from '@/@core/context/settingsContext';

// ** Theme
import createAppTheme from './createAppTheme';
import { CORNER_RADII } from './appearance';
import ColorSchemeSync from './ColorSchemeSync';
import { FONT_FAMILIES, FONT_STACKS, FONT_WEIGHTS, isBundledFontFamily, isThaiFontFamily } from './tokens';

// ** Global Styles
import GlobalStyling from './globalStyles';

interface Props {
  settings: Settings;
  systemFontFamily?: string;
  children: ReactNode;
}

const ThemeComponent = (props: Props) => {
  // ** Props
  const { settings, children, systemFontFamily = FONT_FAMILIES.kanit } = props;
  const radius = CORNER_RADII[settings.cornerRadius];
  const defaultFontFamily = isThaiFontFamily(systemFontFamily) ? systemFontFamily : FONT_FAMILIES.kanit;
  const fontFamily = settings.fontFamily === 'system' ? defaultFontFamily : settings.fontFamily;

  // ** Theme of the app, built the same way the tests build it
  const theme = createAppTheme(settings);

  useEffect(() => {
    const fontId = 'nktc-brand-font';
    const current = document.getElementById(fontId);
    if (isBundledFontFamily(fontFamily)) {
      current?.remove();
    } else {
      const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily).replace(/%20/g, '+')}:wght@${FONT_WEIGHTS.regular};${FONT_WEIGHTS.medium};${FONT_WEIGHTS.semibold};${FONT_WEIGHTS.bold}&display=swap`;
      // Adding the same stylesheet again makes the text flash in the fallback font.
      if (current?.getAttribute('href') === href) return;
      current?.remove();
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  }, [fontFamily]);

  return (
    <ThemeProvider theme={theme}>
      <ColorSchemeSync mode={settings.mode} />
      <CssBaseline />
      <GlobalStyles
        styles={{ ':root': { '--shape-surface': `${radius.surface}px`, '--shape-control': `${radius.control}px`, '--font-app': FONT_STACKS.for(fontFamily) } }}
      />
      <GlobalStyles styles={() => GlobalStyling(theme, settings) as any} />
      {settings.isNewYearEnabled && (
        <GlobalStyles
          styles={{
            '@media screen': {
              '.layout-navbar .navbar-content-container': {
                backgroundImage:
                  'url("/new-year.svg"), linear-gradient(105deg, #ffb52d38, #aa75ff24 50%, #20bca532)',
                backgroundPosition: 'center',
                backgroundRepeat: 'repeat-x',
                boxShadow: 'inset 0 -2px #e9ad4266',
              },
            },
          }}
        />
      )}
      {children}
      {settings.isNewYearEnabled && (
        <Box
          id='new-year-fireworks'
          aria-hidden='true'
          sx={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: theme.zIndex.modal - 1,
            background: 'url("/new-year-fireworks-fullscreen.svg") center / 100% 100% no-repeat',
            opacity: 0.72,
            '@media print, (prefers-reduced-motion: reduce)': { display: 'none' },
          }}
        />
      )}
    </ThemeProvider>
  );
};

export default ThemeComponent;
