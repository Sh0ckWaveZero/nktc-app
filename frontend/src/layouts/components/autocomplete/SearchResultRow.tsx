'use client';

import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { SubdirectoryArrowLeft } from '@/@core/components/icon/lucide';
import type { SearchResult } from './types';

interface SearchResultRowProps {
  result: SearchResult;
  active: boolean;
  optionId: string;
  onHover: () => void;
  onSelect: () => void;
}

/**
 * แถวผลลัพธ์หนึ่งแถวของ palette ค้นหา ตามต้นแบบ: title 16/600, subtitle 14/400 ห่างกัน ~4px, pitch แถว 68–69px
 * padding แถว 10px บนล่าง 16px ซ้ายขวา — gutter ของ ListItemButton เป็น inline style จึงต้องปิดด้วย disableGutters
 * ค่า px ใน sx ถึงจะไม่ถูกทับ และต้องเป็น li เพราะเป็นลูกของ ul[role="listbox"] ตามกฎ ARIA
 */
const SearchResultRow = ({ result, active, optionId, onHover, onSelect }: SearchResultRowProps) => (
  <ListItemButton
    id={optionId}
    component='li'
    role='option'
    aria-selected={active}
    tabIndex={-1}
    disableGutters
    onMouseMove={onHover}
    onClick={onSelect}
    sx={{
      py: 2.5,
      px: 4,
      gap: 2,
      bgcolor: active ? 'action.hover' : 'transparent',
      '&:hover': { bgcolor: 'action.hover' },
    }}
  >
    {/* MUI เพิ่ม margin บนล่างให้ ListItemText ที่มีทั้ง primary และ secondary ความสูงแถวจึงต้องมาจาก py ของปุ่มอย่างเดียว */}
    <ListItemText
      disableTypography
      sx={{ my: 0 }}
      primary={
        <Typography
          component='span'
          sx={{ display: 'block', fontSize: 16, fontWeight: 600, lineHeight: '24px', color: 'text.primary' }}
        >
          {result.title}
        </Typography>
      }
      secondary={
        <Typography
          component='span'
          sx={{ display: 'block', mt: 1, fontSize: 14, fontWeight: 400, lineHeight: '20px', color: 'text.secondary' }}
        >
          {result.subtitle}
        </Typography>
      }
    />
    <SubdirectoryArrowLeft sx={{ flexShrink: 0, fontSize: 16, color: 'text.secondary' }} />
  </ListItemButton>
);

export default SearchResultRow;
