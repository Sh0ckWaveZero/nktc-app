'use client';

import React, { SyntheticEvent, useState } from 'react';
import { IconButton, Skeleton, useMediaQuery } from '@mui/material';
import AttendanceTasks from '@/views/apps/reports/check-in/components/attendance-tasks';
import { Dialog, DialogContent, DialogActions, Button } from '@mui/material';
import Box from '@mui/material/Box';
import CustomAvatar from '@/@core/components/mui/avatar';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { Settings } from '@/@core/context/settingsContext';
import Typography from '@mui/material/Typography';
import { getInitials } from '@/@core/utils/get-initials';
import { userRoleType } from '@/@core/utils/types';
import { useAuth } from '@/hooks/useAuth';
import useImageQuery from '@/hooks/useImageQuery';
import { useRouter } from 'next/navigation';
import { useTheme } from '@mui/material/styles';
import {
  AccountOutline,
  EmailOutline,
  LogoutVariant,
  PaletteOutline,
  ChevronsUpDown,
} from '@/@core/components/icon/lucide';

interface Props {
  settings: Settings;
  sidebar?: boolean;
  collapsed?: boolean;
  mobile?: boolean;
}

const MENU_LINKS = [
  {
    id: 'user-menu-account-settings',
    label: 'ข้อมูลส่วนตัว',
    Icon: AccountOutline,
    url: '/pages/account-settings',
  },
  {
    id: 'user-menu-appearance',
    label: 'รูปลักษณ์',
    Icon: PaletteOutline,
    url: '/pages/account-settings?tab=appearance',
  },
  { id: 'user-menu-history', label: 'ประวัติการใช้งาน', Icon: EmailOutline, url: '/pages/history' },
];

const MENU_LINK_SX = {
  py: 2,
  px: 4,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  color: 'text.primary',
  textDecoration: 'none',
  '& svg': {
    fontSize: '1.375rem',
    color: 'text.secondary',
  },
};

interface MenuLayoutOptions {
  sidebar: boolean;
  isCompact: boolean;
  isLtr: boolean;
}

/** The sidebar menu opens beside the navigation, or above its button when the screen is narrow. */
const getMenuLayout = ({ sidebar, isCompact, isLtr }: MenuLayoutOptions) => {
  const start = isLtr ? 'left' : 'right';
  const end = isLtr ? 'right' : 'left';

  if (!sidebar) {
    return {
      width: 230,
      mt: 1,
      anchorOrigin: { vertical: 'bottom', horizontal: end },
      transformOrigin: { vertical: 'top', horizontal: end },
    } as const;
  }
  if (isCompact) {
    return {
      width: 'min(320px, calc(100vw - 32px))',
      mt: 1,
      anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
      transformOrigin: { vertical: 'bottom', horizontal: 'left' },
    } as const;
  }
  return {
    width: 288,
    mt: 0,
    anchorOrigin: { vertical: 'bottom', horizontal: end },
    transformOrigin: { vertical: 'bottom', horizontal: start },
  } as const;
};

const useUserSummary = () => {
  const { user } = useAuth();
  const account = user?.account;
  const fullName = [account?.firstName, account?.lastName].filter(Boolean).join(' ');

  return {
    avatar: account?.avatar,
    name: fullName || user?.username || '',
    emailOrRole: user?.email || userRoleType[user?.role ?? ''] || '-',
  };
};

type UserSummary = ReturnType<typeof useUserSummary>;

const UserAvatar = ({ avatar, name }: Pick<UserSummary, 'avatar' | 'name'>) => {
  const { isLoading, image } = useImageQuery(avatar as string);

  if (!avatar) {
    return (
      <CustomAvatar skin='light' color='primary' sx={{ width: 40, height: 40 }}>
        {getInitials(name)}
      </CustomAvatar>
    );
  }

  return isLoading ? (
    <Skeleton variant='circular' width={40} height={40} sx={{ flexShrink: 0 }} />
  ) : (
    <CustomAvatar src={image as string} sx={{ width: 40, height: 40 }} />
  );
};

interface UserMenuButtonProps {
  summary: UserSummary;
  open: boolean;
  sidebar: boolean;
  collapsed: boolean;
  onClick: (event: SyntheticEvent) => void;
}

