import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { GridColDef } from '@mui/x-data-grid';
import { Monitor, Smartphone } from 'lucide-react';

import CustomAvatar from '@/@core/components/mui/avatar';
import type { AuditLog } from '@/types/apps/userTypes';

import { describeActivity } from './utils/describe-activity';
import { describeClient } from './utils/describe-client';
import { getActor } from './utils/get-actor';
import { formatAddress, formatLogDay, formatLogTime } from './utils/format-log-time';

const ActivityCell = ({ log }: { log: AuditLog }) => {
  const { label, detail, icon, color } = describeActivity(log);

  return (
    <Stack direction='row' sx={{ alignItems: 'center', gap: 3, py: 1.5, minWidth: 0 }}>
      <CustomAvatar
        aria-hidden
        skin='light'
        variant='rounded'
        color={color}
        sx={{ width: 36, height: 36, flexShrink: 0, '& svg': { width: 20, height: 20 } }}
      >
        {icon}
      </CustomAvatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 500 }}>
          {label}
        </Typography>
        {detail && (
          <Typography variant='caption' component='p' sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
            {detail}
          </Typography>
        )}
      </Box>
    </Stack>
  );
};

const ClientCell = ({ log }: { log: AuditLog }) => {
  const client = describeClient(log.browser, log.device);
  if (!client) return <Typography variant='body2'>-</Typography>;

  const ClientIcon = client.isMobile ? Smartphone : Monitor;

  return (
    <Stack direction='row' sx={{ alignItems: 'center', gap: 2, minWidth: 0 }}>
      <Box component={ClientIcon} aria-hidden size={18} sx={{ flexShrink: 0, color: 'text.secondary' }} />
      <Typography variant='body2' noWrap>
        {client.name}
      </Typography>
    </Stack>
  );
};

const ActorCell = ({ log }: { log: AuditLog }) => {
  const { name, username } = getActor(log);

  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='body2' component='span' sx={{ display: 'block', color: 'text.primary' }}>
        {name}
      </Typography>
      {username && ' '}
      {username && (
        <Typography variant='caption' component='span' sx={{ display: 'block' }}>
          {username}
        </Typography>
      )}
    </Box>
  );
};

const baseColumn = { sortable: false, filterable: false } as const;

export const getHistoryColumns = (
  onOpenDetail: (log: AuditLog) => void,
  showsActor = false,
): GridColDef<AuditLog>[] => [
  {
    ...baseColumn,
    field: 'action',
    headerName: 'กิจกรรม',
    flex: 0.4,
    minWidth: 185,
    renderCell: ({ row }) => <ActivityCell log={row} />,
  },
  ...(showsActor
    ? [
        {
          ...baseColumn,
          field: 'actor',
          headerName: 'ผู้ใช้',
          flex: 0.25,
          minWidth: 135,
          renderCell: ({ row }: { row: AuditLog }) => <ActorCell log={row} />,
        },
      ]
    : []),
  {
    ...baseColumn,
    field: 'createdAt',
    headerName: 'วันและเวลา',
    flex: 0.2,
    minWidth: 125,
    renderCell: ({ row }) => (
      <Typography
        component='time'
        dateTime={new Date(row.createdAt).toISOString()}
        variant='body2'
        sx={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {formatLogDay(row.createdAt)} {formatLogTime(row.createdAt)}
      </Typography>
    ),
  },
  {
    ...baseColumn,
    field: 'browser',
    headerName: 'อุปกรณ์',
    flex: 0.25,
    minWidth: 130,
    renderCell: ({ row }) => <ClientCell log={row} />,
  },
  {
    ...baseColumn,
    field: 'ipAddr',
    headerName: 'หมายเลข IP',
    flex: 0.15,
    minWidth: 112,
    renderCell: ({ row }) => (
      <Typography variant='body2' noWrap sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatAddress(row.ipAddr)}
      </Typography>
    ),
  },
  {
    ...baseColumn,
    field: 'actions',
    headerName: 'จัดการ',
    align: 'right',
    headerAlign: 'right',
    width: 108,
    renderCell: ({ row }) => (
      <Button
        id={`history-detail-${row.id}`}
        size='small'
        variant='outlined'
        color='inherit'
        sx={{ whiteSpace: 'nowrap' }}
        aria-label={`รายละเอียดของ${describeActivity(row).label} ${formatLogDay(row.createdAt)} ${formatLogTime(row.createdAt)}`}
        onClick={() => onOpenDetail(row)}
      >
        รายละเอียด
      </Button>
    ),
  },
];
