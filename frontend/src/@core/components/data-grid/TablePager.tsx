'use client';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import {
  gridPaginationModelSelector,
  gridPaginationRowCountSelector,
  useGridApiContext,
  useGridRootProps,
  useGridSelector,
  type DataGridProps,
  type GridPaginationModel,
} from '@mui/x-data-grid';
import { useId } from 'react';
import { ChevronLeft, ChevronRight } from '@/@core/components/icon/lucide';
import { TYPE_SCALE } from '@/@core/theme/tokens';
import { DEFAULT_PAGE_SIZE_OPTIONS } from './page-size-options';

interface TablePagerProps {
  page: number;
  /** -1 คือแสดงทุกแถว */
  pageSize: number;
  /** -1 คือยังไม่รู้จำนวนทั้งหมด */
  total: number;
  pageSizeOptions?: DataGridProps['pageSizeOptions'];
  onChange: (model: GridPaginationModel) => void;
}

const formatCount = (value: number) => value.toLocaleString('th-TH');

const pageButtonSx = {
  width: { xs: 44, md: 32 },
  height: { xs: 44, md: 32 },
  border: 1,
  borderColor: 'divider',
  borderRadius: 'var(--shape-control, 6px)',
  bgcolor: 'background.paper',
} as const;

/** แถบแบ่งหน้าของทุกตาราง ใช้ทั้งใน DataGrid และแบบการ์ดบนจอแคบ */
const TablePager = ({
  page,
  pageSize,
  total,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onChange,
}: TablePagerProps) => {
  const labelId = useId();
  const isUnknownTotal = total < 0;
  const pageCount = pageSize > 0 && !isUnknownTotal ? Math.max(Math.ceil(total / pageSize), 1) : 1;
  const from = total === 0 ? 0 : page * Math.max(pageSize, 0) + 1;
  const pageEnd = (page + 1) * pageSize;
  const to = pageSize < 0 ? total : isUnknownTotal ? pageEnd : Math.min(pageEnd, total);
  const options = pageSizeOptions.map((option) =>
    typeof option === 'number' ? { value: option, label: formatCount(option) } : option,
  );
  // ขนาดหน้าเริ่มต้นของบางหน้าไม่อยู่ในตัวเลือก ถ้าไม่เติมให้ Select จะว่าง
  if (!options.some((option) => option.value === pageSize)) {
    options.unshift({ value: pageSize, label: pageSize < 0 ? 'ทั้งหมด' : formatCount(pageSize) });
  }

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        columnGap: 4,
        rowGap: 2,
        py: 2,
        '& .MuiTypography-root': {
          fontSize: TYPE_SCALE.label.size,
          color: 'text.secondary',
          fontVariantNumeric: 'tabular-nums',
        },
      }}
    >
      <Typography>
        {`${formatCount(from)}-${formatCount(to)} จาก ${isUnknownTotal ? `มากกว่า ${formatCount(to)}` : formatCount(total)}`}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 2 }}>
        {options.length > 1 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography id={labelId}>แถวต่อหน้า</Typography>
            <Select
              size='small'
              value={pageSize}
              onChange={(event) => onChange({ page: 0, pageSize: Number(event.target.value) })}
              labelId={labelId}
              sx={{
                minHeight: 0,
                height: { xs: 44, md: 32 },
                fontSize: TYPE_SCALE.label.size,
                bgcolor: 'background.paper',
                '& .MuiSelect-select': { py: 0 },
                '&:not(.Mui-focused) .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
              }}
            >
              {options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </Box>
        )}
        {!isUnknownTotal && <Typography>{`หน้า ${formatCount(page + 1)} จาก ${formatCount(pageCount)}`}</Typography>}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            aria-label='ไปหน้าก่อนหน้า'
            disabled={page === 0}
            onClick={() => onChange({ page: page - 1, pageSize })}
            sx={pageButtonSx}
          >
            <ChevronLeft sx={{ fontSize: 16 }} />
          </IconButton>
          <IconButton
            aria-label='ไปหน้าถัดไป'
            disabled={!isUnknownTotal && page >= pageCount - 1}
            onClick={() => onChange({ page: page + 1, pageSize })}
            sx={pageButtonSx}
          >
            <ChevronRight sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

/** ต่อ TablePager เข้ากับสถานะแบ่งหน้าของ DataGrid */
export const GridPager = () => {
  const apiRef = useGridApiContext();
  const { pageSizeOptions } = useGridRootProps();
  const { page, pageSize } = useGridSelector(apiRef, gridPaginationModelSelector);
  const total = useGridSelector(apiRef, gridPaginationRowCountSelector);

  return (
    <TablePager
      page={page}
      pageSize={pageSize}
      total={total}
      pageSizeOptions={pageSizeOptions}
      onChange={(model) => apiRef.current.setPaginationModel(model)}
    />
  );
};

export default TablePager;
