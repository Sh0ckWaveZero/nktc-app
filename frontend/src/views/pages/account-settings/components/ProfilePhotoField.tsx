import type { ChangeEvent } from 'react';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';

import Icon from '@/@core/components/icon';
import useImageQuery from '@/hooks/useImageQuery';

const ImgStyled = styled('img')(({ theme }) => ({
  width: 120,
  height: 120,
  marginRight: theme.spacing(6.25),
  borderRadius: theme.shape.borderRadius,
}));

const ResetButtonStyled = styled(Button)<ButtonProps>(({ theme }) => ({
  marginLeft: theme.spacing(4.5),
  [theme.breakpoints.down('sm')]: {
    width: '100%',
    marginLeft: 0,
    textAlign: 'center',
    marginTop: theme.spacing(4),
  },
}));

interface ProfilePhotoFieldProps {
  src: string;
  isCompressing: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

const ProfilePhotoField = ({ src, isCompressing, onFileChange, onReset }: ProfilePhotoFieldProps) => {
  const { isLoading, image } = useImageQuery(src);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      {isLoading || isCompressing ? (
        <CircularProgress size={80} sx={{ mr: (theme) => theme.spacing(6.25) }} />
      ) : (
        <ImgStyled src={image as string} alt='รูปโปรไฟล์' loading='lazy' />
      )}
      <Box>
        <Button
          loading={isCompressing}
          startIcon={<Icon icon={'uil:image-upload'} />}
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
        <ResetButtonStyled id='account-settings-reset-image' color='secondary' onClick={onReset}>
          รีเซ็ตรูป
        </ResetButtonStyled>
        <Typography variant='body2' sx={{ mt: 5 }}>
          รองรับไฟล์ PNG, JPEG และ WebP
        </Typography>
      </Box>
    </Box>
  );
};

export default ProfilePhotoField;
