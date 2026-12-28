import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import type { ReactNode } from 'react';
import { visuallyHidden } from '@mui/utils';
import { stackedReportTable } from '@/@core/components/mui/table/stackedReportTable';

export interface Header {
  key: string;
  name: string;
  align?: 'left' | 'right' | 'inherit' | 'center' | 'justify' | undefined;
}

interface ReportTableProps {
  header: Header[];
  totalLabel: string;
  ariaLabel: string;
  renderRow: (levelRow: string) => ReactNode;
}

const LEVEL_ROWS = ['ปวช.', 'ปวส.'];

/** โครงตารางรายงานรายวัน (report table shell) หัวคอลัมน์รวมค่ารวมและแถวสรุประดับชั้น ปวช./ปวส. */
const ReportTable = ({ header, totalLabel, ariaLabel, renderRow }: ReportTableProps) => {
  return (
    <TableContainer component={Paper} sx={stackedReportTable([...header.map((item) => item.name), totalLabel])}>
      <Table sx={{ minWidth: 700 }} size='medium' aria-label={ariaLabel}>
        <TableHead>
          <TableRow>
            {/* The column of the expand buttons has no visible title, but the cells still need a header */}
            <TableCell>
              <Box component='span' sx={visuallyHidden}>
                รายละเอียด
              </Box>
            </TableCell>
            {header.map((item) => (
              <TableCell key={item.key} align={item.align}>
                {item.name}
              </TableCell>
            ))}
            <TableCell align='right'>{totalLabel}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>{LEVEL_ROWS.map((levelRow) => renderRow(levelRow))}</TableBody>
      </Table>
    </TableContainer>
  );
};

export default ReportTable;
