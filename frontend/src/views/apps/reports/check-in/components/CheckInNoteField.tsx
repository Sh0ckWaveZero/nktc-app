import Box from '@mui/material/Box';
import { AppTextField } from '@/@core/components/form';

interface CheckInNoteFieldProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

const CheckInNoteField = ({ value, disabled, onChange }: CheckInNoteFieldProps) => (
  <Box id='checkin-note-controls' sx={{ mb: 3 }}>
    <AppTextField
      id='checkin-note-input'
      multiline
      minRows={2}
      maxRows={4}
      size='small'
      label='หมายเหตุ'
      placeholder='กรอกหมายเหตุเพิ่มเติม (ถ้ามี)'
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    />
  </Box>
);

export default CheckInNoteField;
