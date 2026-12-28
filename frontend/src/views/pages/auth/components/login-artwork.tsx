import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { useSystemSettings } from '@/hooks/queries/useSystemSettings';
import type { BrandingSettings } from '@/hooks/queries/useSystemSettings';

import { LOGIN_BACKGROUNDS } from './login-backgrounds';

interface LoginArtworkProps {
  settings?: BrandingSettings;
  preview?: boolean;
  /** ภาพนิ่ง ใช้กับภาพย่อในแกลเลอรี */
  still?: boolean;
}

const NO_MOTION = { '& *': { animation: 'none !important' } };
const appear = keyframes`
  from { opacity: 0; }
`;

/** พื้นหลังหน้าเข้าสู่ระบบตามที่เลือกไว้ในหน้าตั้งค่า Branding */
const LoginArtwork = ({ settings: draftSettings, preview = false, still = false }: LoginArtworkProps): ReactElement | null => {
  const { settings } = useSystemSettings();
  const branding = draftSettings ?? settings.branding;
  const selected = branding.background;
  if (selected.id === 'minimal') return null;
  if (selected.type === 'upload' && selected.src) return <Box aria-hidden='true' sx={{ position: preview ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', backgroundImage: `url("${selected.src}")`, backgroundSize: branding.fit, backgroundPosition: branding.position, opacity: branding.opacity }} />;
  if (selected.type === 'preset' && selected.src) return <Box aria-hidden='true' sx={{ position: preview ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', backgroundImage: `url("${selected.src}")`, backgroundSize: branding.fit, backgroundPosition: branding.position, opacity: branding.opacity }} />;

  const Artwork = LOGIN_BACKGROUNDS[selected.id] ?? LOGIN_BACKGROUNDS['brand-artwork'];
  return (
    <Box
      key={selected.id}
      aria-hidden='true'
      sx={{
        position: preview ? 'absolute' : 'fixed',
        inset: 0,
        overflow: 'hidden',
        containerType: 'size',
        pointerEvents: 'none',
        color: 'primary.main',
        opacity: Math.min(1, branding.opacity / 0.23),
        ...(still ? NO_MOTION : { animation: `${appear} .6s ease-out`, '@media (prefers-reduced-motion: reduce)': NO_MOTION }),
      }}
    >
      <Artwork />
    </Box>
  );
};

export default LoginArtwork;
