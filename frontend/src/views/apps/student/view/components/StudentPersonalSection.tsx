'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CalendarDays, CreditCard, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { DetailSection } from '@/@core/components/detail-page';
import { IdCard } from '@/@core/components/icon/lucide';
import type { ReactNode } from 'react';
import type { StudentData } from '@/types/apps/studentTypes';
import {
  formatBirthDateThai,
  formatStudentAddress,
  formatValue,
  getEmailHref,
  getPhoneHref,
} from '../utils/studentViewFormat';

interface StudentPersonalSectionProps {
  student: StudentData;
}

interface FieldItemProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  tabular?: boolean;
}

const FieldItem = ({ icon, label, value, tabular = false }: FieldItemProps) => (
  <Box sx={{ minWidth: 0 }}>
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 0.75 }}>
      <Box aria-hidden='true' sx={{ display: 'inline-flex', '& svg': { width: 15, height: 15 } }}>
        {icon}
      </Box>
      <Typography component='dt' variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
    </Stack>
    <Typography
      component='dd'
      variant='body1'
      sx={{
        m: 0,
        fontWeight: 500,
        overflowWrap: 'anywhere',
        fontVariantNumeric: tabular ? 'tabular-nums' : undefined,
      }}
    >
      {value}
    </Typography>
  </Box>
);

/** ส่วนข้อมูลส่วนตัวของนักเรียน วันเกิด ช่องทางติดต่อ และที่อยู่ */
const StudentPersonalSection = ({ student }: StudentPersonalSectionProps) => {
  const account = student.user.account;
  const phoneText = formatValue(account.phone);
  const phoneHref = getPhoneHref(account.phone);
  const emailText = formatValue(student.user.email);
  const emailHref = getEmailHref(student.user.email);

  return (
    <DetailSection id='student-personal-section' icon={<IdCard />} title='ข้อมูลส่วนตัว'>
      <Box
        component='dl'
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
          columnGap: { xs: 4, sm: 6 },
          rowGap: { xs: 3.5, sm: 4 },
        }}
      >
        <FieldItem icon={<CalendarDays />} label='วันเกิด' value={formatBirthDateThai(account.birthDate)} tabular />
        <FieldItem icon={<CreditCard />} label='เลขบัตรประชาชน' value={formatValue(account.idCard)} tabular />
        <FieldItem icon={<UserRound />} label='ชื่อผู้ใช้งาน' value={formatValue(student.user.username)} />
        <FieldItem
          icon={<Phone />}
          label='เบอร์โทรศัพท์'
          tabular
          value={
            phoneHref ? (
              <Link href={phoneHref} color='inherit' underline='hover'>
                {phoneText}
              </Link>
            ) : (
              phoneText
            )
          }
        />
        <FieldItem
          icon={<Mail />}
          label='อีเมล'
          value={
            emailHref ? (
              <Link href={emailHref} color='inherit' underline='hover'>
                {emailText}
              </Link>
            ) : (
              emailText
            )
          }
        />
        <Box
          sx={{
            gridColumn: '1 / -1',
            borderTop: 1,
            borderColor: 'divider',
            pt: { xs: 3.5, sm: 4 },
          }}
        >
          <FieldItem icon={<MapPin />} label='ที่อยู่' value={formatStudentAddress(account)} />
        </Box>
      </Box>
    </DetailSection>
  );
};

export default StudentPersonalSection;
