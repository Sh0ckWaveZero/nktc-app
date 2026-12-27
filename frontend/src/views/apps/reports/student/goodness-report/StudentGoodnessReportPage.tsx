'use client';

import Stack from '@mui/material/Stack';
import { Typography, Card, CardContent } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { StarOutline } from '@/@core/components/icon/lucide';

const StudentGoodnessReportPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageHeader title='รายงานความดีของนักเรียน' icon={<StarOutline />} color='success' />
    <Card>
      <CardContent>
        <Typography>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  </Stack>
);

export default StudentGoodnessReportPage;
