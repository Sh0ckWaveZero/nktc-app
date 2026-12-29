// ** React Imports
import React from 'react';

// ** MUI Imports
import { Box, Card, CardContent, Skeleton, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';

// ** Custom Components
import CustomAvatar from '@/@core/components/mui/avatar';

// ** Utils Import
import { getInitials } from '@/@core/utils/get-initials';
import { formatAdvisorNames } from './utils/studentViewFormat';

type PropsTypes = {
  user: any;
  trophyOverview: any;
  teacherClassroom: any;
  isLoading: boolean;
  isTrophyLoading?: boolean;
  isAdvisorLoading?: boolean;
  image: any;
  fullName: string;
  classroomName: string;
};

interface ProfileImageProps {
  account?: { avatar?: string | null; firstName?: string; lastName?: string };
  image: string;
  alt: string;
  isLoading: boolean;
}

const ProfileImage = ({ account, image, alt, isLoading }: ProfileImageProps) => {
  if (!account?.avatar) {
    return (
      <CustomAvatar
        skin='light'
        variant='rounded'
        color='info'
        sx={{ width: 120, height: 120, fontWeight: 600, mb: 4, fontSize: '3rem' }}
      >
        {getInitials(account?.firstName + ' ' + account?.lastName)}
      </CustomAvatar>
    );
  }
  if (isLoading) return <Skeleton variant='rounded' width={120} height={120} sx={{ mb: 4 }} />;

  return (
    <CustomAvatar src={image} variant='rounded' alt={alt} sx={{ width: 120, height: 120, fontWeight: 600, mb: 4 }} />
  );
};

const signed = (sign: '+' | '-', score?: number) => (score && score > 0 ? `${sign}${score}` : 0);

const Score = ({ label, value, isLoading }: { label: string; value: string | number; isLoading: boolean }) => (
  <Box>
    <Typography variant='h5' component='p'>
      {isLoading ? <Skeleton width={32} sx={{ mx: 'auto' }} /> : value}
    </Typography>
    <Typography variant='body2'>{label}</Typography>
  </Box>
);

const UserViewLeft = ({
  classroomName,
  fullName,
  image,
  isLoading,
  isTrophyLoading = false,
  isAdvisorLoading = false,
  teacherClassroom,
  trophyOverview,
  user,
}: PropsTypes) => {
  const advisorNames = formatAdvisorNames(teacherClassroom);

  if (user) {
    return (
      <React.Fragment>
        <Grid container spacing={6}>
          <Grid size={12}>
            <Card>
              <CardContent sx={{ pt: 15, display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
                <ProfileImage account={user.account} image={image} alt={fullName} isLoading={isLoading} />
                <Typography component='h1' variant='h6'>
                  {fullName}
                </Typography>
              </CardContent>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 8, textAlign: 'center' }}>
                  <Score label='โล่' value={trophyOverview?.totalTrophy || 0} isLoading={isTrophyLoading} />
                  <Score label='ความดี' value={signed('+', trophyOverview?.goodScore)} isLoading={isTrophyLoading} />
                  <Score label='ความประพฤติ' value={signed('-', trophyOverview?.badScore)} isLoading={isTrophyLoading} />
                </Box>
              </CardContent>

              <CardContent>
                <Box sx={{ pb: 1 }}>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    <Typography sx={{ mr: 2, fontWeight: 500, fontSize: '0.875rem' }}>ชื่อผู้ใช้งาน:</Typography>
                    <Typography variant='body2'>{user.username}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    <Typography sx={{ mr: 2, fontWeight: 500, fontSize: '0.875rem' }}>ระดับชั้น:</Typography>
                    <Typography variant='body2'>{classroomName}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', mb: 2 }}>
                    <Typography sx={{ mr: 2, fontWeight: 500, fontSize: '0.875rem' }}>อาจารย์ที่ปรึกษา:</Typography>
                    <Typography variant='body2'>
                      {isAdvisorLoading ? (
                        <Skeleton component='span' width={120} sx={{ display: 'inline-block' }} />
                      ) : (
                        advisorNames
                      )}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </React.Fragment>
    );
  } else {
    return null;
  }
};

export default UserViewLeft;
