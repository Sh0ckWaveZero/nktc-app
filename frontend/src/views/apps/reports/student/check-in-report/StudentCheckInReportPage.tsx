'use client';

import Stack from '@mui/material/Stack';
import { Typography, Card, CardContent } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { ClipboardTextClock } from '@/@core/components/icon/lucide';

const StudentCheckInReportPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageHeader title='รายงานการเช็คชื่อของนักเรียน' icon={<ClipboardTextClock />} color='primary' />
    <Card>
      <CardContent>
        <Typography>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  </Stack>
);

export default StudentCheckInReportPage;
