import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useSystemSettings } from '@/hooks/queries/useSystemSettings';

interface CollegeLogoProps {
  variant?: 'navigation' | 'login' | 'loading';
}

const NAV_SIZE = 30;
const LARGE_SIZE = { xs: 64, sm: 76, md: 88 };

/** แสดงสัญลักษณ์ NKTC ตามสีหลักของ theme */
const CollegeLogo = ({ variant = 'navigation' }: CollegeLogoProps): ReactElement => {
  const theme = useTheme();
  const { settings } = useSystemSettings();
  const image = theme.palette.mode === 'dark' ? settings.branding.logoDark : settings.branding.logoLight;
  const isLogin = variant === 'login';
  const size = variant === 'navigation' ? NAV_SIZE : LARGE_SIZE;
  return image ? <Box
      id={isLogin ? 'login-logo' : undefined}
      component='img'
      src={image}
      alt={isLogin ? 'NKTC Logo' : ''}
      aria-hidden={!isLogin}
      sx={{ display: 'block', flexShrink: 0, width: size, height: size, objectFit: 'contain' }}
    /> : <Box
      component='svg'
      id={isLogin ? 'login-logo' : undefined}
      viewBox='0 0 40 40'
      role={isLogin ? 'img' : undefined}
      aria-label={isLogin ? 'NKTC Logo' : undefined}
      aria-hidden={!isLogin}
      sx={{ display: 'block', flexShrink: 0, width: size, height: size, color: 'primary.main' }}
    >
      <path
        d='M7 33V9C7 6.8 9.8 6 11.1 7.8L28.9 32.2C30.2 34 33 33.2 33 31V19'
        fill='none'
        stroke='currentColor'
        strokeWidth='7.5'
        strokeLinecap='round'
      />
      <circle cx='33' cy='7' r='4' fill='currentColor' />
    </Box>;
};

export default CollegeLogo;
