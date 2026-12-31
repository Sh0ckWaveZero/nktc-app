'use client';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BookOpen, Building2, GraduationCap, School as SchoolIcon, Users } from 'lucide-react';
import { DetailSection } from '@/@core/components/detail-page';
import { School } from '@/@core/components/icon/lucide';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { getInitials } from '@/@core/utils/get-initials';
import type { ReactNode } from 'react';
import type { ClassroomTeacher, StudentData } from '@/types/apps/studentTypes';
import { formatValue, getAdvisorNames, getClassroomLabel } from '../utils/studentViewFormat';

interface StudentEducationSectionProps {
  student: StudentData;
  advisors: ClassroomTeacher[];
  isAdvisorsLoading?: boolean;
}

interface EducationFieldProps {
  icon: ReactNode;
  label: string;
  value: string;
}

const EducationField = ({ icon, label, value }: EducationFieldProps) => (
  <Box sx={{ minWidth: 0 }}>
    <Stack direction='row' spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 0.75 }}>
      <Box aria-hidden='true' sx={{ display: 'inline-flex', '& svg': { width: 15, height: 15 } }}>
        {icon}
      </Box>
      <Typography component='dt' variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
    </Stack>
    <Typography component='dd' variant='body1' sx={{ m: 0, fontWeight: 500, overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
);

/** ส่วนข้อมูลการศึกษาของนักเรียน ระดับชั้น ห้องเรียน สาขาวิชา แผนก และครูที่ปรึกษา */
const StudentEducationSection = ({
  student,
  advisors,
  isAdvisorsLoading = false,
}: StudentEducationSectionProps) => {
  const advisorNames = getAdvisorNames(advisors);

  let advisorContent: ReactNode = (
    <Typography component='dd' variant='body1' sx={{ m: 0, fontWeight: 500 }}>
      -
    </Typography>
  );

  if (isAdvisorsLoading) {
    advisorContent = (
      <Stack component='dd' direction='row' spacing={1.5} sx={{ m: 0, flexWrap: 'wrap' }}>
        <Skeleton variant='rounded' width={160} height={38} />
        <Skeleton variant='rounded' width={140} height={38} />
      </Stack>
    );
  } else if (advisorNames.length > 0) {
    advisorContent = (
      <Stack component='dd' direction='row' sx={{ m: 0, gap: 1.5, flexWrap: 'wrap' }}>
        {advisorNames.map((name) => (
          <Stack
            key={name}
            direction='row'
            spacing={1.25}
            sx={{
              alignItems: 'center',
              px: 1.5,
              py: 0.75,
              borderRadius: SHAPE_TOKENS.control,
              bgcolor: 'customColors.tableHeaderBg',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Avatar
              aria-hidden='true'
              sx={(theme) => ({
                width: 26,
                height: 26,
                fontSize: '0.75rem',
                fontWeight: 600,
                backgroundColor: DESIGN_COLORS.softStatus.info.light[0],
                color: DESIGN_COLORS.softStatus.info.light[1],
                ...theme.applyStyles('dark', {
                  backgroundColor: DESIGN_COLORS.softStatus.info.dark[0],
                  color: DESIGN_COLORS.softStatus.info.dark[1],
                }),
              })}
            >
              {getInitials(name.replace(/^(นาย|นางสาว|นาง|ดร\.|อาจารย์|ครู)/, '').trim() || name)}
            </Avatar>
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              {name}
            </Typography>
          </Stack>
        ))}
      </Stack>
    );
  }

  return (
    <DetailSection id='student-education-section' icon={<School />} color='info' title='ข้อมูลการศึกษา'>
      <Box
        component='dl'
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            xl: 'repeat(4, minmax(0, 1fr))',
          },
          columnGap: { xs: 4, sm: 6 },
          rowGap: { xs: 3.5, sm: 4 },
        }}
      >
        <EducationField icon={<GraduationCap />} label='ระดับชั้น' value={formatValue(student.level?.levelFullName)} />
        <EducationField icon={<SchoolIcon />} label='ห้องเรียน' value={formatValue(getClassroomLabel(student))} />
        <EducationField icon={<BookOpen />} label='สาขาวิชา' value={formatValue(student.program?.name)} />
        <EducationField icon={<Building2 />} label='แผนก' value={formatValue(student.department?.name)} />

        <Box
          sx={{
            gridColumn: '1 / -1',
            borderTop: 1,
            borderColor: 'divider',
            pt: { xs: 3.5, sm: 4 },
          }}
        >
          <Stack direction='row' spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 1.5 }}>
            <Box aria-hidden='true' sx={{ display: 'inline-flex', '& svg': { width: 15, height: 15 } }}>
              <Users />
            </Box>
            <Typography component='dt' variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
              ครูที่ปรึกษา
            </Typography>
          </Stack>
          {advisorContent}
        </Box>
      </Box>
    </DetailSection>
  );
};

export default StudentEducationSection;
