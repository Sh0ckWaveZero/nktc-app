import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';

import type { PasskeyRecord } from '../hooks/useAuthenticationMethods';

const passkeyDateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const formatPasskeyDate = (value: PasskeyRecord['createdAt']): string | null => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return passkeyDateFormatter.format(date);
};

interface PasskeyListProps {
  passkeys: PasskeyRecord[];
  pendingDeleteId: string | null;
  isBusy: boolean;
  onPendingDeleteChange: (id: string | null) => void;
  onDelete: (id: string) => Promise<void>;
}

const PasskeyList = ({ passkeys, pendingDeleteId, isBusy, onPendingDeleteChange, onDelete }: PasskeyListProps) => (
  <List disablePadding sx={{ mt: 2 }} aria-label='Passkey ที่ลงทะเบียนไว้'>
    {passkeys.map((passkey, index) => {
      const createdAt = formatPasskeyDate(passkey.createdAt);
      const isPendingDelete = pendingDeleteId === passkey.id;

      return (
        <ListItem
          key={passkey.id}
          disableGutters
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1.25, sm: 2 },
            py: 1.5,
            borderBottom: index === passkeys.length - 1 ? 'none' : `1px solid ${theme.palette.divider}`,
          })}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap variant='subtitle2'>
              {passkey.name || 'Passkey'}
            </Typography>
            <Stack direction='row' spacing={1.5} sx={{ flexWrap: 'wrap', color: 'text.secondary' }}>
              <Typography variant='caption'>
                {passkey.deviceType === 'multiDevice' ? 'ซิงก์หลายอุปกรณ์' : 'อุปกรณ์นี้'}
              </Typography>
              {passkey.backedUp ? <Typography variant='caption'>สำรองแล้ว</Typography> : null}
              {createdAt ? <Typography variant='caption'>เพิ่มเมื่อ {createdAt}</Typography> : null}
            </Stack>
          </Box>
          {isPendingDelete ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={0.5} sx={{ alignItems: { sm: 'center' } }}>
              <Button
                id={`passkey-confirm-delete-${passkey.id}`}
                size='small'
                color='error'
                onClick={() => onDelete(passkey.id)}
                disabled={isBusy}
              >
                ยืนยันลบ
              </Button>
              <Button
                id={`passkey-cancel-delete-${passkey.id}`}
                size='small'
                color='secondary'
                onClick={() => onPendingDeleteChange(null)}
                disabled={isBusy}
              >
                ยกเลิก
              </Button>
            </Stack>
          ) : (
            <Tooltip title='ลบ Passkey'>
              <IconButton
                id={`passkey-delete-${passkey.id}`}
                size='small'
                color='error'
                aria-label={`ลบ ${passkey.name || 'Passkey'}`}
                onClick={() => onPendingDeleteChange(passkey.id)}
                disabled={isBusy}
              >
                <DeleteOutlineRounded fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </ListItem>
      );
    })}
  </List>
);

export default PasskeyList;
