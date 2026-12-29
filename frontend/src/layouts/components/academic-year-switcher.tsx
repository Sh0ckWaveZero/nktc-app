'use client';

import { MenuItem } from '@mui/material';

import { AppFilterTextField } from '@/@core/components/form';
import { useAcademicYear } from '@/context/academic-year-context';

/** เลือกปีการศึกษาที่ใช้ดูข้อมูลทั้งระบบ ซ่อนไว้เมื่อมีปีเดียวเพราะไม่มีอะไรให้เลือก */
const AcademicYearSwitcher = () => {
  const { academicYear, activeAcademicYear, years, selectYear } = useAcademicYear();
  if (years.length < 2) return null;

  return (
    <AppFilterTextField
      id='global-academic-year'
      select
      size='small'
      label='ปีการศึกษา'
      value={academicYear}
      onChange={(event) => {
        const year = Number(event.target.value);
        selectYear(year === activeAcademicYear ? null : year);
      }}
      sx={{
        width: { xs: 96, sm: 120 },
        flexShrink: 0,
        '& .MuiInputBase-root.MuiOutlinedInput-root': { minHeight: 36 },
        '& .MuiSelect-select': { py: 0, typography: 'body2' },
      }}
      slotProps={{ select: { renderValue: (value) => `ปี ${String(value)}` } }}
    >
      {years.map((year) => (
        <MenuItem key={year.academicYear} id={`global-academic-year-${year.academicYear}`} value={year.academicYear}>
          {year.academicYear} {year.academicYear === activeAcademicYear ? '(ปีปัจจุบัน)' : '(ย้อนหลัง)'}
        </MenuItem>
      ))}
    </AppFilterTextField>
  );
};

export default AcademicYearSwitcher;
