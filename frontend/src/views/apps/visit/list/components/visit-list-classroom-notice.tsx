import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';

/** กล่องแจ้งเตือนเมื่อครูยังไม่มีห้องที่ปรึกษา (classroom notice) */
const VisitListClassroomNotice = () => {
  return (
    <Box sx={{ p: { xs: 3, sm: 4, lg: 5 } }}>
      <Alert severity='warning' id='visit-list-classroom-alert'>
        ยังไม่พบห้องที่คุณเป็นครูที่ปรึกษาในหน้าตั้งค่าบัญชี กรุณาตรวจสอบหัวข้อครูที่ปรึกษาระดับชั้นก่อนใช้งานหน้านี้
      </Alert>
    </Box>
  );
};

export default VisitListClassroomNotice;
