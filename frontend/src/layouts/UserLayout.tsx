'use client';

// ** React Imports
import { ReactNode, useContext } from 'react';

// ** Custom Hook
import { useLayoutBreakpoint } from '@/@core/hooks/useResponsive';

// ** Layout Imports
// !Do not remove this Layout import
import Layout from '@/@core/layouts/Layout';

// ** Navigation Imports
import VerticalNavItems from '@/navigation/vertical';
import HorizontalNavItems from '@/navigation/horizontal';

// ** Component Import
// Uncomment the below line (according to the layout type) when using server-side menu
// import ServerSideVerticalNavItems from './components/vertical/ServerSideNavItems'
// import ServerSideHorizontalNavItems from './components/horizontal/ServerSideNavItems'

import VerticalAppBarContent from './components/vertical/AppBarContent';
import HorizontalAppBarContent from './components/horizontal/AppBarContent';

// ** Hook Import
import { useSettings } from '@/@core/hooks/useSettings';

// ** Auth Guard Import
import AuthGuard from '@/@core/components/auth/AuthGuard';
import FallbackSpinner from '@/@core/components/spinner';
import UserDropdown from '@/layouts/components/UserDropdown';
import Box from '@mui/material/Box';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import { filterNavigationForAbility } from '@/navigation/vertical/filterNavigation';
import { AcademicYearProvider } from '@/context/academic-year-context';
import AcademicYearBanner from './components/academic-year-banner';

interface Props {
  children: ReactNode;
}

const UserLayout = ({ children }: Props) => {
  // ** Hooks
  const { settings, saveSettings } = useSettings();
  const { hidden, mounted } = useLayoutBreakpoint();
  const ability = useContext(AbilityContext);

  /**
   *  The below variable will hide the current layout menu at given screen size.
   *  The menu will be accessible from the Hamburger icon only (Vertical Overlay Menu).
   *  You can change the screen size from which you want to hide the current layout menu.
   *  Please refer useMediaQuery() hook: https://mui.com/material-ui/react-use-media-query/,
   *  to know more about what values can be passed to this hook.
   *  ! Do not change this value unless you know what you are doing. It can break the template.
   */

  // Show loading only on initial mount to prevent flash
  if (!mounted) {
    return <FallbackSpinner />;
  }

  return (
    <AuthGuard fallback={<FallbackSpinner />}>
      <AcademicYearProvider>
        <Layout
          hidden={hidden}
          settings={settings}
          saveSettings={saveSettings}
          {...(settings.layout === 'horizontal'
            ? {
                // ** Navigation Items
                horizontalNavItems: HorizontalNavItems(),

                // Uncomment the below line when using server-side menu in horizontal layout and comment the above line
                // horizontalNavItems: ServerSideHorizontalNavItems(),

                // ** AppBar Content
                horizontalAppBarContent: () => (
                  <HorizontalAppBarContent settings={settings} saveSettings={saveSettings} />
                ),
              }
            : {
                // ** Navigation Items
                verticalNavItems: filterNavigationForAbility(VerticalNavItems(), ability),
                afterVerticalNavMenuContent: (navProps: {
                  settings: typeof settings;
                  navCollapsed: boolean;
                  navHover: boolean;
                  hidden: boolean;
                }) => (
                  <Box sx={{ mt: 'auto', mb: 2, px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                    <UserDropdown
                      settings={settings}
                      sidebar
                      collapsed={navProps.settings.navCollapsed && !navProps.navHover}
                      mobile={navProps.hidden}
                    />
                  </Box>
                ),

                // Uncomment the below line when using server-side menu in vertical layout and comment the above line
                // verticalNavItems: ServerSideVerticalNavItems(),

                // ** AppBar Content
                verticalAppBarContent: (props: any) => (
                  <VerticalAppBarContent
                    hidden={hidden}
                    settings={settings}
                    saveSettings={saveSettings}
                    toggleNavVisibility={props.toggleNavVisibility}
                  />
                ),
              })}
        >
          <AcademicYearBanner />
          {children}
        </Layout>
      </AcademicYearProvider>
    </AuthGuard>
  );
};

export default UserLayout;
