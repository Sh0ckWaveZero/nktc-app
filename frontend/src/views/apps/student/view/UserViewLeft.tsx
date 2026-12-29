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
                {user?.account?.avatar ? (
                  isLoading ? (
                    <Skeleton variant='rounded' width={120} height={120} sx={{ mb: 4 }} />
                  ) : (
                    <CustomAvatar
                      src={image as string}
                      variant='rounded'
                      alt={fullName}
                      sx={{ width: 120, height: 120, fontWeight: 600, mb: 4 }}
                    />
                  )
                ) : (
                  <CustomAvatar
                    skin='light'
                    variant='rounded'
                    color={'info'}
                    sx={{ width: 120, height: 120, fontWeight: 600, mb: 4, fontSize: '3rem' }}
                  >
                    {getInitials(user?.account?.firstName + ' ' + user?.account?.lastName)}
                  </CustomAvatar>
                )}
                <Typography component='h1' variant='h6'>
                  {fullName}
                </Typography>
              </CardContent>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 8, textAlign: 'center' }}>
                  <Box>
                    <Typography variant='h5' component='p'>
                      {isTrophyLoading ? <Skeleton width={32} sx={{ mx: 'auto' }} /> : trophyOverview?.totalTrophy || 0}
                    </Typography>
                    <Typography variant='body2'>โล่</Typography>
                  </Box>
                  <Box>
                    <Typography variant='h5' component='p'>
                      {isTrophyLoading ? (
                        <Skeleton width={32} sx={{ mx: 'auto' }} />
                      ) : trophyOverview?.goodScore > 0 ? (
                        `+${trophyOverview?.goodScore}`
                      ) : (
                        0
                      )}
                    </Typography>
                    <Typography variant='body2'>ความดี</Typography>
                  </Box>
                  <Box>
                    <Typography variant='h5' component='p'>
                      {isTrophyLoading ? (
                        <Skeleton width={32} sx={{ mx: 'auto' }} />
                      ) : trophyOverview?.badScore > 0 ? (
                        `-${trophyOverview?.badScore}`
                      ) : (
                        0
                      )}
                    </Typography>
                    <Typography variant='body2'>ความประพฤติ</Typography>
                  </Box>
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
