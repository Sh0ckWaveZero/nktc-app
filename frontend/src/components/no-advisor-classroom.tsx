import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const CONTACT = 'หากไม่ถูกต้อง กรุณาติดต่อผู้ดูแลระบบ';

interface NoAttendanceTaskProps {
  title: string;
}

/** For a teacher without a classroom, in the card where work handed over by another teacher appears. */
export const NoAttendanceTask = ({ title }: NoAttendanceTaskProps) => (
  <Stack spacing={1}>
    <Typography sx={{ fontWeight: 500 }}>{title}</Typography>
    <Typography variant='body2'>เมื่อมีครูมอบหมายให้เช็กชื่อแทน งานจะขึ้นที่นี่</Typography>
    <Typography variant='body2'>คุณยังไม่มีห้องที่ปรึกษา {CONTACT}</Typography>
  </Stack>
);

/**
 * Takes the place of a page that needs an advisory classroom. Neutral on purpose: many teachers advise none,
 * and only an administrator can assign one.
 */
const NoAdvisorClassroom = () => (
  <Card id='no-advisor-classroom' sx={{ p: 4 }}>
    <Stack spacing={1}>
      <Typography sx={{ fontWeight: 500 }}>ยังไม่มีห้องที่ปรึกษา</Typography>
      <Typography variant='body2'>หน้านี้ใช้ได้เฉพาะครูที่มีห้องที่ปรึกษา {CONTACT}</Typography>
    </Stack>
  </Card>
);

export default NoAdvisorClassroom;
