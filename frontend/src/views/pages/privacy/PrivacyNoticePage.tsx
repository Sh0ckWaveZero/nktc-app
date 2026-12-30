'use client';

import { useState, type ReactNode } from 'react';
import NextLink from 'next/link';
import { toast } from 'react-toastify';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  Cookie,
  Copy,
  Download,
  Droplets,
  Edit3,
  Eye,
  GraduationCap,
  HeartPulse,
  History,
  Home,
  Lock,
  Mail,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardWidget from '@/@core/components/dashboard/DashboardWidget';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import WidgetHeader from '@/@core/components/dashboard/WidgetHeader';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { usePrivacyPolicy, type ConsentPurpose } from '@/hooks/queries/usePrivacy';

interface HighlightItem {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
}

const QUICK_HIGHLIGHTS: HighlightItem[] = [
  {
    id: 'education-only',
    icon: <GraduationCap size={20} />,
    title: 'ใช้เพื่อการศึกษาเท่านั้น',
    description: 'เก็บเฉพาะข้อมูลที่จำเป็นต่อการเรียน กิจกรรม และการดูแลช่วยเหลือผู้เรียน ไม่นำไปขายหรือโฆษณา',
  },
  {
    id: 'essential-cookies',
    icon: <Cookie size={20} />,
    title: 'ไม่มีคุกกี้ติดตามโฆษณา',
    description: 'ใช้เฉพาะคุกกี้ที่จำเป็นต่อการเข้าสู่ระบบและความปลอดภัย ไม่มีการติดตามพฤติกรรมข้ามเว็บไซต์',
  },
  {
    id: 'your-control',
    icon: <UserCheck size={20} />,
    title: 'คุณควบคุมข้อมูลได้เอง',
    description: 'สามารถดู ดาวน์โหลด ขอแก้ไข ถอนความยินยอม หรือขอลบข้อมูลได้ตามสิทธิ PDPA',
  },
];

const SECURITY_PRACTICES: HighlightItem[] = [
  {
    id: 'rbac',
    icon: <Users size={20} />,
    title: 'จำกัดสิทธิ์ตามบทบาท',
    description: 'ผู้ใช้แต่ละกลุ่มเห็นเฉพาะข้อมูลที่เกี่ยวข้องกับหน้าที่และสิทธิ์ของตนเองเท่านั้น',
  },
  {
    id: 'auth',
    icon: <Lock size={20} />,
    title: 'เข้ารหัสและยืนยันตัวตนหลายชั้น',
    description: 'รหัสผ่านเก็บแบบเข้ารหัสทางเดียว และรองรับการยืนยันตัวตนสองขั้นตอน (MFA) กับ Passkey',
  },
  {
    id: 'audit',
    icon: <History size={20} />,
    title: 'ตรวจสอบประวัติย้อนหลังได้',
    description: 'ระบบบันทึกเหตุการณ์สำคัญ เช่น การเข้าสู่ระบบ การแก้ไขข้อมูล และการเปิดดูข้อมูลอ่อนไหว',
  },
];

const DATA_RIGHTS: HighlightItem[] = [
  {
    id: 'access',
    icon: <Eye size={18} />,
    title: 'ขอดูและเข้าถึงข้อมูล',
    description: 'ตรวจสอบข้อมูลส่วนบุคคลของตนเองที่จัดเก็บอยู่ในระบบได้',
  },
  {
    id: 'portability',
    icon: <Download size={18} />,
    title: 'ดาวน์โหลดสำเนา (JSON)',
    description: 'รับสำเนาข้อมูลของตนเองในรูปแบบไฟล์อิเล็กทรอนิกส์ที่อ่านได้ทันที',
  },
  {
    id: 'rectify',
    icon: <Edit3 size={18} />,
    title: 'ขอแก้ไขให้ถูกต้อง',
    description: 'แจ้งแก้ไขข้อมูลที่คลาดเคลื่อนหรือไม่เป็นปัจจุบัน',
  },
  {
    id: 'erasure',
    icon: <Trash2 size={18} />,
    title: 'ขอลบหรือระงับการใช้',
    description: 'ยื่นคำขอลบข้อมูลเมื่อพ้นความจำเป็นตามภารกิจสถานศึกษา',
  },
  {
    id: 'withdraw',
    icon: <ShieldCheck size={18} />,
    title: 'ถอนความยินยอมหรือคัดค้าน',
    description: 'ปรับเปลี่ยนหรือถอนความยินยอมในรายการที่ไม่บังคับได้ตลอดเวลา',
  },
];

