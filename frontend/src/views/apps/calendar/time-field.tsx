import { AccessTimeOutlined } from '@/@core/components/icon/lucide';
import { AppTextField } from '@/@core/components/form';
import { normalizeTime } from '@/utils/academic-calendar';

interface TimeFieldProps {
  id: string;
  label: string;
  /** เวลา HH:mm ข้อความที่กำลังพิมพ์ หรือว่างเมื่อไม่ระบุ */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

/** ช่องพิมพ์เวลาแบบ 24 ชั่วโมง ค่าที่อ่านไม่ได้คงไว้ให้ฟอร์มแจ้งเตือน ไม่กลายเป็นค่าว่าง */
const TimeField = ({ id, label, value, onChange, error, disabled }: TimeFieldProps) => (
  <AppTextField
    id={id}
    label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    onBlur={() => onChange(normalizeTime(value))}
    placeholder='เช่น 08:30'
    disabled={disabled}
    error={Boolean(error)}
    helperText={error}
    slotProps={{
      input: { endAdornment: <AccessTimeOutlined fontSize='small' /> },
      htmlInput: { inputMode: 'numeric', maxLength: 5, autoComplete: 'off' },
    }}
  />
);

export default TimeField;
