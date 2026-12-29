import type { ChangeEvent } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { BookOpen, GraduationCap, Upload } from 'lucide-react';
import { useWatch, type Control } from 'react-hook-form';

import AccountIdentity from './account-identity';
import type { ProfileFormData } from '../hooks/useProfileForm';

interface ProfilePhotoFieldProps {
  control: Control<ProfileFormData>;
  src: string;
  isCompressing: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

const ProfilePhotoField = ({ control, src, isCompressing, onFileChange, onReset }: ProfilePhotoFieldProps) => {
  const [title, firstName, lastName, jobTitle, standing] = useWatch({
    control,
    name: ['title', 'firstName', 'lastName', 'jobTitle', 'academicStanding'],
  });
  const name = [firstName, lastName].filter(Boolean).join(' ') || 'ยังไม่ได้ระบุชื่อ';
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 3fr' }, overflowWrap: 'anywhere' }}>
      <Box sx={{ p: 5, minWidth: 0 }}>
        <AccountIdentity name={name} src={src} isCompressing={isCompressing} jobTitle={jobTitle} />
        <Stack direction='row' sx={{ mt: 4, gap: 2, flexWrap: 'wrap' }}>
          <Button
            loading={isCompressing}
            size='small'
            startIcon={<Upload size={16} />}
            variant='outlined'
            component='label'
            htmlFor='account-settings-upload-image'
          >
            อัปโหลดรูปโปรไฟล์
            <input
              hidden
              type='file'
              onChange={onFileChange}
              accept='image/png, image/jpeg, image/webp'
              id='account-settings-upload-image'
            />
          </Button>
          <Button size='small' id='account-settings-reset-image' color='secondary' onClick={onReset}>
            รีเซ็ตรูป
          </Button>
        </Stack>
        <Typography variant='caption' color='text.secondary'>
          รองรับไฟล์ PNG, JPEG และ WebP
        </Typography>
      </Box>
      <Box
        sx={{
          p: 5,
          minWidth: 0,
          bgcolor: 'action.hover',
          borderLeft: { lg: 1 },
          borderTop: { xs: 1, lg: 0 },
          borderColor: { xs: 'var(--settings-divider)', lg: 'var(--settings-divider)' },
        }}
      >
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2.5 }}>
          ตัวอย่างโปรไฟล์
        </Typography>
        <Stack
          spacing={2.5}
          sx={{ border: 1, borderColor: 'var(--settings-divider)', borderRadius: 2, p: 4, bgcolor: 'background.paper' }}
        >
          <AccountIdentity compact name={(firstName && title) + name} src={src} isCompressing={isCompressing} />
          {[
            { label: 'ตำแหน่ง', value: jobTitle, Icon: GraduationCap },
            { label: 'วิทยฐานะ', value: standing, Icon: BookOpen },
          ].map(({ label, value, Icon }) => (
            <Stack
              key={label}
              direction='row'
              sx={{ alignItems: 'center', gap: 2, bgcolor: 'action.hover', borderRadius: 1, p: 2 }}
            >
              <Box component='span' sx={{ display: 'flex', color: 'primary.main' }}>
                <Icon size={16} />
              </Box>
              <Typography variant='body2'>{label}</Typography>
              <Typography variant='body2' sx={{ ml: 'auto' }} color='text.secondary'>
                {value || 'ยังไม่ระบุ'}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>
    </Box>
  );
};
export default ProfilePhotoField;