const UserMenuButton = ({ summary, open, sidebar, collapsed, onClick }: UserMenuButtonProps) => {
  const showDetails = sidebar && !collapsed;

  return (
    <IconButton
      id='user-menu-button'
      aria-label='เมนูบัญชีผู้ใช้'
      aria-haspopup='menu'
      aria-expanded={open}
      onClick={onClick}
      sx={{
        ...(sidebar ? { mx: 0, p: 1, width: '100%' } : { ml: 2, mr: 3, p: 0, width: 'auto' }),
        justifyContent: showDetails ? 'flex-start' : 'center',
        gap: 1.5,
        borderRadius: 'var(--shape-control, 6px)',
        color: 'text.primary',
        backgroundColor: open && sidebar ? 'action.selected' : 'transparent',
        '&:hover': { backgroundColor: 'action.hover' },
      }}
    >
      <UserAvatar avatar={summary.avatar} name={summary.name} />
      {showDetails && (
        <>
          <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 600, lineHeight: 1.35 }}>
              {summary.name || '-'}
            </Typography>
            <Typography variant='caption' noWrap color='text.secondary' sx={{ display: 'block' }}>
              {summary.emailOrRole}
            </Typography>
          </Box>
          <ChevronsUpDown fontSize='small' color='action' sx={{ flexShrink: 0 }} />
        </>
      )}
    </IconButton>
  );
};

const UserDropdown = ({ settings, sidebar = false, collapsed = false, mobile = false }: Props) => {
  // ** States
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);

  // ** Hooks
  const router = useRouter();
  const { logout, user } = useAuth();
  const [showTasks, setShowTasks] = useState(false);
  const summary = useUserSummary();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // ** Vars
  const layout = getMenuLayout({
    sidebar,
    isCompact: mobile || isSmallScreen,
    isLtr: settings.direction === 'ltr',
  });

  const handleNavigate = (url: string) => {
    router.push(url);
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleNavigate('/login');
  };

  return (
    <React.Fragment>
      <UserMenuButton
        summary={summary}
        open={Boolean(anchorEl)}
        sidebar={sidebar}
        collapsed={collapsed}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      />
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        sx={{
          '& .MuiMenu-paper': {
            width: layout.width,
            maxWidth: 'calc(100vw - 24px)',
            mt: layout.mt,
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
        anchorOrigin={layout.anchorOrigin}
        transformOrigin={layout.transformOrigin}
      >
        <Box sx={{ pt: 2, pb: 3, px: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <UserAvatar avatar={summary.avatar} name={summary.name} />
            <Box sx={{ ml: 3, display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
              <Typography variant='body1' sx={{ fontWeight: 600 }}>
                {summary.name || '-'}
              </Typography>
              <Typography
                variant='body2'
                sx={{ fontSize: '0.8rem', color: 'text.secondary', overflowWrap: 'anywhere' }}
              >
                {summary.emailOrRole}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ mt: 0, mb: 1 }} />
        {MENU_LINKS.map(({ id, label, Icon, url }) => (
          <MenuItem key={id} id={id} sx={{ p: 0 }} onClick={() => handleNavigate(url)}>
            <Box sx={MENU_LINK_SX}>
              <Icon sx={{ mr: 2 }} />
              {label}
            </Box>
          </MenuItem>
        ))}
        <Divider />
        {user?.role === 'Admin' && (
          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              setShowTasks(true);
            }}
          >
            จัดการเช็กชื่อแทน
          </MenuItem>
        )}
        <MenuItem id='user-menu-logout' sx={{ py: 2 }} onClick={handleLogout}>
          <LogoutVariant sx={{ mr: 2, fontSize: '1.375rem', color: 'text.secondary' }} />
          ออกจากระบบ
        </MenuItem>
      </Menu>
      {showTasks && user?.role === 'Admin' && (
        <Dialog open onClose={() => setShowTasks(false)} fullWidth maxWidth='md' aria-label='จัดการเช็กชื่อแทน'>
          <DialogContent>
            <AttendanceTasks admin />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowTasks(false)}>ปิด</Button>
          </DialogActions>
        </Dialog>
      )}
    </React.Fragment>
  );
};

export default UserDropdown;
