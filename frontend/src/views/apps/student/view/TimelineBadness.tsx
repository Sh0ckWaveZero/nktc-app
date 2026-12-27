import { Avatar, Box, Card, CardContent, CardHeader, Typography, Tooltip, Button } from '@mui/material';
import Grid from '@mui/material/Grid';
import Timeline from '@mui/lab/Timeline';
import { TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator } from '@mui/lab';

import { CircularProgress } from '@mui/material';
import { calculateTimeAgo } from '@/utils/datetime';
import useImageQuery from '@/hooks/useImageQuery';
import IconifyIcon from '@/@core/components/icon';
import { Roles } from '@/configs/roles';

interface Props {
  info: any[];
  user: any;
  onDeleted?: (id: string) => void;
}

interface ImageDisplayProps {
  recordId: string;
  image: string;
}

const ImageDisplay = ({ recordId, image }: ImageDisplayProps) => {
  const { isLoading, image: badnessImage } = useImageQuery(image);
  const openImage = () => {
    if (badnessImage) {
      window.open(badnessImage, '_blank', 'noopener,noreferrer');
    }
  };

  return isLoading ? (
    <CircularProgress />
  ) : badnessImage ? (
    <Box
      component='button'
      type='button'
      id={`badness-image-button-${recordId}`}
      aria-label='เปิดรูปภาพบันทึกความประพฤติ'
      onClick={openImage}
      sx={{ display: 'block', p: 0, border: 0, bgcolor: 'transparent', cursor: 'pointer' }}
    >
      <Avatar alt='บันทึกความประพฤติ' src={badnessImage as any} sx={{ width: '5.5rem', height: '5.5rem' }} />
    </Box>
  ) : (
    <Typography variant='subtitle2' sx={{ fontWeight: 400, color: 'text.primary', textDecoration: 'none' }}>
      ไม่มีรูปภาพ
    </Typography>
  );
};

const TimelineBadness = ({ info, user, onDeleted }: Props) => {
  const infoArray = Array.isArray(info) ? info : info ? [info] : [];

  if (infoArray.length === 0) {
    return (
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant='body2' sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                ไม่พบข้อมูลความประพฤติ
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader title='บันทึกความประพฤติ' slotProps={{ title: { variant: 'h6' } }} />
          <CardContent>
            <Timeline
              sx={{
                margin: 0,
                padding: 0,
                marginLeft: 0.75,
                paddingBottom: 3,
                '& .MuiTimelineItem-root': {
                  '&:before': {
                    display: 'none',
                  },
                  '&:last-child': {
                    minHeight: 60,
                  },
                },
              }}
            >
              {infoArray.map((item) => (
                <TimelineItem key={item?.id}>
                  <TimelineSeparator>
                    <TimelineDot color='error' />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Box
                      sx={{
                        mb: 2,
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography variant='body2' sx={{ mr: 2, fontWeight: 500, color: 'text.primary' }}>
                        {item?.badnessDetail}
                      </Typography>
                      <Typography variant='caption'>
                        {item?.badDate ? calculateTimeAgo(new Date(item?.badDate)) : ''}
                      </Typography>
                    </Box>
                    <Typography variant='body2'>
                      {`ความประพฤติ ${item?.badnessScore} คะแนน`}
                      {item?.badDate &&
                        ` เวลา ${new Date(item?.badDate).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`}
                    </Typography>
                    <Box
                      sx={{
                        mt: 2,
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        alignContent: 'space-between',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ width: 200, height: 'auto' }}>
                        <ImageDisplay recordId={item?.id} image={item?.image} />
                      </Box>
                      {user?.role === Roles.Admin && (
                        <Box sx={{ ml: 2 }}>
                          <Tooltip title='ลบการบันทึกความประพฤติ'>
                            <Button
                              size='small'
                              variant='outlined'
                              color='error'
                              startIcon={<IconifyIcon icon={'fluent:delete-off-24-regular'} />}
                              onClick={() => onDeleted?.(item?.id)}
                            >
                              ลบบันทึก
                            </Button>
                          </Tooltip>
                        </Box>
                      )}
                    </Box>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default TimelineBadness;
