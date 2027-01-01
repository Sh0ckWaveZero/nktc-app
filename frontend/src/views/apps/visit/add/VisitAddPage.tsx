'use client';

import Link from 'next/link';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ArrowRight } from 'lucide-react';

import PageSummaryBar from '@/@core/components/page-header/page-summary-bar';

const VisitAddPage = () => (
  <Stack sx={{ gap: { xs: 4, md: 6 } }}>
    <PageSummaryBar screenReaderTitle='เพิ่มบันทึกเยี่ยมบ้าน' />
    <Card>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
        <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
          เลือกนักเรียนเพื่อบันทึกการเยี่ยมบ้าน
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          การบันทึกเยี่ยมบ้านดำเนินการผ่านหน้ารายการเยี่ยมบ้านของครูที่ปรึกษา เพื่อเลือกนักเรียนในห้องที่ดูแลและแนบภาพถ่ายทั้ง 3 ภาพให้ครบถ้วน
        </Typography>
        <Button
          id='go-to-visit-list-button'
          component={Link}
          href='/apps/visit/list'
          variant='contained'
          endIcon={<ArrowRight size={16} />}
        >
          ไปยังหน้าบันทึกเยี่ยมบ้าน
        </Button>
      </CardContent>
    </Card>
  </Stack>
);

export default VisitAddPage;
