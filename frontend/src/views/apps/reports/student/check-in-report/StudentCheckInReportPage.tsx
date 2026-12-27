'use client';

// ** MUI Components
import { Typography, Card, CardContent } from '@mui/material';
const StudentCheckInReportPage = () => {
  return (
    <Card>
      <CardContent>
        <Typography variant='h5' component='h1' sx={{ mb: 2 }}>
          รายงานการเช็คชื่อของนักเรียน
        </Typography>
        <Typography variant='body2'>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  );
};

export default StudentCheckInReportPage;
