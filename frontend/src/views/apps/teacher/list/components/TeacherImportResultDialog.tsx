import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';

import type { TeacherImportResult } from '@/hooks/queries';
import ImportErrorList from '@/views/apps/student/list/components/ImportErrorList';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface TeacherImportResultDialogProps {
  open: boolean;
  result: TeacherImportResult | null;
  onClose: () => void;
}

const TeacherImportResultDialog = ({ open, result, onClose }: TeacherImportResultDialogProps) => (
  <Dialog
    id='teacher-import-result-dialog'
    open={open}
    fullWidth
    maxWidth='sm'
    aria-labelledby='teacher-import-result-title'
    onClose={onClose}
  >
    <AppDialogTitle
      id='teacher-import-result-title'
      title='ผลการนำเข้าข้อมูลครูและบุคลากร'
      onClose={onClose}
      closeId='teacher-import-result-close-icon'
    />
    <DialogContent>
      {result && (
        <>
          <Alert severity={result.failed > 0 || result.imported === 0 ? 'warning' : 'success'} sx={{ mb: 4 }}>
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
            {[
              { label: 'ทั้งหมด', value: result.total },
              { label: 'สำเร็จ', value: result.imported },
              { label: 'อัปเดต', value: result.updated },
              { label: 'ไม่สำเร็จ', value: result.failed },
            ].map(({ label, value }) => (
              <Box key={label} sx={{ textAlign: 'center' }}>
                <Typography
                  variant='h5'
                  sx={{ color: label === 'ไม่สำเร็จ' && value > 0 ? 'error.main' : 'text.primary' }}
                >
                  {value}
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
                  {label}
                </Typography>
              </Box>
            ))}
          </Box>

          <ImportErrorList errors={result.errors} maxHeight={260} />
        </>
      )}
    </DialogContent>
    <DialogActions>
      <Button id='teacher-import-result-close-button' variant='contained' onClick={onClose}>
        ปิด
      </Button>
    </DialogActions>
  </Dialog>
);

export default TeacherImportResultDialog;
