'use client';

import PageHeader from '@/@core/components/page-header';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSystemSettings } from '@/hooks/queries';
import { ContentCopy, ShieldCheckOutline } from '@/@core/components/icon/lucide';

const PRACTICES = [
  {
    title: 'สิทธิ์การเข้าถึงข้อมูล',
    detail: 'ระบบเปิดเมนูและข้อมูลให้ตามบทบาทของผู้ใช้ ได้แก่ ผู้ดูแลระบบ ครู นักเรียน และผู้ปกครอง',
  },
  {
    title: 'การเข้าสู่ระบบ',
    detail: 'รหัสผ่านถูกเก็บแบบเข้ารหัสทางเดียว เปิดใช้การยืนยันตัวตนสองขั้นตอนหรือ Passkey เพิ่มได้ที่หน้าตั้งค่าบัญชี',
  },
  {
    title: 'ประวัติการใช้งาน',
    detail: 'ระบบบันทึกการเข้าสู่ระบบ และการรีเซ็ตคะแนนความดีและพฤติกรรม',
  },
];

const SecurityTrustCenterPage = () => {
  const { settings } = useSystemSettings();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(settings.securityEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <Stack sx={{ gap: { xs: 4, md: 6 } }}>
      <PageHeader title='ความปลอดภัยของข้อมูล' icon={<ShieldCheckOutline />} color='success' />
      <Card id='security-page-card'>
        <CardContent>
          <Stack spacing={6}>
            {PRACTICES.map((practice) => (
              <Stack key={practice.title} spacing={1}>
                <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
                  {practice.title}
                </Typography>
                <Typography variant='body2'>{practice.detail}</Typography>
              </Stack>
            ))}

            <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
              <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 500 }}>
                แจ้งปัญหาความปลอดภัย
              </Typography>
              <Stack direction='row' useFlexGap spacing={3} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Link id='security-email-link' href={`mailto:${settings.securityEmail}`}>
                  {settings.securityEmail}
                </Link>
                <Button
                  id='security-copy-email-button'
                  size='small'
                  startIcon={<ContentCopy />}
                  onClick={handleCopyEmail}
                  sx={{ minWidth: 128 }}
                >
                  {copiedEmail ? 'คัดลอกแล้ว' : 'คัดลอกอีเมล'}
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default SecurityTrustCenterPage;
