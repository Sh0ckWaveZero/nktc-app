import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';

import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import type { AuditLog } from '@/types/apps/userTypes';

import { describeActivity } from './utils/describe-activity';
import { describeClient } from './utils/describe-client';
import { getActor } from './utils/get-actor';
import { formatAddress, formatLogDay, formatLogTime } from './utils/format-log-time';
import { getChanges, type LogChange } from './utils/get-changes';

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '10rem 1fr' }, columnGap: 4, py: 2 }}>
    <Typography component='dt' variant='body2' color='text.secondary'>
      {term}
    </Typography>
    <Typography component='dd' variant='body2' sx={{ m: 0, color: 'text.primary', overflowWrap: 'anywhere' }}>
      {children}
    </Typography>
  </Box>
);

const ChangeValue = ({ change }: { change: LogChange }) =>
  change.isPrivate ? (
    'มีการเปลี่ยน'
  ) : (
    <>
      <Box component='span' sx={{ color: 'text.secondary' }}>
        {change.previous}
      </Box>
      {' → '}
      <Box component='span' sx={{ fontWeight: 600 }}>
        {change.next}
      </Box>
    </>
  );

const listSx = { m: 0, '& > * + *': { borderTop: 1, borderColor: 'divider' } } as const;

interface HistoryDetailDialogProps {
  /** Kept while the dialog closes, so its text does not vanish first. */
  log: AuditLog | null;
  open: boolean;
  onClose: () => void;
}

const HistoryDetailDialog = ({ log, open, onClose }: HistoryDetailDialogProps) => {
  if (!log) return null;

  const { label, detail } = describeActivity(log);
  const changes = getChanges(log);
  const actor = log.actor === undefined ? null : getActor(log);

  return (
    <Dialog
      id='history-detail-dialog'
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm'
      aria-labelledby='history-detail-title'
    >
      <AppDialogTitle
        id='history-detail-title'
        title={label}
        description={`${formatLogDay(log.createdAt)} ${formatLogTime(log.createdAt)}`}
        onClose={onClose}
        closeId='history-detail-close-icon'
      />
      <DialogContent>
        {changes.length > 0 && (
          <Box component='section' aria-labelledby='history-detail-changes' sx={{ mb: 5 }}>
            <Typography id='history-detail-changes' component='h3' variant='subtitle2'>
              สิ่งที่เปลี่ยน
            </Typography>
            <Box component='dl' sx={listSx}>
              {changes.map((change) => (
                <Fact key={change.field} term={change.label}>
                  <ChangeValue change={change} />
                </Fact>
              ))}
            </Box>
          </Box>
        )}
        <Box component='dl' sx={listSx}>
          {actor && <Fact term='ผู้ใช้'>{actor.username ? `${actor.name} (${actor.username})` : actor.name}</Fact>}
          {detail && <Fact term='รายการ'>{detail}</Fact>}
          <Fact term='อุปกรณ์'>{describeClient(log.browser, log.device)?.name ?? '-'}</Fact>
          <Fact term='หมายเลข IP'>{formatAddress(log.ipAddr)}</Fact>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button id='history-detail-close-button' variant='outlined' color='inherit' onClick={onClose}>
          ปิด
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default HistoryDetailDialog;
