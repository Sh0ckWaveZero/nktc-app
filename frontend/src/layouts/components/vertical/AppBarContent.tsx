// ** MUI Imports
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import { Settings } from '@/@core/context/settingsContext';
import ModeToggler from '@/@core/layouts/components/shared-components/ModeToggler';
import NotificationBell from '@/layouts/components/notification-bell';
import Autocomplete from '@/layouts/components/Autocomplete';
import { getAppBarTitle } from '@/layouts/components/vertical/app-bar-title';
import { Menu as MenuIcon, PanelLeft } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { usePathname } from 'next/navigation';
import Typography from '@mui/material/Typography';
import AcademicYearSwitcher from '@/layouts/components/academic-year-switcher';

interface Props {
  hidden: boolean;
  settings: Settings;
  toggleNavVisibility: () => void;
  saveSettings: (values: Settings) => void;
}

const AppBarContent = (props: Props) => {
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;
  const pathname = usePathname();
  const pageTitle = getAppBarTitle(pathname);
  return (
    <Box
      id='appbar-content'
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box
        id='appbar-actions-left'
        className='actions-left'
        sx={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}
      >
        {hidden ? (
          <IconButton
            id='menu-toggle-button'
            color='inherit'
            aria-label='เปิดเมนู'
            sx={{ width: { xs: 44, sm: 36 }, height: { xs: 44, sm: 36 }, ml: { xs: -2, sm: -1.5 }, mr: 0.5 }}
            onClick={toggleNavVisibility}
          >
            <MenuIcon sx={{ fontSize: 18 }} />
          </IconButton>
        ) : (
          <IconButton
            id='menu-toggle-button'
            color='inherit'
            aria-label={settings.navCollapsed ? 'ขยายเมนู' : 'ย่อเมนู'}
            aria-pressed={settings.navCollapsed}
            sx={{ width: { xs: 44, sm: 36 }, height: { xs: 44, sm: 36 }, ml: { xs: -2, sm: -1.5 }, mr: 0.5 }}
            onClick={() => saveSettings({ ...settings, navCollapsed: !settings.navCollapsed })}
          >
            <PanelLeft sx={{ fontSize: 18 }} />
          </IconButton>
        )}
        {pageTitle !== undefined && (
          <>
            <Divider orientation='vertical' flexItem sx={{ height: 16, alignSelf: 'center', ml: 1, mr: 2.5 }} />
            <Typography
              variant='body2'
              noWrap
              sx={{ fontWeight: FONT_WEIGHTS.medium, fontSize: TYPE_SCALE.body.size, color: 'text.primary', mr: 2 }}
            >
              {pageTitle}
            </Typography>
          </>
        )}
      </Box>
      <Box
        id='appbar-actions-right'
        className='actions-right'
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.5, sm: 1 },
          flexShrink: 0,
          // ให้ตัวไอคอน ไม่ใช่กรอบปุ่ม ตรงกับขอบเนื้อหา
          mr: { xs: -3, sm: -2.25 },
        }}
      >
        <AcademicYearSwitcher />
        <Autocomplete hidden={hidden} />
        <NotificationBell />
        <ModeToggler settings={settings} saveSettings={saveSettings} />
      </Box>
    </Box>
  );
};

export default AppBarContent;
