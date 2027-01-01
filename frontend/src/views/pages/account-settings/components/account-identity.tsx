import { Avatar, Box, Skeleton, Stack, Typography } from '@mui/material';

import useImageQuery from '@/hooks/useImageQuery';
import { DEFAULT_AVATAR } from '../constants';

interface AccountIdentityProps {
  name: string;
  src?: string | null;
  jobTitle?: string | null;
  email?: string;
  isCompressing?: boolean;
  compact?: boolean;
}

/** แสดงรูปและชื่อบัญชีร่วมกันทั้งหน้าโปรไฟล์และความปลอดภัย */
const AccountIdentity = ({ name, src, jobTitle, email, isCompressing, compact }: AccountIdentityProps) => {
  const { isLoading, image } = useImageQuery(src || DEFAULT_AVATAR);
  const size = compact ? 36 : 64;
  return (
    <Stack direction='row' spacing={compact ? 3 : 4} sx={{ alignItems: 'center', overflowWrap: 'anywhere' }}>
      {isLoading || isCompressing ? (
        <Skeleton
          role='status'
          aria-label='กำลังโหลดรูปโปรไฟล์'
          variant='circular'
          width={size}
          height={size}
          sx={{ flexShrink: 0 }}
        />
      ) : (
        <Avatar
          src={image || DEFAULT_AVATAR}
          alt='รูปโปรไฟล์'
          sx={{ width: size, height: size, outline: '4px solid var(--settings-accent)' }}
        >
          {name.slice(0, 1)}
        </Avatar>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography component={compact ? 'span' : 'h3'} sx={{ fontSize: compact ? 14 : 18, fontWeight: 600 }}>
          {name}
        </Typography>
        {email && (
          <Typography variant='body2' color='text.secondary'>
            {email}
          </Typography>
        )}
        {jobTitle && (
          <Typography
            component='span'
            variant='caption'
            sx={{
              display: 'inline-block',
              border: 1,
              borderColor: 'var(--settings-divider)',
              borderRadius: 5,
              px: 2,
              mt: 1,
            }}
          >
            {jobTitle}
          </Typography>
        )}
      </Box>
    </Stack>
  );
};
export default AccountIdentity;
