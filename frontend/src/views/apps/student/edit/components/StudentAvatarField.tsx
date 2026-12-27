import { useState, type ChangeEvent } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

const DEFAULT_AVATAR = '/images/avatars/1.png';

interface StudentAvatarFieldProps {
  savedAvatar?: string | null;
  newAvatar: string | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

const StudentAvatarField = ({ savedAvatar, newAvatar, onFileChange }: StudentAvatarFieldProps) => {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const displayedSavedAvatar = savedAvatar && savedAvatar !== failedAvatar ? savedAvatar : DEFAULT_AVATAR;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        flexDirection: { xs: 'column', md: 'row' },
        gap: { xs: 2, sm: 3.5 },
      }}
    >
      <Avatar
        alt='รูปโปรไฟล์'
        src={newAvatar ?? displayedSavedAvatar}
        variant='rounded'
        sx={{ width: 120, height: 120 }}
        slotProps={{
          img: { onError: () => setFailedAvatar(savedAvatar ?? null) },
        }}
      />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant='h6' component='h2'>
          รูปโปรไฟล์
        </Typography>
        <Button
          id='student-edit-upload-btn'
          component='label'
          variant='outlined'
          htmlFor='account-settings-upload-image'
          sx={{ mt: 2.5 }}
        >
          อัปโหลดรูปใหม่
          <input
            hidden
            type='file'
            onChange={onFileChange}
            accept='image/png, image/jpeg'
            id='account-settings-upload-image'
          />
        </Button>
      </Box>
    </Box>
  );
};

export default StudentAvatarField;
