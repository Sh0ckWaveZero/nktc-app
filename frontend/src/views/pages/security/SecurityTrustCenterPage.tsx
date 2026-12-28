'use client';

import { useContext, useState } from 'react';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { toast } from 'react-toastify';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import {
  AccountGroup,
  ContentCopy,
  EmailOutline,
  History,
  LockOutline,
  ShieldCheckOutline,
} from '@/@core/components/icon/lucide';
import PageHeader from '@/@core/components/page-header';
import { useSystemSettings } from '@/hooks/queries';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

interface Practice {
  id: string;
  title: string;
  detail: string;
  icon: ReactNode;
}

const PRACTICES: Practice[] = [
  {
    id: 'access',
    title: 'สิทธิ์การเข้าถึงข้อมูล',
    detail: 'ระบบเปิดเมนูและข้อมูลให้ตามบทบาทของผู้ใช้ ได้แก่ ผู้ดูแลระบบ ครู นักเรียน และผู้ปกครอง',
    icon: <AccountGroup />,
  },
  {
    id: 'sign-in',
    title: 'การเข้าสู่ระบบ',
    detail: 'รหัสผ่านถูกเก็บแบบเข้ารหัสทางเดียว เปิดใช้การยืนยันตัวตนสองขั้นตอนหรือ Passkey เพิ่มได้ที่หน้าตั้งค่าบัญชี',
    icon: <LockOutline />,
  },
  {
    id: 'audit',
    title: 'ประวัติการใช้งาน',
    detail: 'ระบบบันทึกการเข้าสู่ระบบ และการรีเซ็ตคะแนนความดีและพฤติกรรม',
    icon: <History />,
  },
];

const SecurityTrustCenterPage = () => {
  const ability = useContext(AbilityContext);
  const { settings } = useSystemSettings();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.securityEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error('คัดลอกอีเมลไม่สำเร็จ กรุณาคัดลอกด้วยตนเอง');
    }
  };

  return (
    <Stack id='security-page' sx={{ gap: { xs: 4, md: 6 } }}>
      <PageHeader title='ความปลอดภัยของข้อมูล' icon={<ShieldCheckOutline />} color='success' />
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 4, md: 6 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
        }}
      >
        {PRACTICES.map((practice) => (
          <DashboardWidget key={practice.id} id={`security-${practice.id}-card`}>
            <WidgetHeader id={`security-${practice.id}-title`} icon={practice.icon} title={practice.title} />
            <Typography variant='body2'>{practice.detail}</Typography>
            {practice.id === 'sign-in' && ability?.can('read', 'account-settings') && (
              <Button
                id='security-account-settings-link'
                component={NextLink}
                href='/pages/account-settings'
                variant='outlined'
                size='small'
                sx={{ alignSelf: 'flex-start', mt: 'auto' }}
              >
                ไปที่ตั้งค่าบัญชี
              </Button>
            )}
          </DashboardWidget>
        ))}
      </Box>
      <DashboardWidget id='security-contact-card' sx={{ height: 'auto' }}>
        <WidgetHeader id='security-contact-title' icon={<EmailOutline />} title='แจ้งปัญหาความปลอดภัย' />
        <Stack direction='row' useFlexGap sx={{ gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link id='security-email-link' href={`mailto:${settings.securityEmail}`} sx={{ overflowWrap: 'anywhere' }}>
            {settings.securityEmail}
          </Link>
          <Button
            id='security-copy-email-button'
            variant='outlined'
            size='small'
            startIcon={<ContentCopy />}
            onClick={handleCopyEmail}
            sx={{ minWidth: 128 }}
          >
            {copiedEmail ? 'คัดลอกแล้ว' : 'คัดลอกอีเมล'}
          </Button>
        </Stack>
      </DashboardWidget>
    </Stack>
  );
};

export default SecurityTrustCenterPage;
