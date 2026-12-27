'use client';

import { AccountOutline, EmailOutline, LogoutVariant } from 'mdi-material-ui';
import React, { SyntheticEvent, useState } from 'react';

import { CircularProgress, IconButton } from '@mui/material';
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

interface Props {
  settings: Settings;
}

const UserDropdown = (props: Props) => {
  // ** Props
  const { settings } = props;

  // ** States
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);

  // ** Hooks
  const router = useRouter();
  const { user, logout } = useAuth();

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
        sx={{ ml: 2, mr: 3, p: 0 }}
      >
        {renderAvatar()}
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        sx={{ '& .MuiMenu-paper': { width: 230, mt: 4 } }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: direction === 'ltr' ? 'right' : 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: direction === 'ltr' ? 'right' : 'left',
        }}
      >
        <Box sx={{ pt: 2, pb: 3, px: 4 }}>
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
              <Typography variant={'button'} sx={{ fontWeight: 600 }}>
                {fullName || '-'}
              </Typography>
              <Typography variant='body2' sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                {userRoleType[user?.role ?? ''] ?? '-'}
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
