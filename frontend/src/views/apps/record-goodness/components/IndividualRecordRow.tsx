import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import RenderAvatar from '@/@core/components/avatar';
import { TableCellCustom, TableRowCustom } from '@/@core/components/mui/table';
import type { BehaviorRecordEntry, IndividualRecordStudent } from '@/views/apps/record-goodness/types';

const LinkStyled = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: theme.palette.primary.main,
}));

const formatLatestRecord = (records?: BehaviorRecordEntry[] | null) => {
  const createdAt = records?.[0]?.createdAt;
  if (!createdAt) return '-';

  return new Date(createdAt).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Bangkok',
  });
};

interface IndividualRecordRowProps {
  idPrefix: string;
  row: IndividualRecordStudent;
  records?: BehaviorRecordEntry[] | null;
  isLastRow: boolean;
  actionLabel: string;
  onRecord: (row: IndividualRecordStudent) => void;
}

const IndividualRecordRow = ({
  idPrefix,
  row,
  records,
  isLastRow,
  actionLabel,
  onRecord,
}: IndividualRecordRowProps) => {
  const { id, classroom } = row;
  const account = row.user?.account;
  const lastRowSx = isLastRow ? { borderBottom: 'none' } : {};

  return (
    <TableRowCustom id={`${idPrefix}-table-row-${id}`}>
      <TableCellCustom
        id={`${idPrefix}-table-cell-fullname-${id}`}
        isLastRow={isLastRow}
        sx={{ minWidth: 230, ...lastRowSx }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <RenderAvatar row={{ ...row, account }} />
          <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
            <LinkStyled href={`/apps/student/view/${id}`} passHref>
              <Typography
                noWrap
                variant='body1'
                sx={{ fontWeight: 600, color: 'text.primary', textDecoration: 'none', fontSize: '0.9375rem' }}
              >
                {`${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim()}
              </Typography>
            </LinkStyled>
            <LinkStyled href={`/apps/student/view/${id}`} passHref>
              <Typography
                noWrap
                variant='body2'
                sx={{ textDecoration: 'none', fontSize: '0.8125rem', color: 'text.secondary' }}
              >
                @{row.user?.username}
              </Typography>
            </LinkStyled>
          </Box>
        </Box>
      </TableCellCustom>
      <TableCellCustom
        data-label='ชั้นเรียน'
        id={`${idPrefix}-table-cell-classroom-${id}`}
        isLastRow={isLastRow}
        sx={{ minWidth: 300, ...lastRowSx }}
      >
        <Typography noWrap variant='body2'>
          {classroom?.name || '-'}
        </Typography>
      </TableCellCustom>
      <TableCellCustom
        data-label='บันทึกล่าสุด'
        id={`${idPrefix}-table-cell-latest-${id}`}
        isLastRow={isLastRow}
        sx={{ minWidth: 200, ...lastRowSx }}
      >
        <Typography noWrap variant='body2'>
          {formatLatestRecord(records)}
        </Typography>
      </TableCellCustom>
      <TableCellCustom
        id={`${idPrefix}-table-cell-action-${id}`}
        align='center'
        isLastRow={isLastRow}
        sx={{ minWidth: 150, ...lastRowSx }}
      >
        <Button
          id={`${idPrefix}-open-dialog-button-${id}`}
          variant='outlined'
          size='small'
          onClick={() => onRecord(row)}
        >
          {actionLabel}
        </Button>
      </TableCellCustom>
    </TableRowCustom>
  );
};

export default IndividualRecordRow;
