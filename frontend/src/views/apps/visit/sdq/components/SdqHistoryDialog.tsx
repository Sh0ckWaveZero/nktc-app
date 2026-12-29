import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import SdqHistoryCard from '@/views/apps/visit/sdq/components/SdqHistoryCard';
import type { SdqAssessmentRecord } from '@/views/apps/visit/sdq/sdq-scoring';
import { withContentKeys } from '@/views/apps/visit/visit-list-keys.utils';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

const SdqHistoryList = ({ records }: { records: SdqAssessmentRecord[] }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <Stack spacing={2}>
      {withContentKeys(records, (record) => record.assessmentDate).map(({ key, value: record }, index) => (
        <SdqHistoryCard
          key={key}
          index={index}
          record={record}
          isExpanded={expandedIndex === index}
          onToggle={() => setExpandedIndex((current) => (current === index ? null : index))}
        />
      ))}
    </Stack>
  );
};

interface SdqHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  records: SdqAssessmentRecord[];
  studentName: string;
}

const SdqHistoryDialog = ({ open, onClose, records, studentName }: SdqHistoryDialogProps) => (
  <Dialog
    id='sdq-history-dialog'
    open={open}
    onClose={onClose}
    fullWidth
    maxWidth='md'
    aria-labelledby='sdq-history-dialog-title'
  >
    <AppDialogTitle
      id='sdq-history-dialog-title'
      title={`ประวัติการประเมิน SDQ ของ ${studentName}`}
      onClose={onClose}
      closeId='sdq-history-close-icon'
    />
    <DialogContent>
      {records.length === 0 ? (
        <Alert severity='info' id='sdq-history-empty-alert'>
          ยังไม่มีประวัติการประเมิน SDQ สำหรับนักเรียนคนนี้
        </Alert>
      ) : (
        <SdqHistoryList records={records} />
      )}
    </DialogContent>
    <DialogActions>
      <Button id='sdq-history-close-button' variant='outlined' onClick={onClose}>
        ปิด
      </Button>
    </DialogActions>
  </Dialog>
);

export default SdqHistoryDialog;
