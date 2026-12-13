import { EyeOffOutline, EyeOutline } from 'mdi-material-ui';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Tooltip from '@mui/material/Tooltip';

interface PasswordVisibilityAdornmentProps {
  showPassword: boolean;
  onToggle: () => void;
}

/** ปุ่มสลับการแสดงรหัสผ่านที่ท้ายช่องกรอก ใช้ร่วมกันทุกฟอร์มที่มีรหัสผ่าน ไอคอนสื่อสถานะปัจจุบันเหมือนหน้าเข้าสู่ระบบ */
const PasswordVisibilityAdornment = ({ showPassword, onToggle }: PasswordVisibilityAdornmentProps) => (
  <InputAdornment position='end'>
    <Tooltip title='สลับการแสดงรหัสผ่านปัจจุบัน' arrow>
      <IconButton
        edge='end'
        aria-label='สลับการแสดงรหัสผ่านปัจจุบัน'
        onClick={onToggle}
        onMouseDown={(event) => event.preventDefault()}
      >
        {showPassword ? <EyeOutline /> : <EyeOffOutline />}
      </IconButton>
    </Tooltip>
  </InputAdornment>
);

export default PasswordVisibilityAdornment;
