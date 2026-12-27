import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Tooltip from '@mui/material/Tooltip';
import { EyeOffOutline, EyeOutline } from '@/@core/components/icon/lucide';

interface PasswordVisibilityAdornmentProps {
  showPassword: boolean;
  onToggle: () => void;
}

/** ปุ่มสลับการแสดงรหัสผ่านที่ท้ายช่องกรอก */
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
