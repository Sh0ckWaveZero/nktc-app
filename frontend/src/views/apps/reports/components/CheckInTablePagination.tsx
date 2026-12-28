'use client';

import Box from '@mui/material/Box';

import TablePager from '@/@core/components/data-grid/TablePager';

import { PAGE_SIZE_OPTIONS } from '../utils/page-size';

interface CheckInTablePaginationProps {
  id: string;
  count: number;
  page: number;
  pageSize: number;
  onChange: (model: { page: number; pageSize: number }) => void;
}

const CheckInTablePagination = ({ id, count, page, pageSize, onChange }: CheckInTablePaginationProps) =>
  count > 0 && (
    <Box id={id} sx={{ px: 4, borderTop: 1, borderColor: 'divider' }}>
      <TablePager
        page={page}
        pageSize={pageSize}
        total={count}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onChange={onChange}
      />
    </Box>
  );

export default CheckInTablePagination;
