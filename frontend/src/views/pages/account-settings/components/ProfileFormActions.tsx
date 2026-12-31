import Button from '@mui/material/Button';

interface ProfileFormActionsProps {
  onReset: () => void;
  isSubmitDisabled?: boolean;
  isSubmitting?: boolean;
}

const ProfileFormActions = ({ onReset, isSubmitDisabled = false, isSubmitting = false }: ProfileFormActionsProps) => (
  <>
    <Button
      id='submit-account'
      variant='contained'
      sx={{ order: 1 }}
      type='submit'
      disabled={isSubmitDisabled || isSubmitting}
      loading={isSubmitting}
      loadingPosition='start'
    >
      บันทึกการเปลี่ยนแปลง
    </Button>
    <Button id='reset-account' type='reset' color='secondary' onClick={onReset} disabled={isSubmitting}>
      คืนค่าข้อมูลในฟอร์ม
    </Button>
  </>
);

export default ProfileFormActions;
