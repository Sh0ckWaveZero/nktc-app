import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Timeline from '@mui/lab/Timeline';
import { TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator } from '@mui/lab';

import { calculateTimeAgo } from '@/utils/datetime';
import useImageQuery from '@/hooks/useImageQuery';
import { Roles } from '@/configs/roles';
import type { StudentGoodnessRecord } from '@/types/apps/studentTypes';
import { DeleteOffOutline } from '@/@core/components/icon/lucide';

interface TimelineGoodnessProps {
  info: StudentGoodnessRecord[];
  user: { role?: string } | null;
  onDeleted?: (id: string) => void;
  /** โหมดฝังในหน้าอื่น แสดงเฉพาะรายการ Timeline ไม่มีการ์ดและหัวข้อ */
  embedded?: boolean;
}

interface ImageDisplayProps {
  recordId: string;
  image: string | null | undefined;
}

const ImageDisplay = ({ recordId, image }: ImageDisplayProps) => {
  const hasImage = Boolean(image);
  const { isLoading: isImageLoading, image: loadedImage } = useImageQuery(image ?? '');
  const loaded = hasImage ? loadedImage : null;
  const isLoading = hasImage && isImageLoading;
  const openImage = () => {
    if (loaded) {
      window.open(loaded, '_blank', 'noopener,noreferrer');
    }
  };

  return isLoading ? (
    <CircularProgress size={24} />
  ) : loaded ? (
    <Box
      component='button'
      type='button'
      id={`goodness-image-button-${recordId}`}
      aria-label='เปิดรูปภาพบันทึกความดี'
      onClick={openImage}
      sx={{ display: 'block', p: 0, border: 0, bgcolor: 'transparent', cursor: 'pointer' }}
    >
      <Avatar alt='บันทึกความดี' src={loaded} sx={{ width: '5.5rem', height: '5.5rem' }} />
    </Box>
  ) : (
    <Typography component='span' variant='subtitle2' sx={{ fontWeight: 400, color: 'text.primary' }}>
      ไม่มีรูปภาพ
    </Typography>
  );
};

/** รายการบันทึกความดีแบบ Timeline ใช้ทั้งในหน้ารายงาน (การ์ดเต็ม) และหน้าข้อมูลนักเรียน (embedded) */
const TimelineGoodness = ({ info, user, onDeleted, embedded = false }: TimelineGoodnessProps) => {
  const records = Array.isArray(info) ? info : info ? [info] : [];

  if (records.length === 0) {
    if (embedded) return null;
    return (
      <Grid container spacing={6}>
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant='body2' sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                ไม่พบข้อมูลความดี
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  const timeline = (
    <Timeline
      sx={{
        margin: 0,
        padding: 0,
        marginLeft: 0.75,
        paddingBottom: 3,
        '& .MuiTimelineItem-root': {
          '&:before': { display: 'none' },
          '&:last-child': { minHeight: 60 },
        },
      }}
    >
      {records.map((record) => (
        <TimelineItem key={record.id}>
          <TimelineSeparator>
            <TimelineDot color='success' />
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
                {record.goodnessDetail}
              </Typography>
              <Typography variant='caption' suppressHydrationWarning>
                {record.goodDate ? calculateTimeAgo(new Date(record.goodDate)) : ''}
              </Typography>
            </Box>
            <Typography variant='body2' suppressHydrationWarning>
              {`ความดี ${record.goodnessScore} คะแนน`}
              {record.goodDate &&
                ` เวลา ${new Date(record.goodDate).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`}
            </Typography>
            <Box
              sx={{
                mt: 2,
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                rowGap: 2,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ width: { xs: 'auto', sm: 200 }, height: 'auto' }}>
                <ImageDisplay recordId={record.id} image={record.image} />
              </Box>
              {user?.role === Roles.Admin && (
                <Box sx={{ ml: 2 }}>
                  <Tooltip title='ลบการบันทึกความดี'>
                    <Button
                      id={`goodness-delete-button-${record.id}`}
                      size='small'
                      variant='outlined'
                      color='error'
                      startIcon={<DeleteOffOutline />}
                      onClick={() => onDeleted?.(record.id)}
                      sx={{ color: 'error.text', borderColor: 'error.text', whiteSpace: 'nowrap', flexShrink: 0 }}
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
  );

  if (embedded) return timeline;

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader title='บันทึกความดี' slotProps={{ title: { variant: 'h6' } }} />
          <CardContent>{timeline}</CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default TimelineGoodness;
