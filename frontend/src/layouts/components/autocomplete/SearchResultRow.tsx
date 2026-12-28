'use client';

import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import Icon from '@/@core/components/icon';
import { AccountOutline } from '@/@core/components/icon/lucide';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import type { SearchResult } from './types';

interface SearchResultRowProps {
  result: SearchResult;
  active: boolean;
  optionId: string;
  onHover: () => void;
  onSelect: () => void;
}

/**
 * แถวผลลัพธ์หนึ่งแถวของ palette ค้นหา: ไอคอน ชื่อ และรายละเอียดชิดขวา
 * gutter ของ ListItemButton เป็น inline style จึงต้องปิดด้วย disableGutters ค่าใน sx ถึงจะไม่ถูกทับ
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
      minHeight: { xs: 44, sm: 36 },
      px: 2,
      py: 1,
      gap: 2.5,
      color: 'text.primary',
      borderRadius: 'var(--shape-control, 6px)',
      bgcolor: active ? 'action.hover' : 'transparent',
      '&:hover': { bgcolor: 'action.hover' },
    }}
  >
    <Icon icon={result.kind === 'menu' ? result.icon : AccountOutline} fontSize={18} aria-hidden />
    <Typography component='span' noWrap sx={{ flex: 1, minWidth: 0, fontSize: TYPE_SCALE.body.size, color: 'inherit' }}>
      {result.title}
    </Typography>
    {result.detail && (
      <Typography
        component='span'
        noWrap
        sx={{ maxWidth: '50%', fontSize: TYPE_SCALE.caption.size, color: 'text.secondary' }}
      >
        {result.detail}
      </Typography>
    )}
  </ListItemButton>
);

export default SearchResultRow;
