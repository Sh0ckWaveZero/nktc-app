// ** MUI Imports
import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import { styled } from '@mui/material/styles';
import themeConfig from '@/configs/themeConfig';
import { LayoutProps } from '@/@core/layouts/types';
import Customizer from '@/@core/components/customizer';
import Footer from './components/shared-components/footer';
import ScrollToTop from '@/@core/components/scroll-to-top';
import HorizontalAppBar from './components/horizontal/app-bar';
import DatePickerWrapper from '@/@core/styles/libs/react-datepicker';
import { ArrowUp } from '@/@core/components/icon/lucide';
import { CONTENT_MAX_WIDTH } from '@/@core/theme/tokens';

const HorizontalLayoutWrapper = styled('div')({
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column',
  padding: '12px',
  gap: '12px',
  ...(themeConfig.horizontalMenuAnimation && { overflow: 'clip' }),
});

const ContentWrapper = styled('main')(({ theme }) => ({
  flexGrow: 1,
  width: '100%',
  maxWidth: 'none',
  padding: theme.spacing(4),
  backgroundColor: theme.palette.background.paper,
  transition: 'padding .25s ease-in-out',
  [theme.breakpoints.down('md')]: { padding: theme.spacing(4) },
  [theme.breakpoints.down('sm')]: { padding: theme.spacing(3) },
}));

const HorizontalLayout = (props: LayoutProps) => {
  // ** Props
  const { hidden, children, settings, scrollToTop } = props;

  // ** Vars
  const { contentWidth } = settings;

  return (
    <HorizontalLayoutWrapper className='layout-wrapper'>
      <HorizontalAppBar {...props} />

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

      {/* Footer */}
      <Footer {...props} />

      {/* Portal for React Datepicker */}
      <DatePickerWrapper sx={{ zIndex: 11 }}>
        <Box id='react-datepicker-portal'></Box>
      </DatePickerWrapper>

      {/* Customizer */}
      {themeConfig.disableCustomizer || hidden ? null : <Customizer />}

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
    </HorizontalLayoutWrapper>
  );
};

export default HorizontalLayout;
