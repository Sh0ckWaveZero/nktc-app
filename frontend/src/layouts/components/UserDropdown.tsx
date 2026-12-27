'use client';

import React, { SyntheticEvent, useState } from 'react';
import { CircularProgress, IconButton, useMediaQuery } from '@mui/material';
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
import { AccountOutline, EmailOutline, LogoutVariant, PaletteOutline, ChevronsUpDown } from '@/@core/components/icon/lucide';

interface Props {
  settings: Settings;
  sidebar?: boolean;
  collapsed?: boolean;
  mobile?: boolean;
}

const UserDropdown = (props: Props) => {
  // ** Props
  const { settings, sidebar = false, collapsed = false, mobile = false } = props;

  // ** States
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);

  // ** Hooks
  const router = useRouter();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // ** Vars
  const { direction } = settings;

  const { isLoading, image } = useImageQuery(user?.account?.avatar as string);

  const handleDropdownOpen = (event: SyntheticEvent) => {
    setAnchorEl(event.currentTarget);
  };

  const handleDropdownClose = (url?: string) => {
    if (url) {
      router.push(url);
    }
    setAnchorEl(null);
  };

  const styles = {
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

  const handleLogout = () => {
    logout();
    handleDropdownClose('/login');
  };

  const account = user?.account;
  const fullName = [account?.firstName, account?.lastName].filter(Boolean).join(' ');
  const emailOrRole = user?.email || userRoleType[user?.role ?? ''] || '-';

  const renderAvatar = () => {
    if (account?.avatar) {
      return isLoading ? (
        <CircularProgress size={40} />
      ) : (
        <CustomAvatar src={image as string} sx={{ width: 40, height: 40 }} />
      );
    }

    return (
      <CustomAvatar skin='light' color='primary' sx={{ width: 40, height: 40 }}>
        {getInitials(fullName || user?.username || '')}
      </CustomAvatar>
    );
  };

  return (
    <React.Fragment>
      <IconButton
        id='user-menu-button'
        aria-label='เมนูบัญชีผู้ใช้'
        aria-haspopup='menu'
        aria-expanded={Boolean(anchorEl)}
        onClick={handleDropdownOpen}
        sx={{
          ml: sidebar ? 0 : 2,
          mr: sidebar ? 0 : 3,
          p: sidebar ? 1 : 0,
          width: sidebar ? '100%' : 'auto',
          justifyContent: sidebar && !collapsed ? 'flex-start' : 'center',
          gap: 1.5,
          borderRadius: 'var(--shape-control, 6px)',
          color: 'text.primary',
          backgroundColor: Boolean(anchorEl) && sidebar ? 'action.selected' : 'transparent',
          '&:hover': { backgroundColor: 'action.hover' },
        }}
      >
        {renderAvatar()}
        {sidebar && !collapsed && (
          <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 600, lineHeight: 1.35 }}>
              {fullName || user?.username || '-'}
            </Typography>
            <Typography variant='caption' noWrap color='text.secondary' sx={{ display: 'block' }}>
              {emailOrRole}
            </Typography>
          </Box>
        )}
        {sidebar && !collapsed && <ChevronsUpDown fontSize='small' color='action' sx={{ flexShrink: 0 }} />}
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        sx={{
          '& .MuiMenu-paper': {
            width: sidebar ? (mobile || isSmallScreen ? 'min(320px, calc(100vw - 32px))' : 288) : 230,
            maxWidth: 'calc(100vw - 24px)',
            mt: sidebar && !mobile && !isSmallScreen ? 0 : 1,
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
        anchorOrigin={sidebar ? {
          vertical: 'bottom',
          horizontal: mobile || isSmallScreen ? 'left' : direction === 'ltr' ? 'right' : 'left',
        } : {
          vertical: 'bottom',
          horizontal: direction === 'ltr' ? 'right' : 'left',
        }}
        transformOrigin={sidebar ? {
          vertical: 'bottom',
          horizontal: mobile || isSmallScreen ? 'left' : direction === 'ltr' ? 'left' : 'right',
        } : {
          vertical: 'top',
          horizontal: direction === 'ltr' ? 'right' : 'left',
        }}
      >
        <Box sx={{ pt: 2, pb: 3, px: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {renderAvatar()}
            <Box
              sx={{
                ml: 3,
                display: 'flex',
                alignItems: 'flex-start',
                flexDirection: 'column',
              }}
            >
              <Typography variant='body1' sx={{ fontWeight: 600 }}>
                {fullName || user?.username || '-'}
              </Typography>
              <Typography variant='body2' sx={{ fontSize: '0.8rem', color: 'text.secondary', overflowWrap: 'anywhere' }}>
                {emailOrRole}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ mt: 0, mb: 1 }} />
        <MenuItem
          id='user-menu-account-settings'
          sx={{ p: 0 }}
          onClick={() => handleDropdownClose('/pages/account-settings')}
        >
          <Box sx={styles}>
            <AccountOutline sx={{ mr: 2 }} />
            ข้อมูลส่วนตัว
          </Box>
        </MenuItem>
        <MenuItem
          id='user-menu-appearance'
          sx={{ p: 0 }}
          onClick={() => handleDropdownClose('/pages/account-settings?tab=appearance')}
        >
          <Box sx={styles}>
            <PaletteOutline sx={{ mr: 2 }} />
            รูปลักษณ์
          </Box>
        </MenuItem>
        <MenuItem id='user-menu-history' sx={{ p: 0 }} onClick={() => handleDropdownClose('/pages/history')}>
          <Box sx={styles}>
            <EmailOutline sx={{ mr: 2 }} />
            ประวัติการใช้งาน
          </Box>
        </MenuItem>
        <Divider />
        <MenuItem id='user-menu-logout' sx={{ py: 2 }} onClick={handleLogout}>
          <LogoutVariant
            sx={{
              mr: 2,
              fontSize: '1.375rem',
              color: 'text.secondary',
            }}
          />
          ออกจากระบบ
        </MenuItem>
      </Menu>
    </React.Fragment>
  );
};

export default UserDropdown;
