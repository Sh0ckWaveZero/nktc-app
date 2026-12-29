import { memo } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';

import type { StudentImportResult } from '@/hooks/queries/useStudents';
import ImportErrorList from '@/views/apps/student/list/components/ImportErrorList';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface StudentImportResultDialogProps {
  open: boolean;
  result: StudentImportResult | null;
  onClose: () => void;
}

const StudentImportResultDialog = memo(({ open, result, onClose }: StudentImportResultDialogProps) => {
  if (!result) return null;

  const hasImportedRows = result.imported > 0;
  const isPartialImport = result.failed > 0;
  const isEmptyImport = result.total === 0 || !hasImportedRows;
  const alertSeverity = isEmptyImport ? 'warning' : isPartialImport ? 'warning' : 'success';
  const alertTitle = isEmptyImport ? 'ไม่พบข้อมูลสำหรับนำเข้า' : isPartialImport ? 'นำเข้าเสร็จบางส่วน' : 'นำเข้าสำเร็จ';
  const processedLabel = result.updated && result.updated > 0 ? 'สำเร็จ' : 'นำเข้าได้';

  return (
    <Dialog
      id='student-import-result-dialog'
      open={open}
      fullWidth
      maxWidth='sm'
      aria-labelledby='student-import-result-title'
      onClose={onClose}
    >
      <AppDialogTitle
        id='student-import-result-title'
        title='ผลการนำเข้าข้อมูลนักเรียน'
        onClose={onClose}
        closeId='student-import-result-close-icon'
      />
      <DialogContent>
        <Alert severity={alertSeverity} sx={{ mb: 4 }}>
          <AlertTitle>{alertTitle}</AlertTitle>
          {result.message}
        </Alert>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' },
            gap: 2,
            mb: 4,
          }}
        >
          <Box sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover' }}>
            <Typography
              variant='caption'
              sx={{
                color: 'text.secondary',
              }}
            >
              ทั้งหมด
            </Typography>
            <Typography variant='h6'>{result.total}</Typography>
          </Box>
          <Box
            sx={{
              p: 3,
              borderRadius: 1,
              bgcolor: 'action.hover',
            }}
          >
            <Typography
              variant='caption'
              sx={{
                color: 'text.secondary',
              }}
            >
              {processedLabel}
            </Typography>
            <Typography variant='h6'>{result.imported}</Typography>
          </Box>
          <Box
            sx={{
              p: 3,
              borderRadius: 1,
              bgcolor: 'action.hover',
            }}
          >
            <Typography
              variant='caption'
              sx={{
                color: 'text.secondary',
              }}
            >
              ไม่สำเร็จ
            </Typography>
            <Typography variant='h6'>{result.failed}</Typography>
          </Box>
        </Box>

        <ImportErrorList errors={result.errors} maxHeight={280} />
      </DialogContent>
      <DialogActions>
        <Button id='close-student-import-result-button' variant='contained' onClick={onClose}>
          ปิด
        </Button>
      </DialogActions>
    </Dialog>
  );
});

export default StudentImportResultDialog;
