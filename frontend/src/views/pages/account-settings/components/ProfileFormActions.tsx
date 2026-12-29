import Button from '@mui/material/Button';

const ProfileFormActions = ({ onReset }: { onReset: () => void }) => (
  <>
    <Button id='submit-account' variant='contained' sx={{ order: 1 }} type='submit'>
      บันทึกการเปลี่ยนแปลง
    </Button>
    <Button id='reset-account' type='reset' color='secondary' onClick={onReset}>
      คืนค่าข้อมูลในฟอร์ม
    </Button>
  </>
);

export default ProfileFormActions;
