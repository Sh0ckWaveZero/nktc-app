'use client';

// ** React Imports
import { ReactNode, useEffect } from 'react';

// ** MUI Imports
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
      {children}
    </ThemeProvider>
  );
};

export default ThemeComponent;
