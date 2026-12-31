import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const UserViewSkeleton = () => (
  <Stack spacing={{ xs: 4, md: 5 }} id='user-view-skeleton' role='status' aria-busy='true' aria-label='กำลังโหลดข้อมูลผู้ใช้งาน'>
    <Box>
      <Stack direction='row' sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Skeleton variant='rounded' width={104} height={36} />
      </Stack>
      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            p: { xs: 4, sm: 5 },
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', xl: 'minmax(0, 1fr) minmax(24rem, 42%)' },
            gap: { xs: 4, xl: 6 },
            alignItems: 'center',
          }}
        >
          <Stack direction='row' spacing={{ xs: 3, sm: 4 }} sx={{ alignItems: 'center' }}>
            <Skeleton
              variant='circular'
              sx={{ width: { xs: 56, sm: 76 }, height: { xs: 56, sm: 76 }, flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography component='h1' variant='h5' aria-label='กำลังโหลดข้อมูลผู้ใช้งาน' sx={{ lineHeight: 1.3 }}>
                <Skeleton variant='text' width='50%' />
              </Typography>
              <Skeleton variant='text' width='65%' sx={{ mt: 1 }} />
            </Box>
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 1.5, sm: 2 } }}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant='rounded' height={64} />
            ))}
          </Box>
        </Box>
      </Card>
    </Box>

    <Card>
      <CardContent sx={{ p: { xs: 4, sm: 5 } }}>
        <Stack direction='row' spacing={2.5} sx={{ alignItems: 'center', mb: 4 }}>
          <Skeleton variant='rounded' width={40} height={40} />
          <Skeleton variant='text' width={140} height={28} />
        </Stack>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 4,
          }}
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Box key={index}>
              <Skeleton variant='text' width='40%' height={20} />
              <Skeleton variant='text' width='78%' height={24} />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>

    <Card>
      <Box sx={{ p: { xs: 4, sm: 5 }, pb: { xs: 3, sm: 4 } }}>
        <Stack direction='row' spacing={2.5} sx={{ alignItems: 'center' }}>
          <Skeleton variant='rounded' width={40} height={40} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant='text' width='35%' height={28} />
            <Skeleton variant='text' width='55%' height={20} />
          </Box>
        </Stack>
      </Box>
      <Stack divider={<Divider flexItem />} sx={{ borderTop: 1, borderColor: 'divider' }}>
        {['password', 'mfa', 'passkey'].map((method) => (
          <Stack
            key={method}
            direction='row'
            spacing={3}
            sx={{ alignItems: 'center', px: { xs: 4, sm: 5 }, py: 4 }}
          >
            <Skeleton variant='rounded' width={36} height={36} sx={{ flexShrink: 0 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Skeleton variant='text' width='42%' height={24} />
              <Skeleton variant='text' width='68%' />
            </Box>
            <Skeleton variant='rounded' width={124} height={32} sx={{ flexShrink: 0 }} />
          </Stack>
        ))}
      </Stack>
    </Card>
  </Stack>
);

export default UserViewSkeleton;
