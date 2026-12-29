'use client';

import Stack from '@mui/material/Stack';
import { Typography, Card, CardContent } from '@mui/material';
import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';

const StudentBadnessReportPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageSummaryBar screenReaderTitle='รายงานพฤติกรรมที่ไม่เหมาะสมของนักเรียน' />
    <Card>
      <CardContent>
        <Typography>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  </Stack>
);

export default StudentBadnessReportPage;
