import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useSystemSettings } from '@/hooks/queries/useSystemSettings';

interface CollegeLogoProps {
  variant?: 'navigation' | 'login' | 'loading';
}

const NAV_SIZE = 30;
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';

const LOGO_GEAR_COLOR = DESIGN_COLORS.brandAccent;
const TOOTH_ANGLES = [0, 60, 120, 180, 240, 300] as const;
const LARGE_SIZE = { xs: 64, sm: 76, md: 88 };
const LOGO_PATH = 'M7 33V9C7 6.8 9.8 6 11.1 7.8L28.9 32.2C30.2 34 33 33.2 33 31V19';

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
      <g fill='none' stroke='currentColor' strokeWidth='7.5' strokeLinecap='round'>
        {variant === 'loading' && <path d={LOGO_PATH} opacity='0.32' />}
        <path d={LOGO_PATH} pathLength={1} />
      </g>
      <g transform='translate(33 7.9) scale(.7)' fill={LOGO_GEAR_COLOR}>
        <g data-logo-gear=''>
          <circle r='4.8' fill='none' stroke={LOGO_GEAR_COLOR} strokeWidth='3.4' />
          {TOOTH_ANGLES.map(angle => (
            <rect key={angle} x='-1.8' y='-8.2' width='3.6' height='3.2' rx='1.6' transform={`rotate(${angle})`} />
          ))}
        </g>
      </g>
    </Box>;
};

export default CollegeLogo;
