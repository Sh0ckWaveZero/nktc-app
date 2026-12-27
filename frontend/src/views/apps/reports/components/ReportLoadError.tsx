import { Alert, Box, Button } from '@mui/material';

interface ReportLoadErrorProps {
  onRetry: () => void;
}

const ReportLoadError = ({ onRetry }: ReportLoadErrorProps) => (
  <Box sx={{ p: 4 }}>
    <Alert
      severity='error'
      action={
        <Button id='report-load-retry-button' color='inherit' size='small' onClick={onRetry}>
          ลองใหม่
        </Button>
      }
    >
      โหลดรายงานไม่สำเร็จ
    </Alert>
  </Box>
);

export default ReportLoadError;