const SECTION_LINKS = [
  { href: '#privacy-purposes', label: 'ข้อมูลที่เราเก็บ' },
  { href: '#privacy-security', label: 'ความปลอดภัย' },
  { href: '#privacy-rights', label: 'สิทธิของคุณ' },
  { href: '#privacy-retention', label: 'ระยะเวลาเก็บ' },
  { href: '#privacy-cookies', label: 'คุกกี้' },
  { href: '#privacy-contact', label: 'ติดต่อ' },
];

const PURPOSE_ICON_MAP: Record<string, ReactNode> = {
  essential_education: <GraduationCap size={18} />,
  sensitive_sdq: <HeartPulse size={18} />,
  home_visit_media: <Home size={18} />,
  health_blood_type: <Droplets size={18} />,
};

const PurposeCard = ({ item }: { item: ConsentPurpose }) => (
  <Box
    sx={{
      p: 2.5,
      borderRadius: SHAPE_TOKENS.surface,
      border: 1,
      borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex',
      flexDirection: 'column',
      gap: 1.25,
    }}
  >
    <Stack direction='row' sx={{ alignItems: 'center', gap: 1.25 }}>
      <Box
        aria-hidden
        sx={{
          width: 34,
          height: 34,
          borderRadius: SHAPE_TOKENS.control,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'action.hover',
          color: 'primary.main',
          flexShrink: 0,
        }}
      >
        {PURPOSE_ICON_MAP[item.key] ?? <ShieldCheck size={18} />}
      </Box>
      <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600, lineHeight: 1.4 }}>
        {item.title}
      </Typography>
    </Stack>
    <Stack direction='row' useFlexGap sx={{ gap: 0.75, flexWrap: 'wrap' }}>
      <StatusBadge
        compact
        tone={item.required ? 'info' : 'warning'}
        label={item.required ? 'จำเป็นต่อการศึกษา' : 'ขอความยินยอมก่อน'}
      />
      {item.isSensitive && <StatusBadge compact tone='error' label='ข้อมูลอ่อนไหว (ม.26)' />}
    </Stack>
    <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.65 }}>
      {item.description}
    </Typography>
  </Box>
);

const PrivacyNoticeSkeleton = () => (
  <Stack role='status' aria-label='กำลังโหลดนโยบายความเป็นส่วนตัว' sx={{ gap: 3 }}>
    <Skeleton variant='rounded' height={140} />
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
      <Skeleton variant='rounded' height={120} />
      <Skeleton variant='rounded' height={120} />
      <Skeleton variant='rounded' height={120} />
    </Box>
    <Skeleton variant='rounded' height={220} />
  </Stack>
);

