import { useMemo } from 'react';
import { Button, Tooltip, Typography } from '@mui/material';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import type { GoodnessSummaryRecord, GoodnessSummaryRow } from '@/hooks/queries/useGoodness';

type CellType = GridRenderCellParams<GoodnessSummaryRow>;

const CELL_TEXT_SX = { fontWeight: 400, color: 'text.primary', textDecoration: 'none' } as const;

const getFullName = (row: GoodnessSummaryRow): string => `${row.title}${row.firstName} ${row.lastName}`.trim();

interface UseGoodnessSummaryColumnsParams {
  onOpenRecords: (records: GoodnessSummaryRecord[]) => void;
}

/** นิยามคอลัมน์ของตารางสรุปความดี สร้างใหม่เฉพาะเมื่อ handler เปิดรายละเอียดเปลี่ยน */
export const useGoodnessSummaryColumns = ({
  onOpenRecords,
}: UseGoodnessSummaryColumnsParams): GridColDef<GoodnessSummaryRow>[] =>
  useMemo<GridColDef<GoodnessSummaryRow>[]>(
    () => [
      {
        flex: 0.05,
        minWidth: 60,
        field: 'runningNumber',
        headerName: 'ลำดับ',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        align: 'right',
        renderCell: ({ row }: CellType) => (
          <Typography noWrap variant='subtitle2' component='span' sx={CELL_TEXT_SX}>
            {row.runningNumber}
          </Typography>
        ),
      },
      {
        flex: 0.13,
        minWidth: 160,
        field: 'studentCode',
        headerName: 'รหัสนักเรียน',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => (
          <Typography noWrap variant='subtitle2' component='span' sx={CELL_TEXT_SX}>
            {row.studentCode}
          </Typography>
        ),
      },
      {
        flex: 0.17,
        minWidth: 150,
        field: 'firstName',
        headerName: 'ชื่อ-นามสกุล',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => {
          const fullName = getFullName(row);

          return (
            <Tooltip title={fullName} arrow>
              <span>
                <Typography noWrap variant='subtitle2' component='span' sx={CELL_TEXT_SX}>
                  {fullName}
                </Typography>
              </span>
            </Tooltip>
          );
        },
      },
      {
        flex: 0.15,
        minWidth: 160,
        field: 'classroomName',
        headerName: 'ชั้นเรียน',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        renderCell: ({ row }: CellType) => (
          <Tooltip title={row.classroomName} arrow>
            <span>
              <Typography variant='subtitle2' component='span' sx={CELL_TEXT_SX}>
                {row.classroomName}
              </Typography>
            </span>
          </Tooltip>
        ),
      },
      {
        flex: 0.15,
        minWidth: 160,
        field: 'records',
        headerName: 'รายละเอียด',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        align: 'center',
        renderCell: ({ row }: CellType) => (
          <Button
            id={`goodness-summary-detail-button-${row.studentKey}`}
            variant='text'
            onClick={() => onOpenRecords(row.records)}
          >
            ดูรายละเอียด
          </Button>
        ),
      },
      {
        flex: 0.1,
        minWidth: 80,
        field: 'goodnessScore',
        headerName: 'คะแนนรวม',
        editable: false,
        sortable: false,
        hideSortIcons: true,
        align: 'center',
        renderCell: ({ row }: CellType) => (
          <Typography variant='subtitle2' component='span' sx={CELL_TEXT_SX}>
            {row.goodnessScore}
          </Typography>
        ),
      },
    ],
    [onOpenRecords],
  );
