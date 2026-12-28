import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';

/** กล่องแจ้งเตือนสำหรับผู้ใช้ที่ไม่ใช่ครูที่ปรึกษา (role notice) */
const VisitListRoleNotice = () => {
  return (
    <Box sx={{ p: { xs: 3, sm: 4, lg: 5 } }}>
      <Alert severity='info' id='visit-list-role-alert'>
        หน้านี้สำหรับครูที่ปรึกษาเท่านั้น
      </Alert>
    </Box>
  );
};

export default VisitListRoleNotice;
