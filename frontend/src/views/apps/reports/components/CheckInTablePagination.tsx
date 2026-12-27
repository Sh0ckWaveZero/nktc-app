'use client';

import type { ChangeEvent } from 'react';

import { TablePaginationCustom } from '@/@core/components/mui/table';

import { PAGE_SIZE_OPTIONS } from '../utils/page-size';

interface CheckInTablePaginationProps {
  id: string;
  count: number;
  page: number;
  pageSize: number;
  onChange: (model: { page: number; pageSize: number }) => void;
}

const CheckInTablePagination = ({ id, count, page, pageSize, onChange }: CheckInTablePaginationProps) => (
  <TablePaginationCustom
    id={id}
    component='div'
    count={count}
    page={page}
    onPageChange={(_: unknown, newPage: number) => onChange({ page: newPage, pageSize })}
    rowsPerPage={pageSize}
    onRowsPerPageChange={(event: ChangeEvent<HTMLInputElement>) =>
      onChange({ page: 0, pageSize: parseInt(event.target.value, 10) })
    }
    rowsPerPageOptions={count === 0 ? [] : PAGE_SIZE_OPTIONS}
    labelRowsPerPage={count === 0 ? '' : 'แสดง:'}
    labelDisplayedRows={({ from, to, count: total }) => `${from}-${to} จากทั้งหมด ${total}`}
  />
);

export default CheckInTablePagination;
