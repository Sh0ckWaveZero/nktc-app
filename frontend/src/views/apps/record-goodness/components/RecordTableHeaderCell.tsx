import type { ReactNode } from 'react';
import Typography from '@mui/material/Typography';
import { TableCellHeaderCustom } from '@/@core/components/mui/table';

interface RecordTableHeaderCellProps {
  id: string;
  minWidth: number;
  align?: 'center';
  children: ReactNode;
}

const RecordTableHeaderCell = ({ id, minWidth, align, children }: RecordTableHeaderCellProps) => (
  <TableCellHeaderCustom id={id} align={align} sx={{ minWidth }}>
    <Typography sx={{ fontWeight: 600, fontSize: '0.9375rem', color: 'text.primary' }}>{children}</Typography>
  </TableCellHeaderCustom>
);

export default RecordTableHeaderCell;
