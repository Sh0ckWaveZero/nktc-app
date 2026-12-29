'use client';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import type { SettingsImportResult } from '../hooks/useSettingsExcel';
import type { SettingsEntity } from '../settings.utils';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface ImportResultDialogProps {
  entity: SettingsEntity;
  open: boolean;
  result: SettingsImportResult | null;
  onClose: () => void;
}

const ImportResultSummary = ({ result }: { result: SettingsImportResult }) => {
  const isPartial = result.failed > 0 || result.imported === 0;
  const counts = [
    { label: 'ทั้งหมด', value: result.total },
    { label: 'สำเร็จ', value: result.imported },
    { label: 'อัปเดต', value: result.updated },
    { label: 'ไม่สำเร็จ', value: result.failed },
  ];

  return (
    <>
      <Alert severity={isPartial ? 'warning' : 'success'} sx={{ mb: 4 }}>
        <AlertTitle>{isPartial ? 'นำเข้าเสร็จบางส่วน' : 'นำเข้าสำเร็จ'}</AlertTitle>
        {result.message}
      </Alert>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
          gap: 2,
          mb: 4,
        }}
      >
        {counts.map((count) => (
          <Box key={count.label} sx={{ p: 3, borderRadius: 'var(--shape-surface, 8px)', bgcolor: 'action.hover' }}>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              {count.label}
            </Typography>
            <Typography variant='h6'>{count.value}</Typography>
          </Box>
        ))}
      </Box>

      {result.errors.length > 0 && (
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 2 }}>
            รายการที่นำเข้าไม่สำเร็จ
          </Typography>
          <Box
            sx={{
              maxHeight: 260,
              overflowY: 'auto',
              border: (theme) => `1px solid ${theme.palette.divider}`,
              borderRadius: 'var(--shape-surface, 8px)',
            }}
          >
            <List disablePadding dense>
              {result.errors.map((error) => (
                <ListItem key={`${error.row}-${error.message}`} divider>
                  <ListItemText primary={`แถว ${error.row}`} secondary={error.message} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      )}
    </>
  );
};

const ImportResultDialog = ({ entity, open, result, onClose }: ImportResultDialogProps) => (
  <Dialog
    id={entity.key === 'classroom' ? 'import-result-dialog' : `${entity.key}-import-result-dialog`}
    open={open}
    fullWidth
    maxWidth='sm'
    onClose={onClose}
  >
    <AppDialogTitle
      title={`ผลการนำเข้าข้อมูล${entity.label}`}
      onClose={onClose}
      closeId={`${entity.key}-import-result-close-icon`}
    />
    <DialogContent>{result && <ImportResultSummary result={result} />}</DialogContent>
    <DialogActions>
      <Button id={`close-${entity.key}-import-result-button`} variant='contained' onClick={onClose}>
        ปิด
      </Button>
    </DialogActions>
  </Dialog>
);

export default ImportResultDialog;
