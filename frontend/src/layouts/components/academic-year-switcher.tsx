'use client';

import { useState } from 'react';
import { Button, Menu, MenuItem, Typography } from '@mui/material';

import { CalendarRange, ChevronDown } from '@/@core/components/icon/lucide';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { useAcademicYear } from '@/context/academic-year-context';

/** เลือกปีการศึกษาที่ใช้ดูข้อมูลทั้งระบบ ซ่อนไว้เมื่อมีปีเดียวเพราะไม่มีอะไรให้เลือก */
const AcademicYearSwitcher = () => {
  const { academicYear, activeAcademicYear, years, selectYear } = useAcademicYear();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (years.length < 2) return null;

  const closeMenu = () => setAnchor(null);
  const handleSelect = (year: number) => {
    closeMenu();
    selectYear(year === activeAcademicYear ? null : year);
  };

  return (
    <>
      <Button
        id='global-academic-year'
        aria-label={`ปี ${academicYear} เปลี่ยนปีการศึกษา`}
        aria-haspopup='menu'
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? 'global-academic-year-menu' : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        startIcon={<CalendarRange />}
        endIcon={<ChevronDown />}
        sx={{
          height: { xs: 44, sm: 36 },
          minHeight: { xs: 44, sm: 36 },
          flexShrink: 0,
          px: { xs: 1, sm: 1.5 },
          color: 'text.secondary',
          borderRadius: 'var(--shape-control, 6px)',
          fontSize: TYPE_SCALE.label.size,
          fontWeight: FONT_WEIGHTS.regular,
          fontVariantNumeric: 'tabular-nums',
          '& .MuiButton-startIcon > svg': { fontSize: 18 },
          '& .MuiButton-endIcon > svg': { fontSize: 16 },
        }}
      >
        ปี {academicYear}
      </Button>
      <Menu
        id='global-academic-year-menu'
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { 'aria-labelledby': 'global-academic-year' }, paper: { sx: { minWidth: 200, mt: 1 } } }}
      >
        {years.map((year) => (
          <MenuItem
            key={year.academicYear}
            id={`global-academic-year-${year.academicYear}`}
            role='menuitemradio'
            aria-checked={year.academicYear === academicYear}
            selected={year.academicYear === academicYear}
            onClick={() => handleSelect(year.academicYear)}
            sx={{ justifyContent: 'space-between', gap: 4 }}
          >
            {year.academicYear}
            <Typography component='span' variant='caption' sx={{ color: 'text.secondary' }}>
              {year.academicYear === activeAcademicYear ? 'ปีปัจจุบัน' : 'ย้อนหลัง'}
            </Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default AcademicYearSwitcher;
