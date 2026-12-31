'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  CreditCard,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Phone,
  School,
  UserRound,
} from 'lucide-react';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import type { ReactNode } from 'react';
import {
  formatUserAddress,
  formatUserDateThai,
  formatUserValue,
  getEmailHref,
  getPhoneHref,
  getTeacherClassroomNames,
  type ViewedUser,
} from '../utils/userViewFormat';

interface UserProfileSectionProps {
  user: ViewedUser;
}

interface ProfileFieldProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  tabular?: boolean;
}

const ProfileField = ({ icon, label, value, tabular = false }: ProfileFieldProps) => (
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

const TeacherDetails = ({ teacher }: { teacher: NonNullable<ViewedUser['teacher']> }) => {
  const classrooms = getTeacherClassroomNames(teacher.classrooms);

  return (
    <Box
      sx={{
        borderTop: 1,
        borderColor: 'divider',
        pt: { xs: 3.5, sm: 4 },
        mt: { xs: 3.5, sm: 4 },
      }}
    >
      <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600, mb: 3 }}>
        ข้อมูลบุคลากร
      </Typography>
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
        <ProfileField icon={<Briefcase />} label='ตำแหน่ง' value={formatUserValue(teacher.jobTitle)} />
        <ProfileField icon={<Award />} label='วิทยฐานะ' value={formatUserValue(teacher.academicStanding)} />
        <ProfileField icon={<Building2 />} label='แผนกวิชา' value={formatUserValue(teacher.department?.name)} />
        {classrooms.length > 0 && (
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Stack direction='row' spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 1.5 }}>
              <Box aria-hidden='true' sx={{ display: 'inline-flex', '& svg': { width: 15, height: 15 } }}>
                <School />
              </Box>
              <Typography component='dt' variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
                ห้องที่สอน
              </Typography>
            </Stack>
            <Stack component='dd' direction='row' sx={{ m: 0, gap: 1, flexWrap: 'wrap' }}>
              {classrooms.map((classroom) => (
                <Box
                  key={classroom}
                  sx={{
                    px: 2,
                    py: 0.75,
                    borderRadius: SHAPE_TOKENS.control,
                    bgcolor: 'customColors.tableHeaderBg',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant='body2' sx={{ fontWeight: 500 }}>
                    {classroom}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Box>
    </Box>
  );
};

const StudentDetails = ({ student }: { student: NonNullable<ViewedUser['student']> }) => (
  <Box
    sx={{
      borderTop: 1,
      borderColor: 'divider',
      pt: { xs: 3.5, sm: 4 },
      mt: { xs: 3.5, sm: 4 },
    }}
  >
    <Typography component='h3' variant='subtitle2' sx={{ fontWeight: 600, mb: 3 }}>
      ข้อมูลนักเรียน
    </Typography>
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
      <ProfileField icon={<IdCard />} label='รหัสนักเรียน' value={formatUserValue(student.studentId)} tabular />
      <ProfileField icon={<GraduationCap />} label='ระดับชั้น' value={formatUserValue(student.classroom?.name)} />
      <ProfileField icon={<Building2 />} label='แผนกวิชา' value={formatUserValue(student.department?.name)} />
    </Box>
  </Box>
);

/** ส่วนข้อมูลบัญชีและช่องทางติดต่อของผู้ใช้งาน */
const UserProfileSection = ({ user }: UserProfileSectionProps) => {
  const phoneText = formatUserValue(user.account?.phone);
  const phoneHref = getPhoneHref(user.account?.phone);
  const emailText = formatUserValue(user.email);
  const emailHref = getEmailHref(user.email);
  const birthDate = formatUserDateThai(user.account?.birthDate);
  const updatedDate = formatUserDateThai(user.updatedAt);
  const address = formatUserAddress(user.account);

  return (
    <Card component='section' id='user-profile-section' aria-labelledby='user-profile-section-title'>
      <Box sx={{ p: { xs: 4, sm: 5 }, pb: { xs: 3, sm: 4 }, display: 'flex', columnGap: 2.5, alignItems: 'center' }}>
        <Box
          aria-hidden='true'
          sx={(theme) => ({
            width: 40,
            height: 40,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            borderRadius: SHAPE_TOKENS.control,
            backgroundColor: DESIGN_COLORS.softStatus.primary.light[0],
            color: DESIGN_COLORS.softStatus.primary.light[1],
            ...theme.applyStyles('dark', {
              backgroundColor: DESIGN_COLORS.softStatus.primary.dark[0],
              color: DESIGN_COLORS.softStatus.primary.dark[1],
            }),
          })}
        >
          <IdCard size={20} />
        </Box>
        <Typography id='user-profile-section-title' component='h2' variant='h6'>
          ข้อมูลบัญชี
        </Typography>
      </Box>

      <Box sx={{ px: { xs: 4, sm: 5 }, pb: { xs: 4, sm: 5 } }}>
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
          <ProfileField icon={<UserRound />} label='ชื่อผู้ใช้งาน' value={formatUserValue(user.username)} />
          <ProfileField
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
          <ProfileField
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
          {user.account?.idCard && (
            <ProfileField icon={<CreditCard />} label='เลขบัตรประชาชน' value={user.account.idCard} tabular />
          )}
          {birthDate && <ProfileField icon={<CalendarDays />} label='วันเกิด' value={birthDate} tabular />}
          {updatedDate && <ProfileField icon={<Clock />} label='อัปเดตล่าสุด' value={updatedDate} tabular />}
          {address && (
            <Box sx={{ gridColumn: '1 / -1' }}>
              <ProfileField icon={<MapPin />} label='ที่อยู่' value={address} />
            </Box>
          )}
        </Box>

        {user.teacher && <TeacherDetails teacher={user.teacher} />}
        {user.student && <StudentDetails student={user.student} />}
      </Box>
    </Card>
  );
};

export default UserProfileSection;
