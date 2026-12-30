'use client';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import type { BrandingBackground, BrandingSettings } from '@/hooks/queries/useSystemSettings';
import LoginArtwork from '@/views/pages/auth/components/login-artwork';
import { isDrawnBackground } from './branding-backgrounds';

interface BrandingBackgroundGalleryProps {
  settings: BrandingSettings;
  backgrounds: BrandingBackground[];
  selectedId: string;
  onSelect: (background: BrandingBackground) => void;
  onDelete: (background: BrandingBackground) => void;
}

/** ภาพย่อแสดงความเข้มมาตรฐานเสมอ จะได้เทียบกันได้ */
const DEFAULT_OPACITY = 0.23;

const BrandingBackgroundGallery = ({
  settings,
  backgrounds,
  selectedId,
  onSelect,
  onDelete,
}: BrandingBackgroundGalleryProps) => {
  const presets = backgrounds.filter((background) => background.type === 'preset');
  const isAnimated = (background: BrandingBackground) => isDrawnBackground(background) && background.id !== 'minimal';
  const uploads = backgrounds.filter((background) => background.type === 'upload');
  const renderBackground = (background: BrandingBackground) => (
    <Box
      key={background.id}
      sx={{
        p: 1,
        border: '2px solid',
        borderColor: selectedId === background.id ? 'primary.main' : 'divider',
        borderRadius: 'var(--shape-surface, 8px)',
        minWidth: 0,
      }}
    >
      <Button
        type='button'
        aria-pressed={selectedId === background.id}
        aria-label={`เลือกพื้นหลัง ${background.name}`}
        onClick={() => onSelect(background)}
        sx={{
          display: 'block',
          width: '100%',
          p: 0,
          textAlign: 'left',
          color: 'text.primary',
          textTransform: 'none',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Box
          aria-hidden='true'
          sx={{
            position: 'relative',
            ...(isAnimated(background) ? { aspectRatio: '16 / 10' } : { height: 88 }),
            borderRadius: 'var(--shape-control, 6px)',
            overflow: 'hidden',
            bgcolor: background.src ? 'action.hover' : 'background.default',
          }}
        >
          {isAnimated(background) && (
            <LoginArtwork preview still settings={{ ...settings, background, opacity: DEFAULT_OPACITY }} />
          )}
          {background.src && (
            <Box
              component='img'
              src={background.src}
              alt=''
              loading='lazy'
              decoding='async'
              sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />
          )}
        </Box>
        <Typography
          component='span'
          variant='body2'
          sx={{ display: 'block', mt: 0.75, minHeight: '2.5em', overflowWrap: 'anywhere' }}
        >
          {background.name}
        </Typography>
      </Button>
      {selectedId === background.id && <StatusBadge tone='primary' label='เลือกแล้ว' aria-hidden='true' />}
      {background.type === 'upload' && (
        <Button
          type='button'
          size='small'
          color='error'
          aria-label={`ลบพื้นหลัง ${background.name}`}
          onClick={() => onDelete(background)}
        >
          ลบภาพ
        </Button>
      )}
    </Box>
  );

  return (
    <Box aria-label='คลังพื้นหลังหน้าเข้าสู่ระบบ'>
      <Typography variant='subtitle2' component='h3' sx={{ mb: 1 }}>
        ภาพเคลื่อนไหว
      </Typography>
      <Box
        role='group'
        aria-label='พื้นหลังเคลื่อนไหว'
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
          gap: 1.5,
          mb: 2.5,
        }}
      >
        {presets.filter(isAnimated).map(renderBackground)}
      </Box>
      <Typography variant='subtitle2' component='h3' sx={{ mb: 1 }}>
        ภาพพื้นฐาน
      </Typography>
      <Box
        role='group'
        aria-label='พื้นหลังมาตรฐาน'
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))',
          gap: 1.5,
          mb: 2.5,
        }}
      >
        {presets
          .filter((background) => !isAnimated(background) && !background.src?.includes('/departments/'))
          .map(renderBackground)}
      </Box>
      <Typography variant='subtitle2' component='h3' sx={{ mb: 1 }}>
        Artwork แยกตามแผนกวิชา
      </Typography>
      <Box
        role='group'
        aria-label='เลือก Artwork ตามแผนกวิชา'
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 1.5 }}
      >
        {presets.filter((background) => background.src?.includes('/departments/')).map(renderBackground)}
      </Box>
      {uploads.length > 0 && (
        <>
          <Typography variant='subtitle2' component='h3' sx={{ mt: 2.5, mb: 1 }}>
            ภาพที่อัปโหลด
          </Typography>
          <Box
            role='group'
            aria-label='ภาพพื้นหลังที่อัปโหลด'
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 1.5 }}
          >
            {uploads.map(renderBackground)}
          </Box>
        </>
      )}
    </Box>
  );
};

export default BrandingBackgroundGallery;
