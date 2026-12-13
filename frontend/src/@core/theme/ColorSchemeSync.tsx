'use client';

import { useEffect } from 'react';

// ** MUI Imports
import { PaletteMode, useColorScheme } from '@mui/material/styles';

interface ColorSchemeSyncProps {
  mode: PaletteMode;
}

// MUI ใส่ class ของ color scheme บน <html> ตามโหมดของตัวเอง (เริ่มที่ system) ส่วนโค้ดธีมที่อ่าน theme.palette ตรง ๆ ตาม settings.mode
// ถ้าสองค่านี้ไม่ตรงกัน สีจะผสมสองโหมด (เช่น ผู้เยี่ยมชมครั้งแรกบน OS โหมดสว่าง: พื้นหน้ามืด แต่การ์ดสว่าง และ label ของช่องกรอกจาง) จึงบังคับให้ MUI ตาม settings เสมอ
const ColorSchemeSync = ({ mode }: ColorSchemeSyncProps) => {
  const { mode: colorSchemeMode, setMode } = useColorScheme();

  useEffect(() => {
    if (colorSchemeMode !== mode) setMode(mode);
  }, [colorSchemeMode, mode, setMode]);

  return null;
};

export default ColorSchemeSync;
