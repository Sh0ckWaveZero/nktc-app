// ** React Imports
import { useState } from 'react';
import Fab from '@mui/material/Fab';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import themeConfig from '@/configs/themeConfig';
import { LayoutProps } from '@/@core/layouts/types';
import AppBar from './components/vertical/appBar';
import Customizer from '@/@core/components/customizer';
import Navigation from './components/vertical/navigation';
import Footer from './components/shared-components/footer';
import ScrollToTop from '@/@core/components/scroll-to-top';
import DatePickerWrapper from '@/@core/styles/libs/react-datepicker';
import { ArrowUp } from '@/@core/components/icon/lucide';
import { CONTENT_GUTTER, CONTENT_MAX_WIDTH } from '@/@core/theme/tokens';

const VerticalLayoutWrapper = styled('div')(({ theme }) => ({
  // As tall as the page: the sticky app bar scrolls away once it passes the end of this element
  flexShrink: 0,
  minHeight: '100vh',
  display: 'flex',
  backgroundColor: theme.palette.background.default,
  paddingRight: theme.spacing(2),
  gap: theme.spacing(2),
  [theme.breakpoints.down('md')]: { padding: 0, gap: 0 },
}));

const MainContentWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  flexGrow: 1,
  minWidth: 0,
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column',
  backgroundColor: theme.palette.background.paper,
}));

const ContentWrapper = styled('main')(({ theme }) => ({
  flexGrow: 1,
  width: '100%',
  maxWidth: 'none',
  padding: theme.spacing(CONTENT_GUTTER.desktop),
  transition: 'padding .25s ease-in-out',
  [theme.breakpoints.down('sm')]: { padding: theme.spacing(CONTENT_GUTTER.mobile) },
}));

const VerticalLayout = (props: LayoutProps) => {
  // ** Props
  const { hidden, settings, children, scrollToTop } = props;

  // ** Vars
  const { skin, navHidden, contentWidth } = settings;
  const { navigationSize, disableCustomizer, collapsedNavigationSize } = themeConfig;
  const navWidth = navigationSize;
  const navigationBorderWidth = skin === 'bordered' ? 1 : 0;
  const collapsedNavWidth = collapsedNavigationSize;

  // ** States
  const [navHover, setNavHover] = useState<boolean>(false);
  const [navVisible, setNavVisible] = useState<boolean>(false);

  // ** Toggle Functions
  const toggleNavVisibility = () => setNavVisible(!navVisible);

  return (
    <>
      <VerticalLayoutWrapper className='layout-wrapper'>
        {/* Navigation Menu */}
        {navHidden &&
        themeConfig.layout === 'vertical' &&
        !(navHidden && settings.lastLayout === 'horizontal') ? null : (
          <Navigation
            navWidth={navWidth}
            navHover={navHover}
            navVisible={navVisible}
            setNavHover={setNavHover}
            setNavVisible={setNavVisible}
            collapsedNavWidth={collapsedNavWidth}
            toggleNavVisibility={toggleNavVisibility}
            navigationBorderWidth={navigationBorderWidth}
            {...props}
          />
        )}
        <MainContentWrapper
          className='layout-content-wrapper'
          sx={{
            backgroundColor: (theme) => theme.palette.background.default,
          }}
        >
          {/* AppBar Component */}
          <AppBar toggleNavVisibility={toggleNavVisibility} {...props} />

          {/* Content */}
          <ContentWrapper
            className='layout-page-content'
            sx={{
              width: '100%',
              ...(contentWidth === 'boxed' && { mx: 'auto', maxWidth: CONTENT_MAX_WIDTH }),
            }}
          >
            {children as any}
          </ContentWrapper>

          {/* Footer Component */}
          <Footer {...props} />

          {/* Portal for React Datepicker */}
          <DatePickerWrapper sx={{ zIndex: 11 }}>
            <Box id='react-datepicker-portal'></Box>
          </DatePickerWrapper>
        </MainContentWrapper>
      </VerticalLayoutWrapper>

      {/* Customizer */}
      {disableCustomizer || hidden ? null : <Customizer />}

      {/* Scroll to top button */}
      {scrollToTop ? (
        scrollToTop(props)
      ) : (
        <ScrollToTop className='mui-fixed'>
          <Fab color='primary' size='small' aria-label='scroll back to top'>
            <ArrowUp />
          </Fab>
        </ScrollToTop>
      )}
    </>
  );
};

export default VerticalLayout;
