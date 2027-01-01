import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';

interface BadnessScoreFieldProps {
  value: string;
  showError: boolean;
  onChange: (event: SelectChangeEvent<string>) => void;
}

const BadnessScoreField = ({ value, showError, onChange }: BadnessScoreFieldProps) => (
  <FormControl required fullWidth error={showError}>
    <InputLabel id='badTypeScore-label'>คะแนนพฤติกรรมที่ไม่เหมาะสม</InputLabel>
    <Select
      labelId='badTypeScore-label'
      id='badTypeScore'
      name='badTypeScore'
      value={value}
      label='คะแนนพฤติกรรมที่ไม่เหมาะสม'
      onChange={onChange}
    >
      <MenuItem value=''>
        <em>คะแนนพฤติกรรมที่ไม่เหมาะสม</em>
      </MenuItem>
      <MenuItem value={0}>ตักเตือน</MenuItem>
      <MenuItem value={5}>5</MenuItem>
      <MenuItem value={10}>10</MenuItem>
      <MenuItem value={20}>20</MenuItem>
      <MenuItem value={30}>30</MenuItem>
      <MenuItem value={40}>40</MenuItem>
    </Select>
    {showError && <FormHelperText>กรุณากรอกคะแนนพฤติกรรมที่ไม่เหมาะสม</FormHelperText>}
  </FormControl>
);

export default BadnessScoreField;
