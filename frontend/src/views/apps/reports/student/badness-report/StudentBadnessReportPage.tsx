'use client';

import Stack from '@mui/material/Stack';
import { Typography, Card, CardContent } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { AlertCircleOutline } from '@/@core/components/icon/lucide';

const StudentBadnessReportPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageHeader title='รายงานพฤติกรรมที่ไม่เหมาะสมของนักเรียน' icon={<AlertCircleOutline />} color='error' />
    <Card>
      <CardContent>
        <Typography>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  </Stack>
);

export default StudentBadnessReportPage;
