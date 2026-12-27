'use client';

import Stack from '@mui/material/Stack';
import { Typography, Card, CardContent } from '@mui/material';
import PageHeader from '@/@core/components/page-header';
import { HomeHeart } from '@/@core/components/icon/lucide';

const VisitAddPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageHeader title='เพิ่มบันทึกเยี่ยมบ้าน' icon={<HomeHeart />} color='primary' />
    <Card>
      <CardContent>
        <Typography>หน้านี้ยังไม่เปิดใช้งาน</Typography>
      </CardContent>
    </Card>
  </Stack>
);

export default VisitAddPage;
