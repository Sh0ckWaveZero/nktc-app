import type { ReactElement } from 'react';

import Box from '@mui/material/Box';
import { useSystemSettings } from '@/hooks/queries/useSystemSettings';
import type { BrandingSettings } from '@/hooks/queries/useSystemSettings';

interface LoginArtworkProps {
  settings?: BrandingSettings;
  preview?: boolean;
}

const CORNERS = ['top', 'bottom'] as const;
const RIBBON = 'M-60 505V114Q-60 38 2 104L234 355Q302 427 302 326V188';

/** ลายเส้นจากโลโก้ N สำหรับพื้นหลังหน้าเข้าสู่ระบบ */
const LoginArtwork = ({ settings: draftSettings, preview = false }: LoginArtworkProps): ReactElement | null => {
  const { settings } = useSystemSettings();
  const branding = draftSettings ?? settings.branding;
  const selected = branding.background;
  if (selected.id === 'minimal') return null;
  if (selected.type === 'upload' && selected.src) return <Box aria-hidden='true' sx={{ position: preview ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', backgroundImage: `url("${selected.src}")`, backgroundSize: branding.fit, backgroundPosition: branding.position, opacity: branding.opacity }} />;
  if (selected.type === 'preset' && selected.src) return <Box aria-hidden='true' sx={{ position: preview ? 'absolute' : 'fixed', inset: 0, pointerEvents: 'none', backgroundImage: `url("${selected.src}")`, backgroundSize: branding.fit, backgroundPosition: branding.position, opacity: branding.opacity }} />;
  return (
  <Box
    aria-hidden='true'
    sx={{ position: preview ? 'absolute' : 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', color: 'primary.main', opacity: Math.min(1, branding.opacity / 0.23) }}
  >
    {CORNERS.map((corner) => (
      <Box
        key={corner}
        component='svg'
        viewBox='0 0 600 600'
        sx={{
          position: 'absolute',
          [corner]: 0,
          [corner === 'top' ? 'left' : 'right']: 0,
          width: preview ? '48%' : { xs: 'min(42vw, 21dvh)', sm: 'min(43vw, 70vh, 640px)' },
          transform: corner === 'bottom' ? 'rotate(180deg)' : undefined,
          opacity: { xs: 0.55, sm: 1 },
        }}
      >
        <g fill='none' stroke='currentColor' strokeLinecap='round'>
          <path d={RIBBON} strokeWidth='136' opacity='.09' />
          <path d={RIBBON} strokeWidth='92' opacity='.13' />
          <path d={RIBBON} strokeWidth='48' opacity='.23' />
          <circle cx='302' cy='72' r='47' strokeWidth='1.5' opacity='.32' />
          <path
            d='M38 413C93 548 207 526 192 472S81 488 145 541Q182 572 261 551'
            strokeWidth='2'
            strokeDasharray='5 9'
            opacity='.48'
          />
          <path
            d='M270 547L335 515L307 579L296 555L270 547L335 515L296 555'
            strokeWidth='3'
            strokeLinejoin='round'
            opacity='.72'
          />
        </g>
        <g fill='currentColor'>
          <circle cx='302' cy='72' r='32' opacity='.72' />
          <circle cx='108' cy='335' r='9' opacity='.55' />
          <circle cx='391' cy='107' r='6' opacity='.4' />
          <path
            transform='translate(-60 -36)'
            d='M416 200Q418 222 438 224Q418 226 416 248Q414 226 394 224Q414 222 416 200'
            opacity='.62'
          />
        </g>
      </Box>
    ))}
  </Box>
  );
};

export default LoginArtwork;
