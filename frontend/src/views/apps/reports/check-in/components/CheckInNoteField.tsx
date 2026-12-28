import Box from '@mui/material/Box';
import { AppTextField } from '@/@core/components/form';

interface CheckInNoteFieldProps {
  value: string;
  size: 'small' | 'medium';
  fontSize: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

const CheckInNoteField = ({ value, size, fontSize, disabled, onChange }: CheckInNoteFieldProps) => (
  <Box id='checkin-note-controls' sx={{ width: '100%' }}>
    <AppTextField
      id='checkin-note-input'
      multiline
      minRows={2}
      maxRows={4}
      size={size}
      label='หมายเหตุ'
      placeholder='กรอกหมายเหตุเพิ่มเติม (ถ้ามี)'
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      sx={{
        '& .MuiInputBase-input': {
          fontSize: fontSize,
        },
      }}
    />
  </Box>
);

export default CheckInNoteField;