const PrivacyNoticePage = () => {
  const { data: policy, isLoading } = usePrivacyPolicy();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    const email = policy?.dpo?.email || policy?.controller.contactEmail;
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error('คัดลอกอีเมลไม่สำเร็จ กรุณาคัดลอกด้วยตนเอง');
    }
  };

  return (
    <Box
      id='privacy-notice-page'
      sx={{
        minHeight: '100dvh',
        py: { xs: 3, md: 6 },
        px: { xs: 2, sm: 4 },
        bgcolor: 'background.default',
      }}
    >
      <Stack sx={{ maxWidth: 980, mx: 'auto', gap: { xs: 3, md: 4 } }}>
        <Stack
          direction='row'
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}
        >
          <Button
            id='privacy-back-to-login'
            component={NextLink}
            href='/login'
            variant='outlined'
            size='small'
            startIcon={<ArrowLeft size={16} />}
          >
            กลับหน้าเข้าสู่ระบบ
          </Button>
          {policy?.policyVersion && (
            <StatusBadge tone='info' label={`ฉบับวันที่ ${policy.policyVersion}`} />
          )}
        </Stack>

        {isLoading ? (
          <PrivacyNoticeSkeleton />
        ) : (
          <>
            <Card id='privacy-hero-card' sx={{ border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: { xs: 3, md: 5 } }}>
                <Stack sx={{ gap: 2.5 }}>
                  <Stack direction='row' sx={{ alignItems: 'center', gap: 2 }}>
                    <Box
                      aria-hidden
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: SHAPE_TOKENS.surface,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'action.hover',
                        color: 'primary.main',
                        flexShrink: 0,
                      }}
                    >
                      <ShieldCheck size={26} />
                    </Box>
                    <Box>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.25 }}>
                        {policy?.controller.name || 'สถานศึกษา'}
                      </Typography>
                      <Typography component='h1' variant='h5' sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        นโยบายความเป็นส่วนตัว (PDPA)
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 720, lineHeight: 1.7 }}>
                    สรุปง่ายๆ ว่าเราเก็บข้อมูลอะไร ใช้เพื่ออะไร ดูแลให้ปลอดภัยอย่างไร
                    และคุณสามารถจัดการสิทธิข้อมูลส่วนบุคคลของตนเองได้อย่างไร
                    ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (มาตรา 23)
                  </Typography>

                  <Stack direction='row' useFlexGap sx={{ gap: 1, flexWrap: 'wrap', pt: 0.5 }}>
                    {SECTION_LINKS.map((item) => (
                      <Button
                        key={item.href}
                        component='a'
                        href={item.href}
                        size='small'
                        variant='outlined'
                        color='inherit'
                        sx={{ px: 2, fontWeight: 500 }}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            <Box
              sx={{
                display: 'grid',
                gap: { xs: 2, md: 3 },
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
              }}
            >
              {QUICK_HIGHLIGHTS.map((item) => (
                <DashboardWidget key={item.id} id={`privacy-highlight-${item.id}`}>
                  <Stack direction='row' sx={{ alignItems: 'center', gap: 1.25 }}>
                    <Box aria-hidden sx={{ color: 'primary.main', display: 'flex' }}>
                      {item.icon}
                    </Box>
                    <Typography component='h2' variant='subtitle1' sx={{ fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                  </Stack>
                  <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.65 }}>
                    {item.description}
                  </Typography>
                </DashboardWidget>
              ))}
            </Box>

            <DashboardWidget id='privacy-purposes' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<GraduationCap size={20} />}
                title='1. ข้อมูลที่เราเก็บและเหตุผลที่ต้องใช้'
              />
              <Typography variant='body2' color='text.secondary'>
                เราแยกชัดเจนระหว่างข้อมูลที่จำเป็นต่อการจัดการศึกษากับข้อมูลอ่อนไหวที่ต้องขอความยินยอมก่อน
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
                }}
              >
                {(policy?.purposes ?? []).map((item) => (
                  <PurposeCard key={item.key} item={item} />
                ))}
              </Box>
            </DashboardWidget>

            <DashboardWidget id='privacy-security' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<Lock size={20} />}
                title='2. เราดูแลความปลอดภัยข้อมูลอย่างไร'
              />
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
                }}
              >
                {SECURITY_PRACTICES.map((item) => (
                  <Box
                    key={item.id}
                    sx={{ p: 2.25, borderRadius: SHAPE_TOKENS.surface, border: 1, borderColor: 'divider' }}
                  >
                    <Stack direction='row' sx={{ alignItems: 'center', gap: 1, mb: 0.75 }}>
                      <Box aria-hidden sx={{ color: 'primary.main', display: 'flex' }}>
                        {item.icon}
                      </Box>
                      <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600 }}>
                        {item.title}
                      </Typography>
                    </Stack>
                    <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.65 }}>
                      {item.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </DashboardWidget>

            <DashboardWidget id='privacy-rights' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<UserCheck size={20} />}
                title='3. สิทธิของคุณตามกฎหมาย PDPA'
              />
              <Box
                sx={{
                  display: 'grid',
                  gap: 1.5,
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
                }}
              >
                {DATA_RIGHTS.map((item) => (
                  <Box
                    key={item.id}
                    sx={{ p: 2, borderRadius: SHAPE_TOKENS.surface, border: 1, borderColor: 'divider' }}
                  >
                    <Stack direction='row' sx={{ alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Box aria-hidden sx={{ color: 'primary.main', display: 'flex' }}>
                        {item.icon}
                      </Box>
                      <Typography component='h3' variant='body2' sx={{ fontWeight: 600 }}>
                        {item.title}
                      </Typography>
                    </Stack>
                    <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6 }}>
                      {item.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Stack
                direction='row'
                sx={{
                  pt: 1,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Typography variant='body2' color='text.secondary'>
                  ผู้ใช้ที่เข้าสู่ระบบแล้วสามารถจัดการความยินยอมและดาวน์โหลดข้อมูลของตนเองได้ทันที
                </Typography>
                <Button
                  id='privacy-manage-rights-link'
                  component={NextLink}
                  href='/pages/security'
                  variant='contained'
                  size='small'
                >
                  จัดการความยินยอมและสิทธิของฉัน
                </Button>
              </Stack>
            </DashboardWidget>

            <DashboardWidget id='privacy-retention' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<Clock size={20} />}
                title='4. เราเก็บข้อมูลไว้นานแค่ไหน'
              />
              <Stack sx={{ gap: 1.25 }}>
                {(policy?.retentionPolicies ?? []).map((row) => (
                  <Box
                    key={row.dataCategory}
                    sx={{
                      p: 2,
                      borderRadius: SHAPE_TOKENS.surface,
                      border: 1,
                      borderColor: 'divider',
                      display: 'grid',
                      gap: 1,
                      gridTemplateColumns: { xs: '1fr', md: 'minmax(240px, 340px) 1fr' },
                      alignItems: 'center',
                    }}
                  >
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {row.dataCategory}
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6 }}>
                      {row.duration}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </DashboardWidget>

            <DashboardWidget id='privacy-cookies' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<Cookie size={20} />}
                title='5. การใช้งานคุกกี้'
              />
              <Typography variant='body2' color='text.secondary'>
                ระบบใช้เฉพาะคุกกี้ที่จำเป็น {(policy?.cookies ?? []).length} รายการ เพื่อรักษาความปลอดภัยและการเข้าสู่ระบบเท่านั้น
                ไม่มีคุกกี้โฆษณาหรือการติดตามข้ามเว็บไซต์
              </Typography>
              <Accordion disableGutters elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: SHAPE_TOKENS.surface, '&::before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ChevronDown size={18} />} id='privacy-cookies-toggle'>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    ดูรายละเอียดชื่อและอายุของคุกกี้แต่ละรายการ
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  <Box sx={{ overflowX: 'auto' }}>
                    <Table size='small' aria-label='ตารางรายการคุกกี้ที่จำเป็น'>
                      <TableHead>
                        <TableRow>
                          <TableCell>ชื่อคุกกี้</TableCell>
                          <TableCell>ใช้ทำอะไร</TableCell>
                          <TableCell>อายุ</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(policy?.cookies ?? []).map((cookie) => (
                          <TableRow key={cookie.name}>
                            <TableCell sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{cookie.name}</TableCell>
                            <TableCell>{cookie.purpose}</TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>{cookie.duration}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </DashboardWidget>

            <DashboardWidget id='privacy-contact' sx={{ height: 'auto' }}>
              <WidgetHeader
                icon={<Mail size={20} />}
                title='ผู้ดูแลข้อมูล (DPO) และช่องทางติดต่อ'
              />
              <Typography variant='body2' color='text.secondary'>
                {policy?.controller.name || 'สถานศึกษา'} (พื้นที่จัดเก็บข้อมูลหลัก: {policy?.controller.dataResidency || 'ประเทศไทย'})
              </Typography>
              {policy?.dpo?.name && (
                <Typography variant='body2'>
                  เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล: {policy.dpo.name}
                  {policy.dpo.phone ? ` โทร. ${policy.dpo.phone}` : ''}
                </Typography>
              )}
              {(policy?.dpo?.email || policy?.controller.contactEmail) && (
                <Stack direction='row' useFlexGap sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Link
                    href={`mailto:${policy?.dpo?.email || policy?.controller.contactEmail}`}
                    sx={{ overflowWrap: 'anywhere', fontWeight: 500 }}
                  >
                    {policy?.dpo?.email || policy?.controller.contactEmail}
                  </Link>
                  <Button
                    id='privacy-copy-email-button'
                    variant='outlined'
                    size='small'
                    startIcon={<Copy size={16} />}
                    onClick={() => void handleCopyEmail()}
                    sx={{ minWidth: 128 }}
                  >
                    {copiedEmail ? 'คัดลอกแล้ว' : 'คัดลอกอีเมล'}
                  </Button>
                </Stack>
              )}
            </DashboardWidget>
          </>
        )}
      </Stack>
    </Box>
  );
};

export default PrivacyNoticePage;
