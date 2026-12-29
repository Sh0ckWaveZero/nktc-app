'use client';

import { Alert, Button } from '@mui/material';

import { useAcademicYear } from '@/context/academic-year-context';

const AcademicYearBanner = () => {
  const { academicYear, activeAcademicYear, isHistorical, selectYear } = useAcademicYear();
  if (!isHistorical) return null;

  return (
    <Alert
      id='academic-year-banner'
      severity='info'
      sx={{ mb: 5 }}
      action={
        <Button id='return-to-active-academic-year' color='inherit' size='small' onClick={() => selectYear(null)}>
          กลับไปปี {activeAcademicYear}
        </Button>
      }
    >
      กำลังดูข้อมูลปีการศึกษา {academicYear} ดูได้อย่างเดียว แก้ไขไม่ได้
    </Alert>
  );
};

export default AcademicYearBanner;
